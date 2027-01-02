import { lessonCourseName } from "../lib/lessons.js";
import { initLessonSections } from "./lesson-sections.js";
import { ensureCoursesData, getLessons, resolveActiveStudentFromApi } from "../lib/course-store.js";
import { showToast } from "../components/toast.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { loadSession, saveSession as persistSession } from "../lib/session.js";
import {
  isLessonRead,
  markLessonRead,
  unmarkLessonRead,
  addXp,
  touchStreak,
} from "../lib/learning-progress.js";

let renderLessonSections;
let activeStudent = {};

let state = {
  selectedLessonId: "",
  activeDebugStep: 0,
};

function saveSession(patch = {}) {
  persistSession({ ...state, ...patch });
}

function restoreSession() {
  const saved = loadSession();
  if (saved.selectedLessonId) state.selectedLessonId = saved.selectedLessonId;
  if (typeof saved.activeDebugStep === "number") {
    state.activeDebugStep = saved.activeDebugStep;
  }
}

function getVisibleLessons() {
  const lessons = getLessons();
  return localStorage.getItem(ACTIVE_ROLE_KEY) === "guest"
    ? lessons.filter((lesson) => lesson.isPublic)
    : lessons;
}

function getCurrentLesson() {
  const lessons = getVisibleLessons();
  return lessons.find((lesson) => lesson.id === state.selectedLessonId) || lessons[0] || null;
}

function renderSidebar(currentLesson) {
  const sidebar = document.getElementById("lesson-sidebar");
  const byCourse = Map.groupBy(getVisibleLessons(), (lesson) => lessonCourseName(lesson.course));
  sidebar.innerHTML = Array.from(byCourse, ([course, lessons]) => `
    <section class="cs-space-y-2">
      <h3 class="text-sm fw-bold fg-1">${escapeHtml(course)}</h3>
      ${Array.from(Map.groupBy(lessons, (lesson) => lesson.chapter || ""), ([chapter, chapterLessons]) => `
        <div class="cs-space-y-2">
          ${chapter ? `<p class="text-xs fw-semibold fg-3">${escapeHtml(chapter)}</p>` : ""}
          ${chapterLessons.map((lesson) => {
            const active = lesson.id === currentLesson?.id;
            return `<button type="button" data-lesson-id="${escapeHtml(lesson.id)}" aria-current="${active ? "true" : "false"}"
              class="w-100 rounded-7 border p-5 text-start cs-transition ${active ? "border-primary bg-primary fg-white" : "border-subtle bg-body fg-1 cs-hover-border-blue-300"}">
              <span class="d-block text-sm fw-bold">${isLessonRead(lesson.id) ? "✓ " : ""}${escapeHtml(lesson.title)}</span>
              ${lesson.topic ? `<span class="mt-2 d-block text-xs opacity-100">${escapeHtml(lesson.topic)}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
      `).join("")}
    </section>
  `).join("");
}

function renderDebugSteps(lesson) {
  const steps = lesson.lineByLine || [];
  if (state.activeDebugStep >= steps.length) state.activeDebugStep = 0;
  const step = steps[state.activeDebugStep];

  const counter = document.getElementById("debug-step-counter");
  if (counter) {
    counter.textContent = steps.length
      ? `Bước ${state.activeDebugStep + 1}/${steps.length}`
      : "Bước 0/0";
  }

  const list = document.getElementById("debug-steps-list");
  if (list) {
    list.innerHTML = steps
      .map(
        (item, idx) => `
          <div data-step-index="${idx}" class="cs-cursor-pointer p-4 rounded border text-xs cs-transition ${idx === state.activeDebugStep ? "bg-subtle-primary border-primary fw-semibold fg-emphasis-primary" : "cs-bg-gray-050 border-subtle fg-3 cs-hover-bg-gray-100"}">
            <div class="d-flex align-items-center justify-content-between">
              <code class="fg-emphasis-primary fw-bold">Dòng ${item.line}: ${escapeHtml(item.code)}</code>
              <span class="cs-fs-10 px-3 py-1 rounded bg-body border border-subtle font-monospace">${escapeHtml(item.state)}</span>
            </div>
          </div>
        `,
      )
      .join("");
  }

  const explainEl = document.getElementById("debug-step-explain");
  if (explainEl) {
    explainEl.innerHTML = step
      ? `<strong>Giải thích chi tiết:</strong> ${escapeHtml(step.explain)}`
      : "Chưa có dữ liệu giải thích từng dòng.";
  }
}

let localQuestions = [];

function getQuestions() {
  return localQuestions;
}

function renderQuestions() {
  const list = document.getElementById("questions-list");
  if (!list) return;
  list.innerHTML = (getQuestions() || [])
    .map(
      (q) => `
        <div class="p-4 rounded cs-bg-gray-050 text-xs cs-space-y-1">
          <div class="fw-bold fg-1">${escapeHtml(q.author)}: <span class="fw-normal">${escapeHtml(q.text)}</span></div>
          ${q.reply ? `<div class="fg-emphasis-primary ps-3 cs-border-s-2 border-primary"><strong>GV trả lời:</strong> ${escapeHtml(q.reply)}</div>` : `<div class="fg-4 fst-italic">Đang chờ giảng viên phản hồi...</div>`}
        </div>
      `,
    )
    .join("");
}

function hydrateLesson() {
  const lesson = getCurrentLesson();
  renderSidebar(lesson);
  document.getElementById("lesson-reader").hidden = !lesson;
  document.getElementById("no-lessons").hidden = !!lesson;
  renderQuestions();
  if (!lesson) return;

  const isRPG = lesson.theme === "rpg";
  const banner = document.getElementById("lesson-banner");
  if (banner) {
    banner.className = `rounded-9 p-9 border ${isRPG ? "cs-bg-gradient-rpg fg-white cs-border-purple-700" : "bg-body fg-body border-subtle"}`;
  }

  const badge = document.getElementById("lesson-theme-badge");
  if (badge) {
    badge.className = `text-xs fw-bold px-4 py-2 rounded-pill ${isRPG ? "cs-bg-amber-400 cs-fg-gray-950" : "bg-subtle-primary fg-emphasis-primary"}`;
    badge.textContent = isRPG
      ? "⚔️ CHẾ ĐỘ PHIÊU LƯU RPG QUEST"
      : "📘 BÀI GIẢNG TƯƠNG TÁC";
  }

  const topicLabel = document.getElementById("lesson-topic-label");
  if (topicLabel) topicLabel.textContent = [lesson.course && lessonCourseName(lesson.course), lesson.chapter, lesson.topic].filter(Boolean).join(" · ");

  const titleEl = document.getElementById("lesson-title");
  if (titleEl) titleEl.textContent = lesson.title;

  const read = isLessonRead(lesson.id);
  const readStatus = document.getElementById("lesson-read-status");
  if (readStatus) {
    readStatus.textContent = read ? "✓ Đã đọc" : "Chưa đọc";
    readStatus.className = `cs-pill ${read ? "is-ok" : "is-warn"}`;
  }
  const markReadBtn = document.getElementById("btn-mark-read");
  if (markReadBtn) {
    markReadBtn.textContent = read ? "↺ Bỏ đánh dấu đã đọc" : "✓ Đánh dấu đã đọc";
  }

  const theoryEl = document.getElementById("lesson-theory");
  if (theoryEl) {
    theoryEl.textContent = lesson.theory;
  }

  const codeEl = document.getElementById("lesson-example-code");
  if (codeEl) codeEl.textContent = lesson.exampleCode || "";

  const outEl = document.getElementById("lesson-example-out");
  if (outEl) {
    outEl.textContent = 'Nhấn "Chạy trực tiếp" để xem kết quả thực thi...';
  }

  document.getElementById("lesson-example-panel").hidden = !lesson.exampleCode;
  document.getElementById("btn-run-example").hidden = !lesson.exampleOutput;
  document.getElementById("debug-panel").hidden = !lesson.lineByLine?.length;
  document.getElementById("lesson-quiz").hidden = !lesson.quiz;
  renderDebugSteps(lesson);
  renderLessonSections(lesson);

  const quizQ = document.getElementById("quiz-question");
  if (quizQ && lesson.quiz) quizQ.textContent = lesson.quiz.question;

  const quizOpts = document.getElementById("quiz-options");
  if (quizOpts && lesson.quiz) {
    quizOpts.innerHTML = (lesson.quiz.options || [])
      .map(
        (opt, i) => `
          <button type="button" data-quiz-index="${i}"
            class="w-100 text-start px-5 py-3 rounded border border-subtle cs-hover-border-purple-500 cs-hover-bg-purple-050 text-xs fw-medium cs-transition">
            ${String.fromCharCode(65 + i)}. ${escapeHtml(opt)}
          </button>
        `,
      )
      .join("");
  }
}

function bindEvents() {
  bindRoleAndLogoutEvents();

  const sidebar = document.getElementById("lesson-sidebar");
  if (sidebar) {
    sidebar.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lesson-id]");
      if (!btn) return;
      state.selectedLessonId = btn.dataset.lessonId;
      state.activeDebugStep = 0;
      saveSession();
      hydrateLesson();
    });
  }

  const markReadBtn = document.getElementById("btn-mark-read");
  if (markReadBtn) {
    markReadBtn.addEventListener("click", () => {
      const lesson = getCurrentLesson();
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
      hydrateLesson();
      safeCreateIcons();
    });
  }

  const runBtn = document.getElementById("btn-run-example");
  if (runBtn) {
    runBtn.addEventListener("click", () => {
      const lesson = getCurrentLesson();
      const outEl = document.getElementById("lesson-example-out");
      if (outEl && lesson) {
        outEl.innerHTML = `<span class="fg-4">$ ./program</span><br/>${escapeHtml(lesson.exampleOutput)}<br/><span class="cs-fg-green-500 cs-fs-11">[Thực thi thành công trong 0.014s]</span>`;
      }
      showToast("Đã chạy mã nguồn ví dụ của giảng viên!");
    });
  }

  const stepsList = document.getElementById("debug-steps-list");
  if (stepsList) {
    stepsList.addEventListener("click", (e) => {
      const item = e.target.closest("[data-step-index]");
      if (!item) return;
      state.activeDebugStep = Number(item.dataset.stepIndex) || 0;
      saveSession();
      const lesson = getCurrentLesson();
      if (lesson) renderDebugSteps(lesson);
    });
  }

  const prevBtn = document.getElementById("btn-prev-step");
  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      const lesson = getCurrentLesson();
      if (!lesson) return;
      state.activeDebugStep = Math.max(0, state.activeDebugStep - 1);
      saveSession();
      renderDebugSteps(lesson);
    });
  }

  const nextBtn = document.getElementById("btn-next-step");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const lesson = getCurrentLesson();
      if (!lesson) return;
      const maxIdx = Math.max(0, (lesson.lineByLine?.length || 1) - 1);
      state.activeDebugStep = Math.min(maxIdx, state.activeDebugStep + 1);
      saveSession();
      renderDebugSteps(lesson);
    });
  }

  const quizOpts = document.getElementById("quiz-options");
  if (quizOpts) {
    quizOpts.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-quiz-index]");
      const lesson = getCurrentLesson();
      if (!btn || !lesson?.quiz) return;
      const selected = Number(btn.dataset.quizIndex);
      if (selected === lesson.quiz.answerIndex) {
        showToast("🎉 Chính xác! Bạn nhận được +20 XP.");
      } else {
        showToast(
          "❌ Chưa đúng rồi, hãy thử lại hoặc xem phần giải thích từng dòng nhé!",
        );
      }
    });
  }

  const qForm = document.getElementById("question-form");
  if (qForm) {
    qForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("new-question-input");
      const text = input?.value.trim();
      if (!text) return;
      const user = activeStudent;
      localQuestions = [
        ...getQuestions(),
        {
          id: "q-" + Date.now(),
          author: user.name || "Sinh viên",
          lesson: getCurrentLesson()?.title || "Bài giảng hiện tại",
          text,
          reply: "",
        },
      ];
      input.value = "";
      showToast("Đã gửi câu hỏi tới giảng viên!");
      renderQuestions();
    });
  }
}

async function boot() {
  const role = requireRole(["student", "guest"]);
  if (!role) return;
  renderNavbar(role, "student-code-explain.html");
  initLayout();
  renderLessonSections = initLessonSections();
  restoreSession();
  try {
    // Bài giảng tải từ API (P4.9); cache lessons theo order của từng bài.
    await ensureCoursesData();
    const lessons = getLessons();
    if (!state.selectedLessonId && lessons[0]?.id) {
      state.selectedLessonId = lessons[0].id;
    }
    try {
      activeStudent = await resolveActiveStudentFromApi();
    } catch {
      activeStudent = {};
    }
  } catch {
    // API lỗi: trang hiển thị trạng thái rỗng ("Chưa có bài giảng"),
    // không quay về dữ liệu localStorage cũ.
  }
  hydrateLesson();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
