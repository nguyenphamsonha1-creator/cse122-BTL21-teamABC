import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import {
  ensureCoursesData,
  getSelectedCourse,
  resolveActiveStudentFromApi,
} from "../lib/course-store.js";
import {
  renderLoadingState,
  renderEmptyState,
  renderErrorState,
  formatApiError,
} from "../components/async-state.js";
import { fetchQuizQuestions } from "../lib/data/quiz.js";
import { fetchLeaderboard } from "../lib/data/leaderboard.js";
import {
  buildGameQuestions,
  xpForRound,
  getRankedLeaderboard,
  XP_PER_CORRECT,
} from "../lib/practice-game.js";
import {
  recordGameRound,
  getXp,
  getGamePlays,
  touchStreak,
} from "../lib/learning-progress.js";

const state = {
  quizStatus: "loading",
  quizError: "",
  leaderboardStatus: "loading",
  leaderboardError: "",
  leaderboard: [],
  allQuestions: [],
  started: false,
  questions: [],
  index: 0,
  correct: 0,
  chosen: null,
  answered: false,
  finished: false,
  xpEarned: 0,
};

let activeStudent = {};

function currentStudent() {
  return activeStudent;
}

async function loadActiveStudent() {
  try {
    activeStudent = await resolveActiveStudentFromApi();
  } catch {
    activeStudent = {};
  }
}

function leaderboardHtml() {
  if (state.leaderboardStatus === "loading") {
    return renderLoadingState({ message: "Đang tải bảng xếp hạng...", compact: true });
  }
  if (state.leaderboardStatus === "error") {
    return renderErrorState({
      title: "Không thể tải bảng xếp hạng",
      message: state.leaderboardError,
      retryAttr: "data-leaderboard-retry",
      compact: true,
    });
  }
  const student = currentStudent();
  const rows = getRankedLeaderboard(state.leaderboard, {
    name: student.name,
    xp: (Number(student.xp) || 0) + getXp(),
  });
  if (!rows.length) {
    return renderEmptyState({
      title: "Chưa có dữ liệu xếp hạng",
      message: "Bảng xếp hạng hiện đang trống.",
      compact: true,
    });
  }
  return rows
    .map(
      (row) => `
        <div class="d-flex align-items-center justify-content-between gap-2 p-3 rounded border ${row.isCurrent ? "bg-subtle-primary cs-border-blue-200" : "border-subtle"}">
          <div class="d-flex align-items-center gap-2">
            <span class="fw-bold text-sm ${row.rank <= 3 ? "fg-primary" : "fg-4"}">#${row.rank}</span>
            <span class="text-sm ${row.isCurrent ? "fw-bold fg-emphasis-primary" : "fg-body"}">${escapeHtml(row.name)}${row.isCurrent ? " (Bạn)" : ""}</span>
          </div>
          <span class="text-xs fg-4 fw-semibold">${row.xp} XP</span>
        </div>
      `,
    )
    .join("");
}

function renderIntro() {
  const course = getSelectedCourse();
  const plays = getGamePlays().length;
  let statusHtml = "";
  if (state.quizStatus === "loading") {
    statusHtml = renderLoadingState({ message: "Đang tải câu hỏi trò chơi...", compact: true });
  } else if (state.quizStatus === "error") {
    statusHtml = renderErrorState({
      title: "Không thể tải câu hỏi",
      message: state.quizError,
      compact: true,
    });
  } else if (!state.allQuestions.length) {
    statusHtml = renderEmptyState({
      title: "Chưa có câu hỏi để chơi",
      message: "Ngân hàng câu hỏi hiện đang trống.",
      compact: true,
    });
  }
  const canStart = state.quizStatus === "ready" && state.allQuestions.length > 0;
  return `
    <section class="bg-subtle-primary border cs-border-blue-200 rounded-9 p-7 cs-space-y-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-4">
        <div class="cs-max-w-2xl">
          <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Trò chơi ôn luyện${course ? ` · ${escapeHtml(course.title)}` : ""}</p>
          <h1 class="text-2xl cs-fw-800 fg-body mt-2">Đấu trí nhanh cùng CodeSkill</h1>
          <p class="text-sm fg-3 mt-2">Mỗi vòng gồm 5 câu hỏi ngẫu nhiên. Trả lời đúng mỗi câu nhận +${XP_PER_CORRECT} XP. Bạn đã chơi ${plays} vòng.</p>
        </div>
        <div class="d-flex flex-wrap gap-3">
          <button type="button" id="btn-start-game" class="px-6 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold cs-disabled-opacity" ${canStart ? "" : "disabled"}>Bắt đầu</button>
          <a href="student-learning-path.html" class="px-6 py-3 rounded border cs-border-gray-300 bg-body text-sm fw-medium cs-hover-bg-gray-050">Ôn lý thuyết trước</a>
        </div>
      </div>
      ${statusHtml}
    </section>
  `;
}

function renderQuestion() {
  const question = state.questions[state.index];
  const total = state.questions.length;
  const progress = Math.round(((state.index + 1) / total) * 100);
  return `
    <section class="bg-body border border-subtle rounded-9 p-7 cs-space-y-4">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Câu ${state.index + 1}/${total}</p>
          <h1 class="text-xl cs-fw-800 fg-body mt-1">${escapeHtml(question.question)}</h1>
        </div>
        <span class="cs-pill is-brand">⚡ ${state.correct * XP_PER_CORRECT} XP</span>
      </div>
      <div class="cs-progress-track"><div class="cs-progress-fill" style="width: ${progress}%"></div></div>
      <div class="cs-space-y-2">
        ${question.options
          .map((option, index) => {
            let cls = "";
            if (state.answered) {
              if (index === question.correctAnswer) cls = " is-correct";
              else if (index === state.chosen) cls = " is-wrong";
            } else if (index === state.chosen) {
              cls = " is-selected";
            }
            return `
              <button type="button" data-game-option="${index}" class="cs-option${cls}" ${state.answered ? "disabled" : ""}>
                <strong>${String.fromCharCode(65 + index)}.</strong> ${escapeHtml(option)}
              </button>
            `;
          })
          .join("")}
      </div>
      ${
        state.answered
          ? `<div class="p-4 rounded-7 border border-subtle cs-bg-gray-050 text-sm cs-space-y-2">
              <div class="fw-semibold ${state.chosen === question.correctAnswer ? "fg-success" : "fg-danger"}">${state.chosen === question.correctAnswer ? `✓ Chính xác! +${XP_PER_CORRECT} XP` : "✗ Chưa đúng rồi!"}</div>
              <p class="text-xs fg-3">${escapeHtml(question.explanation || "")}</p>
              <button type="button" id="btn-next-game" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-xs fw-semibold">${state.index === total - 1 ? "Xem kết quả" : "Câu tiếp theo"}</button>
            </div>`
          : ""
      }
    </section>
  `;
}

function renderFinished() {
  const total = state.questions.length;
  const percent = total ? Math.round((state.correct / total) * 100) : 0;
  return `
    <section class="bg-body border border-subtle rounded-9 p-7 cs-space-y-4">
      <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Kết thúc vòng chơi</p>
      <h1 class="text-2xl cs-fw-800 fg-body">${percent >= 80 ? "🏆 Xuất sắc!" : percent >= 50 ? "👏 Khá tốt!" : "💪 Cố lên nhé!"}</h1>
      <div class="cs-grid-3">
        <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050"><div class="text-xl fw-bold fg-success">${state.correct}/${total}</div><div class="text-xs fg-4 mt-1">Câu đúng</div></div>
        <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050"><div class="text-xl fw-bold fg-primary">+${state.xpEarned} XP</div><div class="text-xs fg-4 mt-1">XP nhận được</div></div>
        <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050"><div class="text-xl fw-bold fg-body">${percent}%</div><div class="text-xs fg-4 mt-1">Tỉ lệ đúng</div></div>
      </div>
      <div class="d-flex flex-wrap gap-3">
        <button type="button" id="btn-start-game" class="px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold">▶ Chơi vòng mới</button>
        <a href="student-today.html" class="px-5 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">Hôm nay</a>
      </div>
    </section>
  `;
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const main = state.finished
    ? renderFinished()
    : state.started
      ? renderQuestion()
      : "";
  root.innerHTML = `
    ${state.started ? "" : renderIntro()}
    ${main}
    <section class="cs-grid-2-1">
      <div></div>
      <aside class="bg-body border border-subtle rounded-7 p-6 cs-space-y-3">
        <div>
          <p class="text-xs fw-bold fg-4 text-uppercase">Xếp hạng</p>
          <h2 class="fw-bold fg-body mt-1">Bảng xếp hạng sinh viên</h2>
        </div>
        <div class="cs-space-y-2">${leaderboardHtml()}</div>
      </aside>
    </section>
  `;
}

async function loadLeaderboard() {
  state.leaderboardStatus = "loading";
  state.leaderboardError = "";
  render();
  safeCreateIcons();
  try {
    state.leaderboard = await fetchLeaderboard();
    state.leaderboardStatus = "ready";
  } catch (error) {
    state.leaderboard = [];
    state.leaderboardStatus = "error";
    state.leaderboardError = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

async function loadGameQuestions() {
  state.quizStatus = "loading";
  state.quizError = "";
  render();
  safeCreateIcons();
  try {
    state.allQuestions = await fetchQuizQuestions();
    state.quizStatus = "ready";
  } catch (error) {
    state.allQuestions = [];
    state.quizStatus = "error";
    state.quizError = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

function startGame() {
  if (state.quizStatus !== "ready" || !state.allQuestions.length) return;
  const questions = buildGameQuestions({
    questions: state.allQuestions,
    courseId: getSelectedCourse()?.id || "",
    limit: 5,
  });
  if (!questions.length) return;
  state.started = true;
  state.finished = false;
  state.questions = questions;
  state.index = 0;
  state.correct = 0;
  state.chosen = null;
  state.answered = false;
  state.xpEarned = 0;
  render();
  safeCreateIcons();
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-async-retry]")) {
      loadGameQuestions();
      return;
    }
    if (event.target.closest("[data-leaderboard-retry]")) {
      loadLeaderboard();
      return;
    }
    if (event.target.closest("#btn-start-game")) {
      startGame();
      return;
    }
    const optionBtn = event.target.closest("[data-game-option]");
    if (optionBtn && state.started && !state.answered && !state.finished) {
      state.chosen = Number(optionBtn.dataset.gameOption);
      state.answered = true;
      const question = state.questions[state.index];
      if (state.chosen === question.correctAnswer) state.correct += 1;
      render();
      safeCreateIcons();
      return;
    }
    if (event.target.closest("#btn-next-game")) {
      if (state.index >= state.questions.length - 1) {
        state.xpEarned = xpForRound(state.correct);
        state.finished = true;
        state.started = false;
        recordGameRound({
          correct: state.correct,
          total: state.questions.length,
          xp: state.xpEarned,
        });
        touchStreak();
        showToast(`Kết thúc vòng chơi: ${state.correct}/${state.questions.length} câu đúng, +${state.xpEarned} XP.`);
      } else {
        state.index += 1;
        state.chosen = null;
        state.answered = false;
      }
      render();
      safeCreateIcons();
    }
  });
  bindRoleAndLogoutEvents("student");
}

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-game.html");
  initLayout();
  bindEvents();
  await loadActiveStudent();
  try {
    // Khóa học đã chọn dùng để lọc câu hỏi theo lớp (P4.9 — qua API).
    await ensureCoursesData();
  } catch {
    // Không bắt buộc: trang vẫn chơi được với tất cả câu hỏi.
  }
  await Promise.all([loadGameQuestions(), loadLeaderboard()]);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
