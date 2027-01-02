import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { loadSession, saveSession } from "../lib/session.js";
import {
  ensureCoursesData,
  getCourse,
  getSelectedCourse,
} from "../lib/course-store.js";
import {
  renderLoadingState,
  renderEmptyState,
  renderErrorState,
  formatApiError,
} from "../components/async-state.js";
import { fetchQuizQuestions } from "../lib/data/quiz.js";
import {
  groupQuizChapters,
  filterQuestionsForChapter,
  gradeQuiz,
} from "../lib/quiz-bank.js";
import {
  recordQuizResult,
  getLatestQuizResult,
  addXp,
  touchStreak,
} from "../lib/learning-progress.js";

const state = {
  status: "loading",
  errorMessage: "",
  allQuestions: [],
  chapters: [],
  chapter: null,
  questions: [],
  index: 0,
  selected: null,
  answers: [],
  result: null,
};

function findChapter(courseId, chapterId) {
  return state.chapters.find(
    (chapter) => chapter.courseId === courseId && chapter.chapterId === chapterId,
  );
}

function startChapter(chapter) {
  state.chapter = chapter;
  state.questions = filterQuestionsForChapter(
    state.allQuestions,
    chapter.courseId,
    chapter.chapterId,
  );
  state.index = 0;
  state.selected = null;
  state.answers = [];
  state.result = null;
  render();
  safeCreateIcons();
}

function exitChapter() {
  state.chapter = null;
  state.questions = [];
  state.result = null;
  saveSession({ quizCourseId: "", quizChapterId: "" });
  render();
  safeCreateIcons();
}

function renderChapterList() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const course = getSelectedCourse();
  const chapters = state.chapters.filter(
    (chapter) => !course || chapter.courseId === course.id,
  );
  const shown = chapters.length ? chapters : state.chapters;
  const bodyHtml = shown.length
    ? `<section class="cs-grid-2">
        ${shown
          .map((chapter) => {
            const chapterCourse = getCourse(chapter.courseId);
            const latest = getLatestQuizResult(chapter.courseId, chapter.chapterId);
            return `
              <article class="cs-course-card">
                <div class="d-flex align-items-start justify-content-between gap-3">
                  <span class="cs-course-icon">${escapeHtml(chapterCourse?.icon || "📝")}</span>
                  <span class="cs-pill ${latest ? "is-ok" : "is-warn"}">${latest ? `Lần trước: ${latest.score} điểm` : "Chưa làm"}</span>
                </div>
                <div>
                  <div class="text-xs fg-4">${escapeHtml(chapterCourse?.title || chapter.courseId)}</div>
                  <h2 class="text-lg fw-bold fg-body mt-1">${escapeHtml(chapter.chapter)}</h2>
                  <p class="text-sm fg-3 mt-2">${chapter.count} câu hỏi trắc nghiệm</p>
                </div>
                <div class="d-flex justify-content-end mt-auto pt-2">
                  <button type="button" data-start-quiz data-course="${escapeHtml(chapter.courseId)}" data-chapter="${escapeHtml(chapter.chapterId)}" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold">Bắt đầu</button>
                </div>
              </article>
            `;
          })
          .join("")}
      </section>`
    : renderEmptyState({
        title: "Chưa có bài kiểm tra nào",
        message: "Ngân hàng câu hỏi trắc nghiệm hiện đang trống. Hãy quay lại sau hoặc ôn bài học trước.",
        actionLabel: "Ôn bài trước",
        actionHref: "student-learning-path.html",
      });

  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div>
        <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">${course ? `Khóa đang chọn · ${escapeHtml(course.title)}` : "Tất cả khóa học"}</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Bài kiểm tra chương</h1>
        <p class="text-sm fg-3 mt-2">Chọn chương để làm bài trắc nghiệm nhanh. Kết quả được lưu lại cho từng chương.</p>
      </div>
      <a href="student-learning-path.html" class="px-4 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">📖 Ôn bài trước</a>
    </section>
    ${bodyHtml}
  `;
}

function renderQuestion() {
  const root = document.getElementById("page-root");
  if (!root || !state.chapter) return;
  const course = getCourse(state.chapter.courseId);
  const total = state.questions.length;
  const question = state.questions[state.index];
  const isLast = state.index === total - 1;
  const percent = Math.round(((state.index + 1) / total) * 100);
  const picked = state.selected;

  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7 cs-space-y-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Trắc nghiệm · ${escapeHtml(course?.title || "")}</p>
          <h1 class="text-xl cs-fw-800 fg-body mt-1">${escapeHtml(state.chapter.chapter)}</h1>
        </div>
        <button type="button" id="btn-exit-quiz" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-medium cs-hover-bg-gray-050">Danh sách chương</button>
      </div>
      <div class="cs-space-y-2">
        <div class="d-flex justify-content-between text-xs fg-3 fw-semibold">
          <span>Câu ${state.index + 1}/${total}</span>
          <span>${percent}%</span>
        </div>
        <div class="cs-progress-track"><div class="cs-progress-fill" style="width: ${percent}%"></div></div>
      </div>
    </section>

    <section class="bg-body border border-subtle rounded-7 p-6 cs-space-y-4">
      <h2 class="text-lg fw-bold fg-body">${escapeHtml(question.question)}</h2>
      <div class="cs-space-y-2">
        ${question.options
          .map(
            (option, index) => `
              <button type="button" data-option="${index}" class="cs-option${picked === index ? " is-selected" : ""}">
                <strong>${String.fromCharCode(65 + index)}.</strong> ${escapeHtml(option)}
              </button>
            `,
          )
          .join("")}
      </div>
      <div class="d-flex justify-content-between align-items-center gap-3 pt-2">
        <span class="text-xs fg-4">${picked === null ? "Hãy chọn một đáp án." : "Đã chọn đáp án. Bấm nút bên phải để tiếp tục."}</span>
        <button type="button" id="btn-next-question" data-last="${isLast ? "true" : "false"}" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold cs-disabled-opacity" ${picked === null ? "disabled" : ""}>
          ${isLast ? "Nộp bài" : "Câu tiếp theo"}
        </button>
      </div>
    </section>
  `;
}

function submitQuiz() {
  const result = gradeQuiz(state.questions, state.answers);
  state.result = result;
  recordQuizResult({
    courseId: state.chapter.courseId,
    chapterId: state.chapter.chapterId,
    correct: result.correct,
    total: result.total,
  });
  addXp(result.correct * 10);
  touchStreak();
  showToast(`Đã nộp bài: ${result.correct}/${result.total} câu đúng (${result.score} điểm).`);
  render();
  safeCreateIcons();
}

function renderResult() {
  const root = document.getElementById("page-root");
  if (!root || !state.chapter || !state.result) return;
  const result = state.result;
  const passed = result.score >= 50;
  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7 cs-space-y-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-4">
        <div>
          <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Kết quả trắc nghiệm</p>
          <h1 class="text-2xl cs-fw-800 fg-body mt-2">${escapeHtml(state.chapter.chapter)}</h1>
        </div>
        <span class="cs-pill ${passed ? "is-ok" : "is-bad"}">${passed ? "✓ Đạt" : "Chưa đạt"} · ${result.score} điểm</span>
      </div>
      <div class="cs-grid-3">
        <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050"><div class="text-xl fw-bold fg-success">${result.correct}</div><div class="text-xs fg-4 mt-1">Câu đúng</div></div>
        <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050"><div class="text-xl fw-bold fg-body">${result.total - result.correct}</div><div class="text-xs fg-4 mt-1">Câu sai</div></div>
        <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050"><div class="text-xl fw-bold fg-primary">+${result.correct * 10} XP</div><div class="text-xs fg-4 mt-1">Điểm thưởng</div></div>
      </div>
      <div class="d-flex flex-wrap gap-3">
        <button type="button" id="btn-retry-quiz" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold">Làm lại</button>
        <button type="button" id="btn-exit-quiz" class="px-5 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">Danh sách chương</button>
        <a href="student-today.html" class="px-5 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">Hôm nay</a>
      </div>
    </section>

    <section class="cs-space-y-3">
      ${result.details
        .map((detail, index) => {
          const q = detail.question;
          return `
            <article class="bg-body border border-subtle rounded-7 p-5 cs-space-y-2">
              <h2 class="fw-bold fg-body">Câu ${index + 1}: ${escapeHtml(q.question)}</h2>
              <div class="d-flex flex-wrap gap-2">
                ${q.options
                  .map((option, optIndex) => {
                    let cls = "";
                    if (optIndex === detail.correctAnswer) cls = " is-correct";
                    else if (optIndex === detail.picked) cls = " is-wrong";
                    return `<span class="cs-pill${cls === " is-correct" ? " is-ok" : cls === " is-wrong" ? " is-bad" : ""}">${String.fromCharCode(65 + optIndex)}. ${escapeHtml(option)}</span>`;
                  })
                  .join("")}
              </div>
              <p class="text-xs fg-3">${detail.correct ? "✓ Bạn chọn đúng." : detail.picked === null ? "Bạn chưa trả lời câu này." : "✗ Bạn chọn sai."} ${escapeHtml(q.explanation || "")}</p>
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
  if (state.status === "loading") {
    root.innerHTML = renderLoadingState({ message: "Đang tải câu hỏi trắc nghiệm..." });
    return;
  }
  if (state.status === "error") {
    root.innerHTML = renderErrorState({
      title: "Không thể tải bài kiểm tra trắc nghiệm",
      message: state.errorMessage,
    });
    return;
  }
  if (!state.chapter) renderChapterList();
  else if (state.result) renderResult();
  else renderQuestion();
}

async function loadQuizData() {
  state.status = "loading";
  state.errorMessage = "";
  render();
  safeCreateIcons();
  try {
    const questions = await fetchQuizQuestions();
    state.allQuestions = questions;
    state.chapters = groupQuizChapters(questions);
    state.status = "ready";

    const session = loadSession();
    const chapter =
      session.quizCourseId && session.quizChapterId
        ? findChapter(session.quizCourseId, session.quizChapterId)
        : null;
    if (chapter) {
      state.chapter = chapter;
      state.questions = filterQuestionsForChapter(
        state.allQuestions,
        chapter.courseId,
        chapter.chapterId,
      );
    } else {
      state.chapter = null;
      state.questions = [];
    }
  } catch (error) {
    state.status = "error";
    state.allQuestions = [];
    state.chapters = [];
    state.chapter = null;
    state.questions = [];
    state.errorMessage = formatApiError(error);
  }
  render();
  safeCreateIcons();
  try {
    // Khóa học dùng để lọc/nhãn thẻ cần có trong cache (P4.9).
    await ensureCoursesData();
  } catch {
    // Không bắt buộc: trang vẫn hiện được danh sách chương theo dữ liệu trắc nghiệm.
  }
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-async-retry]")) {
      loadQuizData();
      return;
    }
    const startBtn = event.target.closest("[data-start-quiz]");
    if (startBtn) {
      const chapter = findChapter(startBtn.dataset.course, startBtn.dataset.chapter);
      if (chapter) startChapter(chapter);
      return;
    }
    const optionBtn = event.target.closest("[data-option]");
    if (optionBtn && state.chapter && !state.result) {
      state.selected = Number(optionBtn.dataset.option);
      state.answers[state.index] = state.selected;
      render();
      safeCreateIcons();
      return;
    }
    if (event.target.closest("#btn-next-question")) {
      if (state.selected === null) return;
      state.answers[state.index] = state.selected;
      if (state.index >= state.questions.length - 1) {
        submitQuiz();
      } else {
        state.index += 1;
        state.selected = state.answers[state.index] ?? null;
        render();
        safeCreateIcons();
      }
      return;
    }
    if (event.target.closest("#btn-exit-quiz")) {
      exitChapter();
      return;
    }
    if (event.target.closest("#btn-retry-quiz") && state.chapter) {
      startChapter(state.chapter);
    }
  });
  bindRoleAndLogoutEvents("student");
}

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-quiz.html");
  initLayout();
  bindEvents();
  await loadQuizData();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
