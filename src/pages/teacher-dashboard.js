import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { db } from "../lib/db.js";
import { fetchAssignments } from "../lib/data/assignments.js";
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

function hydrateTeacherDashboard() {
  const user = db.users?.find((u) => u.role === "lecturer");
  if (user) {
    document.getElementById("welcome-badge").textContent = `Xin chào, ${user.name}`;
  }

  if (db.siteConfig?.announcement) {
    document.getElementById("site-announcement").textContent = db.siteConfig.announcement;
  }

  hydrateSubmissionStats([]);
  loadSubmissionStats();

  document.getElementById("lessons-grid").innerHTML = db.lessons
    .map((lesson) => renderLessonCard({ ...lesson, actionLabel: "Đến trang soạn bài" }))
    .join("") || '<p class="text-sm fg-3">Chưa có bài giảng.</p>';

  document.getElementById("schedules-list").innerHTML = (db.schedules || [])
    .map(renderScheduleItem)
    .join("") || '<p class="text-sm fg-3">Chưa có lịch học.</p>';

  loadAssignmentsSection();
}

function bindEvents() {
  document.getElementById("lessons-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-lesson-id]");
    if (!button) return;
    saveSession({ selectedLessonId: button.dataset.lessonId, activeDebugStep: 0 });
    window.location.href = "teacher-problem-manage.html#create-lesson-form";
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
