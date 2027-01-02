import { fetchAssignments } from "../lib/data/assignments.js";
import { fetchLessons } from "../lib/data/lessons.js";
import { fetchSchedules } from "../lib/data/schedules.js";
import { fetchSiteConfig } from "../lib/data/site-config.js";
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
  loadWelcomeBadge();

  const announcement = document.getElementById("site-announcement");
  const heroTitle = document.getElementById("hero-title");
  const heroSubtitle = document.getElementById("hero-subtitle");
  const lessonsCount = document.getElementById("lessons-count");
  const lessonsGrid = document.getElementById("lessons-grid");
  const schedulesList = document.getElementById("schedules-list");

  // siteConfig (hero + announcement) — lỗi thì giữ nguyên nội dung tĩnh.
  fetchSiteConfig()
    .then((config) => {
      if (config?.heroTitle && heroTitle) heroTitle.textContent = config.heroTitle;
      if (config?.heroSubtitle && heroSubtitle) heroSubtitle.textContent = config.heroSubtitle;
      if (config?.announcement && announcement) announcement.textContent = config.announcement;
    })
    .catch(() => {});

  loadAssignmentsSection();

  if (lessonsGrid) {
    lessonsGrid.innerHTML = renderLoadingState({ message: "Đang tải bài giảng...", compact: true });
  }
  fetchLessons()
    .then((lessons) => {
      if (lessonsCount) lessonsCount.textContent = String(lessons.length);
      if (lessonsGrid) {
        lessonsGrid.innerHTML = lessons.length
          ? lessons.map(renderLessonCard).join("")
          : renderEmptyState({ title: "Chưa có bài giảng nào", compact: true });
      }
    })
    .catch((error) => {
      if (lessonsCount) lessonsCount.textContent = "—";
      if (lessonsGrid) {
        lessonsGrid.innerHTML = renderErrorState({
          title: "Không thể tải bài giảng",
          message: formatApiError(error),
          retryAttr: "data-lessons-retry",
          compact: true,
        });
      }
    });

  if (schedulesList) {
    schedulesList.innerHTML = renderLoadingState({ message: "Đang tải lịch học...", compact: true });
  }
  fetchSchedules()
    .then((schedules) => {
      if (schedulesList) {
        schedulesList.innerHTML = schedules.length
          ? schedules.map(renderScheduleItem).join("")
          : renderEmptyState({ title: "Chưa có lịch học", compact: true });
      }
    })
    .catch((error) => {
      if (schedulesList) {
        schedulesList.innerHTML = renderErrorState({
          title: "Không thể tải lịch học",
          message: formatApiError(error),
          retryAttr: "data-schedules-retry",
          compact: true,
        });
      }
    });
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
      if (e.target.closest("[data-lessons-retry]")) {
        hydrateAdminDashboard();
        return;
      }
      const btn = e.target.closest("[data-lesson-id]");
      if (btn) openLesson(btn.dataset.lessonId);
    });
  }

  const schedulesList = document.getElementById("schedules-list");
  if (schedulesList) {
    schedulesList.addEventListener("click", (e) => {
      if (e.target.closest("[data-schedules-retry]")) {
        hydrateAdminDashboard();
      }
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
