import { db } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { saveSession } from "../lib/session.js";

function openLesson(id) {
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  window.location.href = "visitor-problem-statements.html";
}

function openAssignmentInIDE(id) {
  const ass = db.assignments.find((a) => a.id === id);
  if (ass) {
    saveSession({
      selectedAssignmentId: ass.id,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${ass.title}`,
    });
  }
  window.location.href = "visitor-problem-statements.html";
}




function renderOverviewStats() {
  const statsEl = document.getElementById("overview-stats");
  if (!statsEl) return;
  const publicAssignments = db.assignments.filter((a) => a.isPublic);
  const pythonCount = publicAssignments.filter(
    (a) => String(a.language || "").toLowerCase() === "python",
  ).length;
  const topicCount = new Set(
    db.assignments.map((a) => a.topic).filter(Boolean),
  ).size;
  const feedbackCount = Array.isArray(db.feedbacks) ? db.feedbacks.length : 0;
  const stats = [
    { value: pythonCount, label: "Bài Python công khai" },
    { value: db.lessons.length, label: "Bài giảng" },
    { value: topicCount, label: "Chủ đề nền tảng" },
    { value: feedbackCount, label: "Góp ý chủ đề" },
  ];
  statsEl.innerHTML = stats
    .map(
      (s) => `
        <div class="bg-body rounded-7 border border-subtle p-5">
          <div class="text-2xl fw-bold fg-body">${s.value}</div>
          <div class="text-xs fg-4 mt-1">${escapeHtml(s.label)}</div>
        </div>
      `,
    )
    .join("");
}

function renderTopicCatalog() {
  const grid = document.getElementById("topics-grid");
  if (!grid) return;
  const topics = [];
  db.assignments.forEach((a) => {
    if (a.topic && !topics.includes(a.topic)) topics.push(a.topic);
  });
  if (!topics.length) {
    grid.innerHTML = '<p class="text-sm fg-4">Chưa có chủ đề nào.</p>';
    return;
  }
  grid.innerHTML = topics
    .map((topic) => {
      const count = db.assignments.filter(
        (a) => a.topic === topic && a.isPublic,
      ).length;
      return `
        <div class="bg-body rounded-7 border border-subtle p-5">
          <strong class="text-sm fg-body">${escapeHtml(topic)}</strong>
          <p class="text-xs fg-4 mt-1">${count} bài tập công khai</p>
        </div>
      `;
    })
    .join("");
}

function hydrateVisitorOverview() {
  const visibleLessons = db.lessons.filter((l) => l.isPublic);
  const visibleAssignments = db.assignments.filter((a) => a.isPublic);

  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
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
  if (lessonsCount) lessonsCount.textContent = String(visibleLessons.length);

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.innerHTML = visibleLessons.map(renderLessonCard).join("");
  }

  const assignmentsCount = document.getElementById("assignments-count");
  if (assignmentsCount) {
    assignmentsCount.textContent = String(visibleAssignments.length);
  }

  const assignmentsList = document.getElementById("assignments-list");
  if (assignmentsList) {
    assignmentsList.innerHTML = visibleAssignments
      .map(renderAssignmentRow)
      .join("");
  }

  const schedulesList = document.getElementById("schedules-list");
  if (schedulesList && Array.isArray(db.schedules)) {
    schedulesList.innerHTML = db.schedules.map(renderScheduleItem).join("");
  }
}

function bindEvents() {
  bindRoleAndLogoutEvents("guest");

  const lessonsBtn = document.getElementById("btn-interactive-lessons");
  if (lessonsBtn) {
    lessonsBtn.addEventListener("click", () => {
      window.location.href = "visitor-problem-statements.html";
    });
  }

  const ideBtn = document.getElementById("btn-open-ide");
  if (ideBtn) {
    ideBtn.addEventListener("click", () => {
      window.location.href = "visitor-problem-statements.html";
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
  initLayout();
  renderNavbar("guest", "visitor-problem-overview.html");
  hydrateVisitorOverview();
  renderOverviewStats();
  renderTopicCatalog();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
