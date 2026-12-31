import { db } from "../lib/db.js";
import { renderNavbar } from "../components/navbar.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { loadSession, saveSession } from "../lib/session.js";
import { lessonCourseId, lessonsForCourse, getCourse } from "../lib/course-store.js";
import { getQuizChapters } from "../lib/quiz-bank.js";
import {
  isLessonRead,
  markLessonRead,
  unmarkLessonRead,
  addReadingSeconds,
  getReadingSeconds,
  addXp,
  touchStreak,
} from "../lib/learning-progress.js";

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
  const lessons = db.lessons || [];
  return lessons.find((lesson) => lesson.id === currentLessonId) || lessons[0] || null;
}

function getQuizChapterForLesson(lesson) {
  if (!lesson) return null;
  const courseId = lessonCourseId(lesson);
  const chapterId = lesson.chapterId || "chuong-1";
  return (
    getQuizChapters().find(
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
  const label = document.getElementById("lesson-reading-time");
  if (!label || !currentLessonId) return;
  label.textContent = formatDuration(getReadingSeconds(currentLessonId) + pendingSeconds);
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
  const lessons = courseId ? lessonsForCourse(courseId) : db.lessons;
  sidebar.innerHTML = (lessons.length ? lessons : db.lessons)
    .map((item) => {
      const active = lesson && item.id === lesson.id;
      const read = isLessonRead(item.id);
      return `
        <button type="button" data-lesson-id="${escapeHtml(item.id)}"
          class="w-100 rounded-7 border p-4 text-start cs-transition ${active ? "border-primary bg-subtle-primary" : "border-subtle bg-body cs-hover-border-blue-300"}">
          <span class="d-block text-sm fw-bold ${active ? "fg-emphasis-primary" : "fg-body"}">${read ? "✓ " : ""}${escapeHtml(item.title)}</span>
          <span class="mt-1 d-block text-xs fg-4">${escapeHtml(item.topic || "Bài giảng")}</span>
        </button>
      `;
    })
    .join("");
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

  root.innerHTML = `
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
      <div>
        <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Bài giảng${course ? ` · ${escapeHtml(course.title)}` : ""}</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Đọc bài giảng</h1>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <a href="student-learning-path.html" class="cs-subnav-pill">← Về lộ trình</a>
        <a href="student-today.html" class="cs-subnav-pill">Hôm nay</a>
      </div>
    </div>

    <div class="cs-grid-2-1">
      <div class="cs-space-y-5">
        <section class="bg-body border border-subtle rounded-9 p-7 cs-space-y-4">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
            <div>
              <span class="cs-pill is-brand">${escapeHtml(lesson.topic || "Bài giảng")}</span>
              ${lesson.chapter ? `<span class="cs-pill">${escapeHtml(lesson.chapter)}</span>` : ""}
            </div>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span id="lesson-read-status" class="cs-pill ${read ? "is-ok" : "is-warn"}">${read ? "✓ Đã đọc" : "Chưa đọc"}</span>
              <button id="btn-mark-read" type="button" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-semibold cs-hover-bg-gray-050">${read ? "↺ Bỏ đánh dấu" : "✓ Đánh dấu đã đọc"}</button>
            </div>
          </div>
          <h2 class="text-xl cs-fw-800 fg-body">${escapeHtml(lesson.title)}</h2>
          <p class="text-sm fg-3 cs-leading-relaxed">${escapeHtml(lesson.summary || "")}</p>
          <div class="cs-bg-gray-050 border border-subtle rounded-7 p-5 cs-space-y-2">
            <h3 class="fw-bold fg-body">Lý thuyết</h3>
            <p class="text-sm fg-2 cs-leading-relaxed cs-whitespace-pre-wrap">${escapeHtml(lesson.theory || "")}</p>
          </div>
        </section>

        ${
          lesson.exampleCode
            ? `<section class="cs-bg-gray-900 cs-fg-gray-100 rounded-9 p-7 border cs-border-gray-800 cs-space-y-3">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <span class="text-xs fw-bold cs-fg-green-400 text-uppercase">Ví dụ của giảng viên</span>
                  <button id="btn-run-example" type="button" class="px-4 py-2 rounded bg-success cs-hover-bg-green-500 fg-white text-xs fw-semibold">▶ Chạy trực tiếp</button>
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
            ? `<section class="bg-body border border-subtle rounded-9 p-7 cs-space-y-3">
                <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <h3 class="fw-bold fg-body">Giải thích từng dòng</h3>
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
                  <button id="btn-prev-step" type="button" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-semibold cs-hover-bg-gray-050 cs-disabled-opacity" ${debugStep <= 0 ? "disabled" : ""}>← Bước trước</button>
                  <button id="btn-next-step" type="button" class="px-4 py-2 rounded bg-primary fg-white text-xs fw-semibold cs-disabled-opacity" ${debugStep >= steps.length - 1 ? "disabled" : ""}>Bước tiếp theo →</button>
                </div>
              </section>`
            : ""
        }
      </div>

      <aside class="cs-space-y-4">
        <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-3">
          <h3 class="text-sm fw-bold fg-body">Thời gian đọc</h3>
          <div id="lesson-reading-time" class="text-2xl fw-bold fg-primary font-monospace">${formatDuration(getReadingSeconds(lesson.id) + pendingSeconds)}</div>
          <p class="text-xs fg-4">Thời gian đọc bài này được tính tự động khi bạn mở trang.</p>
        </div>
        <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-2">
          <h3 class="text-sm fw-bold fg-body">Mục khác</h3>
          ${
            quiz
              ? `<button type="button" id="btn-open-quiz" data-course="${escapeHtml(quiz.courseId)}" data-chapter="${escapeHtml(quiz.chapterId)}" class="px-4 py-2 rounded bg-primary fg-white text-xs fw-semibold cs-hover-bg-blue-700">📝 Làm trắc nghiệm chương (${quiz.count} câu)</button>`
              : ""
          }
          <a href="student-code-explain.html" class="d-block text-xs fg-primary cs-hover-underline pt-1">Mở bài giảng tương tác &amp; hỏi đáp →</a>
          <a href="student-learning-path.html" class="d-block text-xs fg-primary cs-hover-underline">← Về trang Bài giảng</a>
        </div>
        <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-3">
          <h3 class="text-sm fw-bold fg-body">Danh sách bài giảng</h3>
          <div id="lesson-sidebar" class="cs-space-y-2"></div>
        </div>
      </aside>
    </div>
  `;
  renderSidebar(lesson);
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

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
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
}

function boot() {
  renderNavbar("student", "student-lesson.html");
  const params = new URLSearchParams(window.location.search);
  const session = loadSession();
  const lessons = db.lessons || [];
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
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
