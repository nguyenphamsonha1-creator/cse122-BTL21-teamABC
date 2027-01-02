import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { saveSession } from "../lib/session.js";
import {
  ensureCoursesData,
  getSelectedCourse,
  chaptersForCourse,
  lessonsForCourse,
} from "../lib/course-store.js";
import {
  renderLoadingState,
  renderErrorState,
  formatApiError,
} from "../components/async-state.js";
import { fetchQuizChapters } from "../lib/data/quiz.js";
import { isLessonRead } from "../lib/learning-progress.js";

const quizState = {
  status: "loading",
  chapters: [],
  errorMessage: "",
};

function findQuizChapter(courseId, chapterId) {
  return quizState.chapters.find(
    (quiz) => quiz.courseId === courseId && quiz.chapterId === chapterId,
  );
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const course = getSelectedCourse();

  if (!course) {
    root.innerHTML = `
      <section class="cs-page-head">
        <h1 class="text-3xl cs-fw-800 fg-body">Giáo trình số</h1>
        <p class="text-sm fg-3 mt-2">Tài liệu học tập theo từng lớp, có ghi nhận tiến độ đọc và bài kiểm tra mở chương.</p>
      </section>
      <div class="cs-chapter-card p-6">
        <p class="fw-semibold fg-body">Bạn chưa chọn lớp học.</p>
        <p class="text-sm fg-3 mt-1">Chọn lớp để xem giáo trình của lớp đó.</p>
        <a href="student-courses.html" class="cs-outline-btn mt-4"><i data-lucide="graduation-cap"></i><span>Chọn lớp học</span></a>
      </div>
    `;
    return;
  }

  const chapters = chaptersForCourse(course.id);
  const lessons = lessonsForCourse(course.id);
  const readCount = lessons.filter((lesson) => isLessonRead(lesson.id)).length;

  root.innerHTML = `
    <section class="cs-page-head">
      <h1 class="text-3xl cs-fw-800 fg-body">Giáo trình số</h1>
      <p class="text-sm fg-3 mt-2">Tài liệu học tập theo từng lớp, có ghi nhận tiến độ đọc và bài kiểm tra mở chương.</p>
    </section>

    <section class="d-flex flex-wrap align-items-center justify-content-between gap-3">
      <div class="d-flex align-items-center gap-2">
        <span class="cs-chapter-icon">${escapeHtml(course.icon || "📘")}</span>
        <div>
          <h2 class="text-lg fw-bold fg-body">${escapeHtml(course.title)}</h2>
          <p class="text-xs fg-4">${lessons.length} bài giảng · đã đọc xong ${readCount} / ${lessons.length} bài</p>
        </div>
      </div>
      <a href="student-code-explain.html" class="cs-outline-btn"><i data-lucide="book-open"></i><span>Bài giảng tương tác</span></a>
    </section>

    <section>
      ${
        chapters.length
          ? chapters
              .map((chapter, index) => {
                const quiz = findQuizChapter(course.id, chapter.chapterId);
                const total = chapter.lessons.length;
                const chapterRead = chapter.lessons.filter((lesson) => isLessonRead(lesson.id)).length;
                const percent = total ? Math.round((chapterRead / total) * 100) : 0;
                const rows = chapter.lessons
                  .map((lesson) => {
                    const read = isLessonRead(lesson.id);
                    return `
                      <button type="button" class="cs-chapter-row" data-open-lesson="${escapeHtml(lesson.id)}">
                        <span class="cs-chapter-row-title">${escapeHtml(lesson.title)}<span class="cs-chapter-row-sub">${escapeHtml(lesson.topic || "Bài giảng")}${lesson.theme === "rpg" ? " · Theme RPG" : ""}</span></span>
                        <span class="cs-pill ${read ? "is-ok" : "is-warn"}">${read ? "✓ Đã đọc xong" : "Chưa đọc"}</span>
                      </button>
                    `;
                  })
                  .join("");
                return `
                  <details class="cs-chapter-card"${index === 0 ? " open" : ""}>
                    <summary class="cs-chapter-summary">
                      <i data-lucide="chevron-right" class="cs-chapter-chevron"></i>
                      <span class="cs-chapter-icon"><i data-lucide="book-open"></i></span>
                      <span class="cs-chapter-head">
                        <span class="cs-chapter-title">${escapeHtml(chapter.chapter)}</span>
                        <span class="cs-chapter-meta">${total} bài giảng · đã đọc xong ${chapterRead} / ${total} bài</span>
                        <span class="cs-chapter-progress"><span style="width: ${percent}%"></span></span>
                      </span>
                    </summary>
                    <div class="cs-chapter-body">
                      ${rows}
                      ${
                        quizState.status === "loading"
                          ? `<div class="cs-chapter-quiz-row">${renderLoadingState({ message: "Đang tải trắc nghiệm...", compact: true })}</div>`
                          : quizState.status === "error"
                            ? `<div class="cs-chapter-quiz-row">${renderErrorState({ title: "Không tải được trắc nghiệm", message: quizState.errorMessage, compact: true })}</div>`
                            : quiz
                              ? `<div class="cs-chapter-quiz-row"><button type="button" class="cs-outline-btn" data-open-quiz data-course="${escapeHtml(course.id)}" data-chapter="${escapeHtml(chapter.chapterId)}"><i data-lucide="clipboard-check"></i><span>Trắc nghiệm chương (${quiz.count} câu)</span></button></div>`
                              : ""
                      }
                    </div>
                  </details>
                `;
              })
              .join("")
          : `<div class="cs-chapter-card p-6 text-sm fg-3">Lớp này chưa có bài giảng. Hãy chọn lớp khác hoặc quay lại sau nhé.</div>`
      }
    </section>
  `;
}

async function loadQuizChapters() {
  quizState.status = "loading";
  quizState.errorMessage = "";
  render();
  safeCreateIcons();
  try {
    quizState.chapters = await fetchQuizChapters();
    quizState.status = "ready";
  } catch (error) {
    quizState.chapters = [];
    quizState.status = "error";
    quizState.errorMessage = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-async-retry]")) {
      loadQuizChapters();
      return;
    }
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

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-learning-path.html");
  initLayout();
  try {
    // Khóa học + bài giảng cần có trong cache để trang hiện đúng giáo trình (P4.9).
    await ensureCoursesData();
  } catch {
    // Trang vẫn render được; nếu API lỗi, phần bài giảng trống và người dùng
    // có thể chọn lớp khác để thử lại.
  }
  render();
  bindEvents();
  safeCreateIcons();
  await loadQuizChapters();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
