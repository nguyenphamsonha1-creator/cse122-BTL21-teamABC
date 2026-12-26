import { renderNavbar } from "../components/navbar.js";
import { db } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { renderLessonCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { safeCreateIcons } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { saveSession } from "../lib/session.js";


function hydrateTeacherDashboard() {
  const user = db.users?.find((u) => u.role === "lecturer");
  if (user) {
    document.getElementById("welcome-badge").textContent = `Xin chào, ${user.name}`;
  }

  if (db.siteConfig?.announcement) {
    document.getElementById("site-announcement").textContent = db.siteConfig.announcement;
  }

  const submissions = db.submissions || [];
  const passed = submissions.filter((submission) => String(submission.status).startsWith("PASS")).length;
  document.getElementById("lessons-count").textContent = db.lessons.length;
  document.getElementById("assignments-count").textContent = db.assignments.length;
  document.getElementById("submissions-count").textContent = submissions.length;
  document.getElementById("pass-rate").textContent = submissions.length
    ? `${Math.round((passed / submissions.length) * 100)}%`
    : "—";

  document.getElementById("lessons-grid").innerHTML = db.lessons
    .map((lesson) => renderLessonCard({ ...lesson, actionLabel: "Đến trang soạn bài" }))
    .join("") || '<p class="text-sm text-slate-600">Chưa có bài giảng.</p>';

  document.getElementById("assignments-list").innerHTML = db.assignments
    .map((assignment) => renderAssignmentRow({ ...assignment, actionLabel: "Cấu hình bộ test" }))
    .join("") || '<p class="p-4 text-sm text-slate-600">Chưa có bài tập.</p>';

  document.getElementById("schedules-list").innerHTML = (db.schedules || [])
    .map(renderScheduleItem)
    .join("") || '<p class="text-sm text-slate-600">Chưa có lịch học.</p>';
}

function bindEvents() {
  bindRoleAndLogoutEvents("lecturer");

  document.getElementById("lessons-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-lesson-id]");
    if (!button) return;
    saveSession({ selectedLessonId: button.dataset.lessonId, activeDebugStep: 0 });
    window.location.href = "teacher-problem-manage.html#create-lesson-form";
  });

  document.getElementById("assignments-list").addEventListener("click", (event) => {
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
  renderNavbar("lecturer", "teacher-dashboard.html");
  hydrateTeacherDashboard();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
