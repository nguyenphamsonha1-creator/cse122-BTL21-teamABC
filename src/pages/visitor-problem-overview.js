import { db } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { saveSession } from "../lib/session.js";
import { fetchTopics } from "../lib/data/topics.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

let loadedAssignments = [];

function openLesson(id) {
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  window.location.href = "visitor-problem-statements.html";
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
  window.location.href = "visitor-problem-statements.html";
}




async function loadAssignmentsSection() {
  const assignmentsCount = document.getElementById("assignments-count");
  const assignmentsList = document.getElementById("assignments-list");
  if (!assignmentsList && !assignmentsCount) return;

  if (assignmentsList) {
    assignmentsList.innerHTML = renderLoadingState({
      message: "Đang tải danh sách bài tập công khai...",
      compact: true,
    });
  }

  try {
    const assignments = await fetchAssignments({ includeTestCases: false });
    loadedAssignments = assignments.filter((a) => a.isPublic);
    if (assignmentsCount) {
      assignmentsCount.textContent = String(loadedAssignments.length);
    }
    if (assignmentsList) {
      assignmentsList.innerHTML = loadedAssignments.length
        ? loadedAssignments.map(renderAssignmentRow).join("")
        : renderEmptyState({
            title: "Chưa có bài tập công khai",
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
  renderOverviewStats();
}

function renderOverviewStats() {
  const statsEl = document.getElementById("overview-stats");
  if (!statsEl) return;
  const publicAssignments = loadedAssignments.filter((a) => a.isPublic);
  const pythonCount = publicAssignments.filter(
    (a) => String(a.language || "").toLowerCase() === "python",
  ).length;
  const topicCount = new Set(
    loadedAssignments.map((a) => a.topic).filter(Boolean),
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

async function renderTopicCatalog() {
  const grid = document.getElementById("topics-grid");
  if (!grid) return;

  grid.innerHTML = renderLoadingState({
    message: "Đang tải danh mục chủ đề...",
    compact: true,
  });

  try {
    const topics = await fetchTopics();
    if (!topics.length) {
      grid.innerHTML = renderEmptyState({
        title: "Chưa có chủ đề nào",
        compact: true,
      });
      return;
    }
    grid.innerHTML = topics
      .map((topic) => {
        const count = loadedAssignments.filter(
          (a) => a.isPublic && (a.topicId === topic.id || a.topic === topic.name),
        ).length;
        const desc = topic.description
          ? `<p class="text-xs fg-4 mt-1">${escapeHtml(topic.description)}</p>`
          : "";
        return `
          <div class="bg-body rounded-7 border border-subtle p-5">
            <strong class="text-sm fg-body">${escapeHtml(topic.name)}</strong>
            ${desc}
            <p class="text-xs fg-4 mt-1">${count} bài tập công khai</p>
          </div>
        `;
      })
      .join("");
  } catch (error) {
    grid.innerHTML = renderErrorState({
      title: "Không thể tải chủ đề",
      message: formatApiError(error),
      retryAttr: 'data-retry="topics-grid"',
      compact: true,
    });
    grid
      .querySelector('[data-retry="topics-grid"]')
      ?.addEventListener("click", () => {
        renderTopicCatalog();
      });
  }
}

function hydrateVisitorOverview() {
  const visibleLessons = db.lessons.filter((l) => l.isPublic);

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
  initLayout();
  renderNavbar("guest", "visitor-problem-overview.html");
  hydrateVisitorOverview();
  loadAssignmentsSection();
  renderTopicCatalog();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
