import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { loadSession, saveSession } from "../lib/session.js";
import {
  ensureCoursesData,
  getLessons,
  lessonCourseId,
  chaptersForCourse,
  getCourse,
} from "../lib/course-store.js";
import {
  renderLoadingState,
  renderErrorState,
  formatApiError,
} from "../components/async-state.js";
import { fetchQuizChapters } from "../lib/data/quiz.js";
import {
  isLessonRead,
  markLessonRead,
  unmarkLessonRead,
  addReadingSeconds,
  getReadingSeconds,
  addXp,
  touchStreak,
} from "../lib/learning-progress.js";

const quizState = {
  status: "loading",
  chapters: [],
  errorMessage: "",
};

let currentLessonId = "";
let debugStep = 0;
let pendingSeconds = 0;
let timer = null;

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function getLesson() {
  const lessons = getLessons();
  return lessons.find((lesson) => lesson.id === currentLessonId) || lessons[0] || null;
}

function getQuizChapterForLesson(lesson) {
  if (!lesson) return null;
  const courseId = lessonCourseId(lesson);
  const chapterId = lesson.chapterId || "chuong-1";
  return (
    quizState.chapters.find(
      (chapter) => chapter.courseId === courseId && chapter.chapterId === chapterId,
    ) || null
  );
}

function flushReadingTime() {
  if (pendingSeconds > 0 && currentLessonId) {
    addReadingSeconds(currentLessonId, pendingSeconds);
    pendingSeconds = 0;
  }
}

function updateReadingTimeLabel() {
  if (!currentLessonId) return;
  const value = `${formatDuration(getReadingSeconds(currentLessonId) + pendingSeconds)} phút`;
  const label = document.getElementById("lesson-reading-time");
  if (label) label.textContent = value;
  const side = document.getElementById("lesson-reading-time-side");
  if (side) side.textContent = value;
}

function updateScrollProgress() {
  const fill = document.getElementById("lesson-scroll-fill");
  const fillSide = document.getElementById("lesson-scroll-fill-side");
  const pctLabel = document.getElementById("lesson-scroll-percent");
  const pctSide = document.getElementById("lesson-scroll-percent-side");
  if (!fill && !pctLabel) return;
  const doc = document.documentElement;
  const max = Math.max(doc.scrollHeight - window.innerHeight, 1);
  const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / max) * 100)));
  if (fill) fill.style.width = `${pct}%`;
  if (fillSide) fillSide.style.width = `${pct}%`;
  if (pctLabel) pctLabel.textContent = `${pct}%`;
  if (pctSide) pctSide.textContent = `${pct}%`;
}

function startTimer() {
  if (timer) return;
  timer = window.setInterval(() => {
    if (document.hidden || !currentLessonId) return;
    pendingSeconds += 1;
    updateReadingTimeLabel();
    if (pendingSeconds >= 10) flushReadingTime();
  }, 1000);
}

function renderSidebar(lesson) {
  const sidebar = document.getElementById("lesson-sidebar");
  if (!sidebar) return;
  const courseId = lesson ? lessonCourseId(lesson) : "";
  const chapters = courseId ? chaptersForCourse(courseId) : [];
  const activeChapter =
    chapters.find((chapter) => chapter.lessons.some((item) => item.id === lesson.id)) ||
    chapters[0] ||
    null;

  sidebar.innerHTML = `
    <p class="cs-guide-label">Các chương của lớp</p>
    <div class="cs-guide-books">
      ${chapters
        .map((chapter) => {
          const firstLesson = chapter.lessons[0];
          const active = activeChapter && chapter.chapterId === activeChapter.chapterId;
          return `
            <button type="button" class="cs-guide-book${active ? " is-active" : ""}" data-lesson-id="${escapeHtml(firstLesson ? firstLesson.id : "")}">
              <span class="cs-guide-bullet${active ? " is-active" : ""}"></span>
              <span>${escapeHtml(chapter.chapter)}</span>
            </button>
          `;
        })
        .join("")}
    </div>
    ${
      activeChapter
        ? `
          <p class="cs-guide-chapter-title">${escapeHtml(activeChapter.chapter)}</p>
          <div class="cs-guide-sections">
            ${activeChapter.lessons
              .map((item) => {
                const active = item.id === lesson.id;
                const read = isLessonRead(item.id);
                return `
                  <button type="button" class="cs-guide-section${active ? " is-active" : ""}" data-lesson-id="${escapeHtml(item.id)}">
                    <span class="cs-guide-check">${read ? "✓" : ""}</span>
                    <span>${escapeHtml(item.title)}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        `
        : ""
    }
  `;
}

function renderDebugSteps(lesson) {
  const steps = lesson.lineByLine || [];
  if (debugStep >= steps.length) debugStep = 0;
  const step = steps[debugStep];
  const counter = document.getElementById("lesson-step-counter");
  if (counter) {
    counter.textContent = steps.length ? `Bước ${debugStep + 1}/${steps.length}` : "Bước 0/0";
  }
  const list = document.getElementById("lesson-steps");
  if (list) {
    list.innerHTML = steps
      .map(
        (item, index) => `
          <button type="button" data-step-index="${index}" class="w-100 text-start p-3 rounded border text-xs cs-transition ${index === debugStep ? "bg-subtle-primary border-primary fw-semibold fg-emphasis-primary" : "cs-bg-gray-050 border-subtle fg-3 cs-hover-bg-gray-100"}">
            <code class="fw-bold">Dòng ${escapeHtml(item.line)}: ${escapeHtml(item.code)}</code>
            <span class="d-block fg-4 mt-1">${escapeHtml(item.state || "")}</span>
          </button>
        `,
      )
      .join("");
  }
  const explain = document.getElementById("lesson-step-explain");
  if (explain) {
    explain.innerHTML = step
      ? `<strong>Giải thích:</strong> ${escapeHtml(step.explain)}`
      : "Chưa có dữ liệu giải thích từng dòng.";
  }
  const prevBtn = document.getElementById("btn-prev-step");
  if (prevBtn) prevBtn.disabled = debugStep <= 0;
  const nextBtn = document.getElementById("btn-next-step");
  if (nextBtn) nextBtn.disabled = debugStep >= steps.length - 1;
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const lesson = getLesson();
  if (!lesson) {
    root.innerHTML = `<div class="bg-body border border-subtle rounded-7 p-6 text-sm fg-3">Chưa có bài giảng để đọc.</div>`;
    return;
  }
  const course = getCourse(lessonCourseId(lesson));
  const read = isLessonRead(lesson.id);
  const quiz = getQuizChapterForLesson(lesson);
  const steps = lesson.lineByLine || [];
  const step = steps[debugStep] || null;

  const tocItems = [
    { id: "sec-theory", label: "Lý thuyết" },
    lesson.exampleCode ? { id: "sec-example", label: "Ví dụ của giảng viên" } : null,
    steps.length ? { id: "sec-steps", label: "Giải thích từng dòng" } : null,
  ].filter(Boolean);

  root.innerHTML = `
    <div class="cs-reader">
      <aside class="cs-reader-side cs-reader-left">
        <a href="student-learning-path.html" class="cs-guide-back">Giáo trình${course ? ` ${escapeHtml(course.title)}` : ""}</a>
        <div id="lesson-sidebar"></div>
      </aside>

      <div class="cs-reader-main cs-space-y-4">
        <section class="cs-reader-card cs-reader-progress">
          <div class="d-flex align-items-center justify-content-between gap-3">
            <span class="text-xs fw-semibold fg-3">Tiến độ cuộn chương</span>
            <span id="lesson-scroll-percent" class="text-xs fw-bold fg-body">0%</span>
          </div>
          <div class="cs-progress-track mt-2"><div id="lesson-scroll-fill" class="cs-progress-fill" style="width: 0%"></div></div>
          <div class="d-flex align-items-center justify-content-between gap-3 mt-3">
            <span class="text-xs fg-3">Thời gian đọc đã ghi nhận</span>
            <span id="lesson-reading-time" class="text-xs fw-bold fg-body">${formatDuration(getReadingSeconds(lesson.id) + pendingSeconds)} phút</span>
          </div>
          <div class="cs-progress-track mt-2"><div class="cs-progress-fill cs-progress-amber" style="width: ${read ? 100 : Math.min(100, Math.round(((getReadingSeconds(lesson.id) + pendingSeconds) / 420) * 100))}%"></div></div>
          ${read ? `<p class="cs-reader-done mt-3">✓ Đã đọc xong bài này.</p>` : ""}
        </section>

        <section class="cs-reader-banner">
          <p class="cs-reader-breadcrumb">Giáo trình ${course ? escapeHtml(course.title) : ""}${lesson.chapter ? ` / ${escapeHtml(lesson.chapter)}` : ""}</p>
          <h1 class="cs-reader-title">${escapeHtml(lesson.title)}</h1>
          <p class="cs-reader-meta">${escapeHtml(lesson.topic || "Bài giảng")}${lesson.theme === "rpg" ? " · Theme RPG" : ""}${lesson.summary ? ` · ${escapeHtml(lesson.summary)}` : ""}</p>
        </section>

        <section class="cs-reader-callout">
          <p class="cs-reader-callout-label">Bài học tương tác đi kèm bài này</p>
          <a href="student-code-explain.html" class="cs-reader-callout-link">Bài giảng tương tác: xem giải thích từng dòng và hỏi đáp</a>
        </section>

        <article class="cs-reader-card" id="sec-theory">
          <h2 class="cs-reader-h2">Lý thuyết</h2>
          <p class="text-sm fg-2 cs-leading-relaxed cs-whitespace-pre-wrap">${escapeHtml(lesson.theory || "")}</p>
        </article>

        ${
          lesson.exampleCode
            ? `<section class="cs-reader-card cs-bg-gray-900 cs-fg-gray-100 border cs-border-gray-800 cs-space-y-3" id="sec-example">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <span class="text-xs fw-bold cs-fg-green-400 text-uppercase">Ví dụ của giảng viên</span>
                  <button id="btn-run-example" type="button" class="px-4 py-2 rounded bg-success cs-hover-bg-green-500 fg-white text-xs fw-semibold">Chạy trực tiếp</button>
                </div>
                <pre class="text-xs cs-bg-gray-950 p-5 rounded-7 overflow-x-auto cs-fg-blue-300 cs-leading-relaxed border cs-border-gray-800">${escapeHtml(lesson.exampleCode)}</pre>
                <div>
                  <div class="cs-fs-11 fg-4 text-uppercase fw-semibold mb-2">Kết quả Console:</div>
                  <div id="lesson-example-out" class="cs-bg-black-60 cs-fg-green-400 font-monospace text-xs p-5 rounded border cs-border-gray-800">Nhấn "Chạy trực tiếp" để xem kết quả thực thi...</div>
                </div>
              </section>`
            : ""
        }

        ${
          steps.length
            ? `<section class="cs-reader-card cs-space-y-3" id="sec-steps">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <h2 class="cs-reader-h2">Giải thích từng dòng</h2>
                  <span id="lesson-step-counter" class="text-xs fw-semibold fg-4">Bước 1/${steps.length}</span>
                </div>
                <div id="lesson-steps" class="cs-space-y-2">
                  ${steps
                    .map(
                      (item, index) => `
                        <button type="button" data-step-index="${index}" class="w-100 text-start p-3 rounded border text-xs cs-transition ${index === debugStep ? "bg-subtle-primary border-primary fw-semibold fg-emphasis-primary" : "cs-bg-gray-050 border-subtle fg-3 cs-hover-bg-gray-100"}">
                          <code class="fw-bold">Dòng ${escapeHtml(item.line)}: ${escapeHtml(item.code)}</code>
                          <span class="d-block fg-4 mt-1">${escapeHtml(item.state || "")}</span>
                        </button>
                      `,
                    )
                    .join("")}
                </div>
                <div id="lesson-step-explain" class="p-4 rounded-7 bg-subtle-warning border cs-border-amber-200 text-xs cs-fg-amber-950">${step ? `<strong>Giải thích:</strong> ${escapeHtml(step.explain)}` : ""}</div>
                <div class="d-flex justify-content-between">
                  <button id="btn-prev-step" type="button" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-semibold cs-hover-bg-gray-050 cs-disabled-opacity" ${debugStep <= 0 ? "disabled" : ""}>Bước trước</button>
                  <button id="btn-next-step" type="button" class="px-4 py-2 rounded bg-primary fg-white text-xs fw-semibold cs-disabled-opacity" ${debugStep >= steps.length - 1 ? "disabled" : ""}>Bước tiếp theo</button>
                </div>
              </section>`
            : ""
        }
      </div>

      <aside class="cs-reader-side cs-reader-right cs-space-y-4">
        <div class="cs-reader-card cs-space-y-3">
          <p class="cs-reader-side-label">Tiến độ của bạn</p>
          <p class="text-xs fg-3">Thời gian đọc và trạng thái đã đọc được lưu trên trình duyệt này theo từng bài giảng.</p>
          <button id="btn-mark-read" type="button" class="cs-reader-read-btn ${read ? "is-read" : ""}">${read ? "✓ Đã đọc xong bài này" : "Đánh dấu đã đọc"}</button>
          <div>
            <div class="d-flex align-items-center justify-content-between gap-2">
              <span class="text-xs fg-3">Thời gian đọc</span>
              <span id="lesson-reading-time-side" class="text-xs fw-semibold fg-body">${formatDuration(getReadingSeconds(lesson.id) + pendingSeconds)} phút</span>
            </div>
          </div>
          <div>
            <div class="d-flex align-items-center justify-content-between gap-2">
              <span class="text-xs fg-3">Đã cuộn</span>
              <span id="lesson-scroll-percent-side" class="text-xs fw-semibold fg-body">0%</span>
            </div>
            <div class="cs-progress-track mt-1"><div id="lesson-scroll-fill-side" class="cs-progress-fill" style="width: 0%"></div></div>
          </div>
          ${
            quizState.status === "loading"
              ? renderLoadingState({ message: "Đang tải trắc nghiệm...", compact: true })
              : quizState.status === "error"
                ? renderErrorState({ title: "Không tải được trắc nghiệm", message: quizState.errorMessage, compact: true })
                : quiz
                  ? `<button type="button" id="btn-open-quiz" data-course="${escapeHtml(quiz.courseId)}" data-chapter="${escapeHtml(quiz.chapterId)}" class="cs-outline-btn w-100 justify-content-center">Trắc nghiệm chương (${quiz.count} câu)</button>`
                  : ""
          }
        </div>
        <div class="cs-reader-card">
          <p class="cs-reader-side-label">Trong bài này</p>
          <div class="cs-reader-toc">
            ${tocItems.map((item) => `<a href="#${item.id}">${escapeHtml(item.label)}</a>`).join("")}
          </div>
        </div>
      </aside>
    </div>
  `;
  renderSidebar(lesson);
  updateScrollProgress();
}

function selectLesson(id) {
  if (!id || id === currentLessonId) return;
  flushReadingTime();
  currentLessonId = id;
  debugStep = 0;
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  render();
  updateReadingTimeLabel();
  safeCreateIcons();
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
    const lessonBtn = event.target.closest("[data-lesson-id]");
    if (lessonBtn) {
      selectLesson(lessonBtn.dataset.lessonId);
      return;
    }
    const stepBtn = event.target.closest("[data-step-index]");
    if (stepBtn) {
      debugStep = Number(stepBtn.dataset.stepIndex) || 0;
      const lesson = getLesson();
      if (lesson) renderDebugSteps(lesson);
      return;
    }
    if (event.target.closest("#btn-prev-step")) {
      debugStep = Math.max(0, debugStep - 1);
      const lesson = getLesson();
      if (lesson) renderDebugSteps(lesson);
      return;
    }
    if (event.target.closest("#btn-next-step")) {
      const lesson = getLesson();
      if (!lesson) return;
      debugStep = Math.min((lesson.lineByLine?.length || 1) - 1, debugStep + 1);
      renderDebugSteps(lesson);
      return;
    }
    if (event.target.closest("#btn-run-example")) {
      const lesson = getLesson();
      const out = document.getElementById("lesson-example-out");
      if (lesson && out) {
        out.innerHTML = `<span class="fg-4">$ ./program</span><br/>${escapeHtml(lesson.exampleOutput || "")}<br/><span class="cs-fg-green-500 cs-fs-11">[Thực thi thành công]</span>`;
      }
      showToast("Đã chạy mã nguồn ví dụ của giảng viên!");
      return;
    }
    if (event.target.closest("#btn-mark-read")) {
      const lesson = getLesson();
      if (!lesson) return;
      if (isLessonRead(lesson.id)) {
        unmarkLessonRead(lesson.id);
        showToast("Đã bỏ đánh dấu đã đọc.");
      } else {
        markLessonRead(lesson.id);
        addXp(10);
        touchStreak();
        showToast("✓ Đã đánh dấu đọc xong bài giảng! +10 XP");
      }
      flushReadingTime();
      render();
      safeCreateIcons();
      return;
    }
    const quizBtn = event.target.closest("#btn-open-quiz");
    if (quizBtn) {
      flushReadingTime();
      saveSession({
        quizCourseId: quizBtn.dataset.course,
        quizChapterId: quizBtn.dataset.chapter,
      });
      window.location.href = "student-quiz.html";
    }
  });
  bindRoleAndLogoutEvents("student");
  window.addEventListener("pagehide", flushReadingTime);
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
}

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-lesson.html");
  initLayout();
  const params = new URLSearchParams(window.location.search);
  const session = loadSession();
  let lessons = [];
  try {
    // Bài giảng tải từ API (P4.9); cache lessons được sắp theo order.
    lessons = (await ensureCoursesData()).lessons;
  } catch {
    lessons = [];
  }
  const wanted =
    params.get("lessonId") || session.selectedLessonId || lessons[0]?.id || "";
  currentLessonId = lessons.some((lesson) => lesson.id === wanted)
    ? wanted
    : lessons[0]?.id || "";
  saveSession({ selectedLessonId: currentLessonId, activeDebugStep: 0 });
  render();
  bindEvents();
  startTimer();
  safeCreateIcons();
  await loadQuizChapters();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
