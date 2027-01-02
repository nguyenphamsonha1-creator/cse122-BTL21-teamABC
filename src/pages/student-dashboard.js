import { fetchAssignments } from "../lib/data/assignments.js";
import { fetchLessons } from "../lib/data/lessons.js";
import { fetchSchedules } from "../lib/data/schedules.js";
import { fetchSiteConfig } from "../lib/data/site-config.js";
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
  ensureCoursesData,
  getLessons,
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
 * Đồng bộ dashboard sinh viên với dữ liệu từ API (P4.9) — không đọc
 * db.js/localStorage cho lessons/siteConfig/schedules.
 */
function hydrateStudentDashboard() {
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

  const streakText = document.getElementById("student-streak-text");
  if (streakText) {
    const streakDays = getStreak() || 1;
    const xpTotal = getXp();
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
    const count = course ? lessonsForCourse(course.id).length : getLessons().length;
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
  if (welcomeBadge) {
    welcomeBadge.textContent = "Xin chào, Sinh viên";
  }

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
      if (e.target.closest("[data-lessons-retry]")) {
        hydrateStudentDashboard();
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
        hydrateStudentDashboard();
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
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-dashboard.html");
  initLayout();
  hydrateStudentDashboard();
  // Khóa học dùng để lọc/nhãn số liệu cần có trong cache (P4.9 — qua API).
  ensureCoursesData().catch(() => {});
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
