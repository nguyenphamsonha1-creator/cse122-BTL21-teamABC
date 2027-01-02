import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import { fetchLessons } from "../lib/data/lessons.js";
import { fetchSchedules } from "../lib/data/schedules.js";
import { fetchSiteConfig } from "../lib/data/site-config.js";
import { fetchUsers } from "../lib/data/users.js";
import { fetchSubmissions } from "../lib/data/submissions.js";
import { showToast } from "../components/toast.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons } from "../lib/ui.js";
import { saveSession } from "../lib/session.js";

async function loadAssignmentsSection() {
  const countEl = document.getElementById("assignments-count");
  const listEl = document.getElementById("assignments-list");
  if (listEl) {
    listEl.innerHTML = renderLoadingState({
      message: "Đang tải danh sách bài tập...",
      compact: true,
    });
  }
  try {
    const assignments = await fetchAssignments();
    if (countEl) countEl.textContent = String(assignments.length);
    if (listEl) {
      listEl.innerHTML = assignments.length
        ? assignments
            .map((assignment) =>
              renderAssignmentRow({ ...assignment, actionLabel: "Cấu hình bộ test" }),
            )
            .join("")
        : renderEmptyState({
            title: "Chưa có bài tập",
            message: "Hãy thêm bài tập mới trong mục Quản lý bài tập.",
            compact: true,
          });
    }
  } catch (error) {
    if (countEl) countEl.textContent = "—";
    if (listEl) {
      listEl.innerHTML = renderErrorState({
        title: "Không thể tải bài tập",
        message: formatApiError(error),
        compact: true,
      });
    }
  }
  safeCreateIcons();
}

function hydrateSubmissionStats(submissions) {
  const passed = submissions.filter(
    (submission) => String(submission.status).startsWith("PASS"),
  ).length;
  const submissionsCountEl = document.getElementById("submissions-count");
  const passRateEl = document.getElementById("pass-rate");
  if (submissionsCountEl) submissionsCountEl.textContent = String(submissions.length);
  if (passRateEl) {
    passRateEl.textContent = submissions.length
      ? `${Math.round((passed / submissions.length) * 100)}%`
      : "—";
  }
}

async function loadSubmissionStats() {
  try {
    const submissions = await fetchSubmissions();
    hydrateSubmissionStats(submissions);
  } catch (error) {
    const submissionsCountEl = document.getElementById("submissions-count");
    const passRateEl = document.getElementById("pass-rate");
    if (submissionsCountEl) submissionsCountEl.textContent = "—";
    if (passRateEl) passRateEl.textContent = "—";
  }
}

async function loadLecturerWelcome() {
  try {
    const users = await fetchUsers();
    const user = users.find((u) => u.role === "lecturer");
    if (user) {
      document.getElementById("welcome-badge").textContent = `Xin chào, ${user.name}`;
    }
  } catch {
    // API lỗi: giữ nguyên nhãn mặc định, không fall back dữ liệu cũ
  }
}

function hydrateTeacherDashboard() {
  loadLecturerWelcome();

  // siteConfig (announcement) — lỗi thì giữ nguyên nội dung tĩnh.
  fetchSiteConfig()
    .then((config) => {
      if (config?.announcement) {
        document.getElementById("site-announcement").textContent = config.announcement;
      }
    })
    .catch(() => {});

  hydrateSubmissionStats([]);
  loadSubmissionStats();

  const lessonsGrid = document.getElementById("lessons-grid");
  lessonsGrid.innerHTML = renderLoadingState({ message: "Đang tải bài giảng...", compact: true });
  fetchLessons()
    .then((lessons) => {
      lessonsGrid.innerHTML = lessons.length
        ? lessons
            .map((lesson) => renderLessonCard({ ...lesson, actionLabel: "Đến trang soạn bài" }))
            .join("")
        : renderEmptyState({ title: "Chưa có bài giảng.", compact: true });
    })
    .catch((error) => {
      lessonsGrid.innerHTML = renderErrorState({
        title: "Không thể tải bài giảng",
        message: formatApiError(error),
        retryAttr: "data-lessons-retry",
        compact: true,
      });
    });

  const schedulesList = document.getElementById("schedules-list");
  schedulesList.innerHTML = renderLoadingState({ message: "Đang tải lịch học...", compact: true });
  fetchSchedules()
    .then((schedules) => {
      schedulesList.innerHTML = schedules.length
        ? schedules.map(renderScheduleItem).join("")
        : renderEmptyState({ title: "Chưa có lịch học.", compact: true });
    })
    .catch((error) => {
      schedulesList.innerHTML = renderErrorState({
        title: "Không thể tải lịch học",
        message: formatApiError(error),
        retryAttr: "data-schedules-retry",
        compact: true,
      });
    });

  loadAssignmentsSection();
}

function bindEvents() {
  document.getElementById("lessons-grid").addEventListener("click", (event) => {
    if (event.target.closest("[data-lessons-retry]")) {
      hydrateTeacherDashboard();
      return;
    }
    const button = event.target.closest("[data-lesson-id]");
    if (!button) return;
    saveSession({ selectedLessonId: button.dataset.lessonId, activeDebugStep: 0 });
    window.location.href = "teacher-problem-manage.html#create-lesson-form";
  });

  document.getElementById("schedules-list").addEventListener("click", (event) => {
    if (event.target.closest("[data-schedules-retry]")) {
      hydrateTeacherDashboard();
    }
  });

  document.getElementById("assignments-list").addEventListener("click", (event) => {
    if (event.target.closest("[data-async-retry]")) {
      loadAssignmentsSection();
      return;
    }
    const button = event.target.closest("[data-assignment-id]");
    if (!button) return;
    saveSession({ selectedAssignmentId: button.dataset.assignmentId });
    window.location.href = "teacher-test-case-build.html";
  });

  document.getElementById("btn-join-online-class").addEventListener("click", () => {
    showToast("Đang kết nối phòng họp trực tuyến Codeskill Meet...");
  });
}

function boot() {
  if (!initLecturerNavigation("teacher-dashboard.html")) return;
  initLayout();
  hydrateTeacherDashboard();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
