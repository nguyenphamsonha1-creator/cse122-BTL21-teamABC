import { db } from "../lib/db.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import { findUserById } from "../lib/data/users.js";
import { showToast } from "../components/toast.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { loadSession, saveSession } from "../lib/session.js";

let loadedAssignments = [];

function openLesson(id) {
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  window.location.href = "student-code-explain.html";
}

function openAssignmentInIDE(id) {
  const ass = loadedAssignments.find((a) => a.id === id);
  if (ass) {
    saveSession({
      selectedAssignmentId: ass.id,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${ass.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
}

async function loadAssignmentsSection() {
  const assignmentsCount = document.getElementById("assignments-count");
  const assignmentsList = document.getElementById("assignments-list");
  if (!assignmentsList && !assignmentsCount) return;

  if (assignmentsList) {
    assignmentsList.innerHTML = renderLoadingState({
      message: "Đang tải danh sách bài tập...",
      compact: true,
    });
  }

  try {
    loadedAssignments = await fetchAssignments();
    if (assignmentsCount) {
      assignmentsCount.textContent = String(loadedAssignments.length);
    }
    if (assignmentsList) {
      assignmentsList.innerHTML = loadedAssignments.length
        ? loadedAssignments.map(renderAssignmentRow).join("")
        : renderEmptyState({
            title: "Chưa có bài tập nào",
            message: "Hệ thống chưa có bài tập trên API.",
            compact: true,
          });
    }
  } catch (error) {
    loadedAssignments = [];
    if (assignmentsCount) assignmentsCount.textContent = "—";
    if (assignmentsList) {
      assignmentsList.innerHTML = renderErrorState({
        title: "Không thể tải bài tập",
        message: formatApiError(error),
        compact: true,
      });
    }
  }
  safeCreateIcons();
}




async function loadWelcomeBadge() {
  const welcomeBadge = document.getElementById("welcome-badge");
  if (!welcomeBadge) return;
  const sessionUser = loadSession()?.currentUser;
  if (sessionUser?.id) {
    try {
      const user = await findUserById(sessionUser.id);
      const name = user?.name || sessionUser.name;
      if (name) {
        welcomeBadge.textContent = `Xin chào, ${name} (Quản trị viên)`;
        return;
      }
    } catch {
      // API lỗi: giữ nguyên nhãn mặc định, không fall back dữ liệu cũ
    }
  }
  welcomeBadge.textContent = "Xin chào, Quản trị viên";
}

function hydrateAdminDashboard() {
  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  loadWelcomeBadge();

  const heroTitle = document.getElementById("hero-title");
  if (heroTitle && db.siteConfig?.heroTitle) {
    heroTitle.textContent = db.siteConfig.heroTitle;
  }

  const heroSubtitle = document.getElementById("hero-subtitle");
  if (heroSubtitle && db.siteConfig?.heroSubtitle) {
    heroSubtitle.textContent = db.siteConfig.heroSubtitle;
  }

  const lessonsCount = document.getElementById("lessons-count");
  if (lessonsCount) {
    lessonsCount.textContent = String(db.lessons.length);
  }

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.innerHTML = db.lessons.map(renderLessonCard).join("");
  }

  loadAssignmentsSection();

  const schedulesList = document.getElementById("schedules-list");
  if (schedulesList && Array.isArray(db.schedules)) {
    schedulesList.innerHTML = db.schedules.map(renderScheduleItem).join("");
  }
}

function bindEvents() {
  bindRoleAndLogoutEvents("admin");

  const lessonsBtn = document.getElementById("btn-interactive-lessons");
  if (lessonsBtn) {
    lessonsBtn.addEventListener("click", () => {
      window.location.href = "admin-problem-config.html";
    });
  }

  const ideBtn = document.getElementById("btn-open-ide");
  if (ideBtn) {
    ideBtn.addEventListener("click", () => {
      window.location.href = "admin-problem-config.html";
    });
  }

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lesson-id]");
      if (btn) openLesson(btn.dataset.lessonId);
    });
  }

  const assignmentsList = document.getElementById("assignments-list");
  if (assignmentsList) {
    assignmentsList.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadAssignmentsSection();
        return;
      }
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) openAssignmentInIDE(btn.dataset.assignmentId);
    });
  }

  const joinClassBtn = document.getElementById("btn-join-online-class");
  if (joinClassBtn) {
    joinClassBtn.addEventListener("click", () => {
      showToast("Đang kết nối phòng họp trực tuyến Codeskill Meet...");
    });
  }
}

function boot() {
  if (!requireRole(["admin"])) return;
  initLayout();
  renderNavbar("admin", "admin-dashboard.html");
  hydrateAdminDashboard();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
