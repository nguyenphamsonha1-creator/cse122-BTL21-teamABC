import { db } from "../lib/db.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import { showToast } from "../components/toast.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { saveSession } from "../lib/session.js";
import {
  getSelectedCourse,
  assignmentsForCourse,
  lessonsForCourse,
} from "../lib/course-store.js";
import { getActiveSessions } from "../lib/student-attendance.js";
import { getStreak, getXp } from "../lib/learning-progress.js";

let loadedAssignments = [];

/**
 * Safely render Lucide icons if the global library is loaded.
 */
/**
 * Escape special HTML characters to prevent XSS when hydrating DOM strings.
 */
/**
 * Read persisted session state from localStorage.
 */
/**
 * Merge and persist session fields to localStorage.
 */
/**
 * Switch the active demo role and navigate to that role's dashboard.
 */
/**
 * Clear the active demo role and return to the login page.
 */
/**
 * Persist the selected lesson and navigate to the code-explain screen.
 */
function openLesson(id) {
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  window.location.href = "student-code-explain.html";
}

/**
 * Persist the selected assignment and navigate to the IDE screen.
 */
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
    loadedAssignments = await fetchAssignments({ includeTestCases: false });
    const course = getSelectedCourse();
    const count = course
      ? assignmentsForCourse(course.id, loadedAssignments).length
      : loadedAssignments.length;
    if (assignmentsCount) {
      assignmentsCount.textContent = `${count} bài tập cần làm`;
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




/**
 * Sync the static dashboard DOM with live database values from localStorage.
 */
function hydrateStudentDashboard(db) {
  const user = db.users.find((u) => u.role === "student") || db.users[0];

  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  const streakText = document.getElementById("student-streak-text");
  if (streakText && user) {
    const streakDays = getStreak() || user.streak || 1;
    const xpTotal = (Number(user.xp) || 0) + getXp();
    streakText.textContent = `Chuỗi học ${streakDays} ngày! (+${xpTotal} XP)`;
  }

  const course = getSelectedCourse();
  const assignmentCount = document.getElementById("today-assignment-count");
  if (assignmentCount) {
    const count = course
      ? assignmentsForCourse(course.id, loadedAssignments).length
      : loadedAssignments.length;
    assignmentCount.textContent = count
      ? `${count} bài tập cần làm`
      : "Đang tải bài tập...";
  }
  const lessonCount = document.getElementById("today-lesson-count");
  if (lessonCount) {
    const count = course ? lessonsForCourse(course.id).length : db.lessons.length;
    lessonCount.textContent = `${count} bài giảng cần đọc`;
  }
  const attendanceText = document.getElementById("today-attendance-text");
  if (attendanceText) {
    const activeCount = getActiveSessions().length;
    attendanceText.textContent = activeCount
      ? `Có ${activeCount} phiên đang mở`
      : "Hiện không có phiên nào đang mở";
  }

  const welcomeBadge = document.getElementById("welcome-badge");
  if (welcomeBadge && user) {
    welcomeBadge.textContent = `Xin chào, ${user.name} (Sinh viên)`;
  }

  const heroTitle = document.getElementById("hero-title");
  if (heroTitle && db.siteConfig?.heroTitle) {
    heroTitle.textContent = db.siteConfig.heroTitle;
  }

  const heroSubtitle = document.getElementById("hero-subtitle");
  if (heroSubtitle && db.siteConfig?.heroSubtitle) {
    heroSubtitle.textContent = db.siteConfig.heroSubtitle;
  }

  loadAssignmentsSection();

  const lessonsCount = document.getElementById("lessons-count");
  if (lessonsCount) {
    lessonsCount.textContent = String(db.lessons.length);
  }

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.innerHTML = db.lessons.map(renderLessonCard).join("");
  }

  const schedulesList = document.getElementById("schedules-list");
  if (schedulesList && Array.isArray(db.schedules)) {
    schedulesList.innerHTML = db.schedules.map(renderScheduleItem).join("");
  }
}

/**
 * Attach all interactive event listeners for the student dashboard.
 */
function bindEvents() {
  bindRoleAndLogoutEvents("student");

  const ideBtn = document.getElementById("btn-open-ide");
  if (ideBtn) {
    ideBtn.addEventListener("click", () => {
      window.location.href = "student-code-editor.html";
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
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-dashboard.html");
  initLayout();
  hydrateStudentDashboard(db);
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
