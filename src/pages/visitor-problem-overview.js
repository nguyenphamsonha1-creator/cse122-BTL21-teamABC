import { showToast } from "../components/toast.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { saveSession } from "../lib/session.js";
import { fetchTopics } from "../lib/data/topics.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import { fetchPublicLessons } from "../lib/data/lessons.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

let loadedAssignments = [];
let loadedPublicLessons = [];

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
  const stats = [
    { value: pythonCount, label: "Bài Python công khai" },
    { value: loadedPublicLessons.length, label: "Bài giảng" },
    { value: topicCount, label: "Chủ đề nền tảng" },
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

async function hydrateVisitorOverview() {
  const { fetchSiteConfig } = await import("../lib/data/site-config.js");
  const { fetchSchedules } = await import("../lib/data/schedules.js");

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

  if (lessonsGrid) {
    lessonsGrid.innerHTML = renderLoadingState({ message: "Đang tải bài giảng công khai...", compact: true });
  }
  fetchPublicLessons()
    .then((lessons) => {
      loadedPublicLessons = lessons;
      if (lessonsCount) lessonsCount.textContent = String(lessons.length);
      if (lessonsGrid) {
        lessonsGrid.innerHTML = lessons.length
          ? lessons.map(renderLessonCard).join("")
          : renderEmptyState({ title: "Chưa có bài giảng công khai", compact: true });
      }
    })
    .catch((error) => {
      loadedPublicLessons = [];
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
