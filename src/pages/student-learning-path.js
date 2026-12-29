import { renderNavbar } from "../components/navbar.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { saveSession } from "../lib/session.js";
import {
  getSelectedCourse,
  chaptersForCourse,
  lessonsForCourse,
  languageLabel,
} from "../lib/course-store.js";
import { getQuizChapters } from "../lib/quiz-bank.js";
import { isLessonRead } from "../lib/learning-progress.js";

function findQuizChapter(courseId, chapterId) {
  return getQuizChapters().find(
    (chapter) => chapter.courseId === courseId && chapter.chapterId === chapterId,
  );
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const course = getSelectedCourse();

  if (!course) {
    root.innerHTML = `
      <section class="bg-subtle-primary border cs-border-blue-200 rounded-9 p-7">
        <p class="text-xs fw-bold text-uppercase cs-tracking-wider fg-emphasis-primary">Bài giảng &amp; Lộ trình</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Chọn môn học để xem lộ trình</h1>
        <p class="text-sm fg-3 mt-2 max-w-2xl">Mỗi môn có chương và bài giảng riêng. Hãy chọn môn trước khi vào Bài giảng, Trắc nghiệm và Luyện tập.</p>
        <a href="student-courses.html" class="d-inline-block mt-4 px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold">🎓 Chọn môn học →</a>
      </section>
    `;
    return;
  }

  const chapters = chaptersForCourse(course.id);
  const lessons = lessonsForCourse(course.id);
  const readCount = lessons.filter((lesson) => isLessonRead(lesson.id)).length;
  const percent = lessons.length ? Math.round((readCount / lessons.length) * 100) : 0;

  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div>
        <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Khóa học đang chọn · ${escapeHtml(languageLabel(course.language))}</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Bài giảng &amp; Lộ trình ${escapeHtml(course.title)}</h1>
        <p class="text-sm fg-3 mt-2">${escapeHtml(course.description || "")}</p>
      </div>
      <div class="d-flex flex-wrap gap-3">
        <a href="student-courses.html" class="px-4 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">🎓 Chọn môn học khác</a>
        <a href="student-today.html" class="px-4 py-3 rounded bg-primary fg-white text-sm fw-medium">Hôm nay</a>
      </div>
    </section>

    <section class="cs-grid-2-1">
      <div class="cs-space-y-4">
        ${
          chapters.length
            ? chapters
                .map((chapter) => {
                  const quiz = findQuizChapter(course.id, chapter.chapterId);
                  return `
                    <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-3">
                      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
                        <div>
                          <h2 class="fw-bold fg-body">${escapeHtml(chapter.chapter)}</h2>
                          <p class="text-xs fg-4 mt-1">${chapter.lessons.length} bài giảng</p>
                        </div>
                        ${
                          quiz
                            ? `<button type="button" data-open-quiz data-course="${escapeHtml(course.id)}" data-chapter="${escapeHtml(chapter.chapterId)}" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-semibold cs-hover-bg-gray-050">📝 Trắc nghiệm chương (${quiz.count} câu)</button>`
                            : ""
                        }
                      </div>
                      <div class="cs-space-y-2">
                        ${chapter.lessons
                          .map((lesson) => {
                            const read = isLessonRead(lesson.id);
                            return `
                              <div class="cs-today-item">
                                <div class="min-w-0">
                                  <div class="fw-semibold text-sm fg-body">${escapeHtml(lesson.title)}</div>
                                  <div class="text-xs fg-4 mt-1">${escapeHtml(lesson.topic || "Bài giảng")}${lesson.theme === "rpg" ? " · Theme RPG" : ""}</div>
                                </div>
                                <div class="d-flex flex-column align-items-end gap-1">
                                  <span class="cs-pill ${read ? "is-ok" : "is-warn"}">${read ? "✓ Đã đọc" : "Chưa đọc"}</span>
                                  <button type="button" data-open-lesson="${escapeHtml(lesson.id)}" class="text-xs fw-semibold fg-primary cs-hover-underline">Đọc bài →</button>
                                </div>
                              </div>
                            `;
                          })
                          .join("")}
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="bg-body border border-subtle rounded-7 p-6 text-sm fg-3">Môn này chưa có bài giảng. Hãy chọn môn khác hoặc quay lại sau nhé.</div>`
        }
      </div>

      <aside class="cs-space-y-4">
        <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-3">
          <h3 class="fw-bold fg-body">Tiến độ đọc</h3>
          <div class="cs-progress-track"><div class="cs-progress-fill" style="width: ${percent}%"></div></div>
          <p class="text-sm fg-3">Đã đọc <strong>${readCount}/${lessons.length}</strong> bài giảng (${percent}%).</p>
          <p class="text-xs fg-4">Đánh dấu đã đọc trong trang bài giảng để tăng tiến độ.</p>
        </div>
        <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-2">
          <h3 class="fw-bold fg-body text-sm">Học tiếp</h3>
          <a href="student-lesson.html" class="d-block text-sm fg-primary cs-hover-underline">📖 Đọc bài giảng</a>
          <a href="student-code-explain.html" class="d-block text-sm fg-primary cs-hover-underline">🧩 Mở bài giảng tương tác</a>
          <a href="student-quiz.html" class="d-block text-sm fg-primary cs-hover-underline">📝 Làm trắc nghiệm chương</a>
          <a href="student-problem-list.html" class="d-block text-sm fg-primary cs-hover-underline">📋 Luyện tập bài tập</a>
        </div>
      </aside>
    </section>
  `;
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    const lessonBtn = event.target.closest("[data-open-lesson]");
    if (lessonBtn) {
      saveSession({ selectedLessonId: lessonBtn.dataset.openLesson, activeDebugStep: 0 });
      window.location.href = `student-lesson.html?lessonId=${encodeURIComponent(lessonBtn.dataset.openLesson)}`;
      return;
    }
    const quizBtn = event.target.closest("[data-open-quiz]");
    if (quizBtn) {
      saveSession({
        quizCourseId: quizBtn.dataset.course,
        quizChapterId: quizBtn.dataset.chapter,
      });
      window.location.href = "student-quiz.html";
    }
  });
  bindRoleAndLogoutEvents("student");
}

function boot() {
  renderNavbar("student", "student-learning-path.html");
  render();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
