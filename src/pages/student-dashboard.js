import { db } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { saveSession } from "../lib/session.js";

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
function openAssignmentInIDE(db, id) {
  const ass = db.assignments.find((a) => a.id === id);
  if (ass) {
    saveSession({
      selectedAssignmentId: ass.id,
      ideCode: ass.starterCode,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${ass.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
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
    streakText.textContent = `Chuỗi học ${user.streak || 12} ngày! (+${user.xp || 1450} XP)`;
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

  const lessonsCount = document.getElementById("lessons-count");
  if (lessonsCount) {
    lessonsCount.textContent = String(db.lessons.length);
  }

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.innerHTML = db.lessons.map(renderLessonCard).join("");
  }

  const assignmentsCount = document.getElementById("assignments-count");
  if (assignmentsCount) {
    assignmentsCount.textContent = String(db.assignments.length);
  }

  const assignmentsList = document.getElementById("assignments-list");
  if (assignmentsList) {
    assignmentsList.innerHTML = db.assignments
      .map(renderAssignmentRow)
      .join("");
  }

  const schedulesList = document.getElementById("schedules-list");
  if (schedulesList && Array.isArray(db.schedules)) {
    schedulesList.innerHTML = db.schedules.map(renderScheduleItem).join("");
  }
}

/**
 * Attach all interactive event listeners for the student dashboard.
 */
function bindEvents(db) {
  bindRoleAndLogoutEvents("student");

  const lessonsBtn = document.getElementById("btn-interactive-lessons");
  if (lessonsBtn) {
    lessonsBtn.addEventListener("click", () => {
      window.location.href = "student-code-explain.html";
    });
  }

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
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) openAssignmentInIDE(db, btn.dataset.assignmentId);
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
  renderNavbar("student", "student-dashboard.html");
  hydrateStudentDashboard(db);
  bindEvents(db);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
