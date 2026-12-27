import { lessonCourseName } from "../lib/lessons.js";
import { initLessonSections } from "./lesson-sections.js";
import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, bindRoleAndLogoutEvents } from "../lib/auth.js";
import { loadSession, saveSession as persistSession } from "../lib/session.js";

let renderLessonSections;

let state = {
  selectedLessonId: db.lessons[0]?.id || "les-1",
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
  return localStorage.getItem(ACTIVE_ROLE_KEY) === "guest"
    ? db.lessons.filter((lesson) => lesson.isPublic)
    : db.lessons;
}

function getCurrentLesson() {
  const lessons = getVisibleLessons();
  return lessons.find((lesson) => lesson.id === state.selectedLessonId) || lessons[0] || null;
}

function renderSidebar(currentLesson) {
  const sidebar = document.getElementById("lesson-sidebar");
  const byCourse = Map.groupBy(getVisibleLessons(), (lesson) => lessonCourseName(lesson.course));
  sidebar.innerHTML = Array.from(byCourse, ([course, lessons]) => `
    <section class="space-y-2">
      <h3 class="text-sm font-bold text-slate-800">${escapeHtml(course)}</h3>
      ${Array.from(Map.groupBy(lessons, (lesson) => lesson.chapter || ""), ([chapter, chapterLessons]) => `
        <div class="space-y-2">
          ${chapter ? `<p class="text-xs font-semibold text-slate-600">${escapeHtml(chapter)}</p>` : ""}
          ${chapterLessons.map((lesson) => {
            const active = lesson.id === currentLesson?.id;
            return `<button type="button" data-lesson-id="${escapeHtml(lesson.id)}" aria-current="${active ? "true" : "false"}"
              class="w-full rounded-xl border p-3 text-left transition ${active ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-800 hover:border-blue-300"}">
              <span class="block text-sm font-bold">${escapeHtml(lesson.title)}</span>
              ${lesson.topic ? `<span class="mt-1 block text-xs opacity-90">${escapeHtml(lesson.topic)}</span>` : ""}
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
          <div data-step-index="${idx}" class="cursor-pointer p-2.5 rounded-lg border text-xs transition ${idx === state.activeDebugStep ? "bg-blue-50 border-blue-500 font-semibold text-blue-950" : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"}">
            <div class="flex items-center justify-between">
              <code class="text-blue-700 font-bold">Dòng ${item.line}: ${escapeHtml(item.code)}</code>
              <span class="text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 font-mono">${escapeHtml(item.state)}</span>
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

function renderQuestions() {
  const list = document.getElementById("questions-list");
  if (!list) return;
  list.innerHTML = (db.questions || [])
    .map(
      (q) => `
        <div class="p-2.5 rounded-lg bg-slate-50 text-xs space-y-1">
          <div class="font-bold text-slate-800">${escapeHtml(q.author)}: <span class="font-normal">${escapeHtml(q.text)}</span></div>
          ${q.reply ? `<div class="text-blue-700 pl-2 border-l-2 border-blue-500"><strong>GV trả lời:</strong> ${escapeHtml(q.reply)}</div>` : `<div class="text-slate-400 italic">Đang chờ giảng viên phản hồi...</div>`}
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
    banner.className = `rounded-2xl p-6 border ${isRPG ? "bg-gradient-to-r from-indigo-950 via-purple-900 to-slate-900 text-white border-purple-700" : "bg-white text-slate-900 border-slate-200"}`;
  }

  const badge = document.getElementById("lesson-theme-badge");
  if (badge) {
    badge.className = `text-xs font-bold px-2.5 py-1 rounded-full ${isRPG ? "bg-amber-400 text-slate-950" : "bg-blue-100 text-blue-700"}`;
    badge.textContent = isRPG
      ? "⚔️ CHẾ ĐỘ PHIÊU LƯU RPG QUEST"
      : "📘 BÀI GIẢNG TƯƠNG TÁC";
  }

  const topicLabel = document.getElementById("lesson-topic-label");
  if (topicLabel) topicLabel.textContent = [lesson.course && lessonCourseName(lesson.course), lesson.chapter, lesson.topic].filter(Boolean).join(" · ");

  const titleEl = document.getElementById("lesson-title");
  if (titleEl) titleEl.textContent = lesson.title;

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
            class="w-full text-left px-3.5 py-2 rounded-lg border border-slate-200 hover:border-purple-500 hover:bg-purple-50 text-xs font-medium transition">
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

  const runBtn = document.getElementById("btn-run-example");
  if (runBtn) {
    runBtn.addEventListener("click", () => {
      const lesson = getCurrentLesson();
      const outEl = document.getElementById("lesson-example-out");
      if (outEl && lesson) {
        outEl.innerHTML = `<span class="text-slate-400">$ ./program</span><br/>${escapeHtml(lesson.exampleOutput)}<br/><span class="text-emerald-500 text-[11px]">[Thực thi thành công trong 0.014s]</span>`;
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
      const user =
        db.users.find((u) => u.role === "student") || db.users[0] || {};
      db.questions.push({
        id: "q-" + Date.now(),
        author: user.name || "Sinh viên",
        lesson: getCurrentLesson()?.title || "Bài giảng hiện tại",
        text,
        reply: "",
      });
      input.value = "";
      saveDB();
      showToast("Đã gửi câu hỏi tới giảng viên!");
      renderQuestions();
    });
  }
}

function boot() {
  renderLessonSections = initLessonSections();
  restoreSession();
  hydrateLesson();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
