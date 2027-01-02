import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { fetchUsers } from "../lib/data/users.js";
import {
  getCourses,
  getCourse,
  getSelectedCourseId,
  lessonsForCourse,
  assignmentsForCourse,
  chaptersForCourse,
  selectCourse,
  languageLabel,
} from "../lib/course-store.js";
import { fetchAssignments } from "../lib/data/assignments.js";

let showPicker = false;
let loadedAssignments = [];
let loadedUsers = [];

function instructorName(course) {
  const user = loadedUsers.find(
    (item) => item.email && item.email.toLowerCase() === String(course.instructorEmail || "").toLowerCase(),
  );
  return user ? user.name : "Giảng viên phụ trách";
}

function renderSelectedClass(course) {
  const chapters = chaptersForCourse(course.id);
  const lessonCount = lessonsForCourse(course.id).length;
  const assignmentCount = assignmentsForCourse(course.id, loadedAssignments).length;

  return `
    <section class="bg-subtle-primary border cs-border-blue-200 rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div class="cs-max-w-3xl">
        <p class="text-xs fw-bold text-uppercase cs-tracking-wider fg-emphasis-primary">Lớp đang học</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">${escapeHtml(course.icon || "📘")} ${escapeHtml(course.title)}</h1>
        <p class="text-sm fg-3 mt-2">${escapeHtml(course.description || "")}</p>
      </div>
      <button type="button" data-change-class class="cs-outline-btn">Đổi lớp</button>
    </section>

    <section class="cs-course-card is-selected">
      <div class="d-flex flex-wrap gap-2">
        <span class="cs-pill">${escapeHtml(languageLabel(course.language))}</span>
        <span class="cs-pill">${escapeHtml(course.level || "BEGINNER")}</span>
        <span class="cs-pill">${escapeHtml(course.status || "PUBLISHED")}</span>
      </div>
      <dl class="cs-class-info mt-4">
        <div><dt>Giảng viên</dt><dd>${escapeHtml(instructorName(course))}</dd></div>
        <div><dt>Mã lớp</dt><dd>${escapeHtml(course.id)}</dd></div>
        <div><dt>Chương</dt><dd>${chapters.length}</dd></div>
        <div><dt>Bài giảng</dt><dd>${lessonCount}</dd></div>
        <div><dt>Bài tập</dt><dd>${assignmentCount}</dd></div>
      </dl>
      <div class="d-flex flex-wrap gap-3 mt-5">
        <a href="student-today.html" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold">Hôm nay</a>
        <a href="student-learning-path.html" class="cs-outline-btn">Giáo trình</a>
        <a href="student-problem-list.html" class="cs-outline-btn">Bài tập</a>
      </div>
    </section>
  `;
}

function renderPicker(selectedId) {
  const courses = getCourses();
  return `
    <section class="bg-subtle-primary border cs-border-blue-200 rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div class="cs-max-w-3xl">
        <p class="text-xs fw-bold text-uppercase cs-tracking-wider fg-emphasis-primary">Cổng lớp học · Chọn một lần, đồng bộ mọi trang</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Chọn lớp học</h1>
        <p class="text-sm fg-3 mt-2">Mỗi lớp là một khóa riêng, có chương riêng. Sau khi chọn, trang Hôm nay, Giáo trình, Bài tập, Trắc nghiệm và Luyện tập đều theo lớp này cho đến khi bạn đổi lớp.</p>
      </div>
      <span class="cs-pill is-brand">${courses.length} lớp học</span>
    </section>

    <section class="cs-grid-2">
      ${courses
        .map((course) => {
          const active = course.id === selectedId;
          const lessonCount = lessonsForCourse(course.id).length;
          return `
            <article class="cs-course-card${active ? " is-selected" : ""}">
              <div class="d-flex align-items-start justify-content-between gap-3">
                <span class="cs-course-icon">${escapeHtml(course.icon || "📘")}</span>
                <div class="d-flex flex-wrap gap-2 justify-content-end">
                  <span class="cs-pill">${escapeHtml(languageLabel(course.language))}</span>
                  <span class="cs-pill">${escapeHtml(course.level || "BEGINNER")}</span>
                </div>
              </div>
              <div>
                <h2 class="text-lg fw-bold fg-body">${escapeHtml(course.title)}</h2>
                <p class="text-sm fg-3 mt-2">${escapeHtml(course.description || "")}</p>
              </div>
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-auto pt-2">
                <span class="text-xs fg-4">${lessonCount} bài giảng${active ? " · Đang học" : ""}</span>
                <button type="button" data-course-choose="${escapeHtml(course.id)}" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold">
                  ${active ? "Vào lớp" : "Chọn lớp"}
                </button>
              </div>
            </article>
          `;
        })
        .join("")}
    </section>
  `;
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const selectedId = getSelectedCourseId();
  const selected = getCourse(selectedId);
  if (selected && !showPicker) {
    root.innerHTML = renderSelectedClass(selected);
    return;
  }
  root.innerHTML = renderPicker(selectedId);
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-change-class]")) {
      showPicker = true;
      render();
      safeCreateIcons();
      return;
    }
    const button = event.target.closest("[data-course-choose]");
    if (!button) return;
    selectCourse(button.dataset.courseChoose);
    showPicker = false;
    showToast("Đã chọn lớp học. Các trang học tập sẽ dùng lớp này.");
    render();
    safeCreateIcons();
  });
  bindRoleAndLogoutEvents("student");
}

function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-courses.html");
  initLayout();
  render();
  bindEvents();
  safeCreateIcons();
  Promise.allSettled([
    fetchAssignments({ includeTestCases: false }),
    fetchUsers(),
  ]).then(([assignmentsRes, usersRes]) => {
    loadedAssignments =
      assignmentsRes.status === "fulfilled" ? assignmentsRes.value : [];
    loadedUsers = usersRes.status === "fulfilled" ? usersRes.value : [];
    render();
    safeCreateIcons();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
