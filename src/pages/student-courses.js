import { renderNavbar } from "../components/navbar.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import {
  getCourses,
  getSelectedCourseId,
  lessonsForCourse,
  selectCourse,
  languageLabel,
} from "../lib/course-store.js";

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const courses = getCourses();
  const selectedId = getSelectedCourseId();

  root.innerHTML = `
    <section class="bg-subtle-primary border cs-border-blue-200 rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div class="cs-max-w-3xl">
        <p class="text-xs fw-bold text-uppercase cs-tracking-wider fg-emphasis-primary">Cổng môn học · Chọn một lần, đồng bộ mọi trang</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Chọn môn học để vào lớp</h1>
        <p class="text-sm fg-3 mt-2">Mỗi môn là một khóa riêng, có chương riêng. Sau khi chọn, trang Hôm nay, Bài giảng, Trắc nghiệm và Luyện tập đều theo môn này cho đến khi bạn đổi môn.</p>
      </div>
      <span class="cs-pill is-brand">${courses.length} khóa học</span>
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
                  ${active ? "Tiếp tục học môn này →" : "Chọn môn này & vào lớp →"}
                </button>
              </div>
            </article>
          `;
        })
        .join("")}
    </section>
  `;
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    const button = event.target.closest("[data-course-choose]");
    if (!button) return;
    selectCourse(button.dataset.courseChoose);
    showToast("Đã chọn môn học. Các trang học tập sẽ dùng môn này.");
    window.location.href = "student-today.html";
  });
  bindRoleAndLogoutEvents("student");
}

function boot() {
  renderNavbar("student", "student-courses.html");
  render();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
