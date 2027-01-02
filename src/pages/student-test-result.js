import { fetchUsers } from "../lib/data/users.js";
import { resolveActiveUser } from "../lib/submission.js";
import { fetchSubmissionsByStudent } from "../lib/data/submissions.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { loadSession } from "../lib/session.js";
import { fetchAssignmentById, fetchAssignments } from "../lib/data/assignments.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

let selectedSubmissionId = null;

const submissionsState = { status: "loading", list: [], errorMessage: "" };

async function loadSubmissionsForUser() {
  submissionsState.status = "loading";
  submissionsState.errorMessage = "";
  try {
    const users = await fetchUsers();
    const user = resolveActiveUser(users, loadSession(), "student");
    const list = await fetchSubmissionsByStudent(String(user?.id || ""));
    list.sort((a, b) => new Date(b.submittedAt || 0) - new Date(a.submittedAt || 0));
    submissionsState.list = list;
    submissionsState.status = "ready";
  } catch (error) {
    submissionsState.list = [];
    submissionsState.status = "error";
    submissionsState.errorMessage = formatApiError(error);
  }
  renderSubmissions();
  safeCreateIcons();
}

function parseScore(status) {
  const match = String(status || "").match(/\((\d+)\s*\/\s*(\d+)\)/);
  if (!match) return null;
  const passed = Number(match[1]);
  const total = Number(match[2]);
  if (!total) return { passed, total, score: 0 };
  return { passed, total, score: Math.round((passed / total) * 100) };
}

function statusClass(status) {
  const text = String(status || "").toUpperCase();
  if (text.startsWith("PASS")) return "bg-subtle-success fg-emphasis-success";
  if (text.startsWith("FAIL")) return "bg-subtle-danger fg-emphasis-danger";
  return "cs-bg-gray-100 fg-3";
}

async function hydrateTestResult() {
  const session = loadSession();

  const titleEl = document.getElementById("result-title");
  const outEl = document.getElementById("result-output");
  const tbody = document.getElementById("result-table-body");
  const summaryEl = document.getElementById("result-summary");

  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-4">${renderLoadingState({
      message: "Đang tải bài tập và bộ test...",
      compact: true,
    })}</td></tr>`;
  }

  let ass = null;
  try {
    if (session.selectedAssignmentId) {
      ass = await fetchAssignmentById(session.selectedAssignmentId);
    } else {
      const assignments = await fetchAssignments();
      ass = assignments[0] || null;
    }
  } catch (error) {
    ass = null;
    if (titleEl) titleEl.textContent = "Không thể tải bài tập";
    if (outEl) outEl.textContent = formatApiError(error);
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="5" class="p-4">${renderErrorState({
        title: "Không thể tải kết quả",
        message: formatApiError(error),
        compact: true,
      })}</td></tr>`;
    }
    if (summaryEl) summaryEl.innerHTML = "";
    return;
  }

  if (!ass) {
    if (titleEl) titleEl.textContent = "Chưa có bài tập";
    if (outEl) outEl.textContent = "Không tìm thấy bài tập để hiển thị kết quả.";
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="5" class="p-4">${renderEmptyState({
        title: "Chưa có bài tập",
        message: "Hệ thống chưa có bài tập trên API.",
        compact: true,
      })}</td></tr>`;
    }
    if (summaryEl) summaryEl.innerHTML = "";
    return;
  }

  if (titleEl) titleEl.textContent = ass.title;
  const output = session.ideTestAssignmentId === ass.id && session.ideTestResults?.length
    ? session.ideTestOutput
    : session.ideOutput;
  if (outEl && output) outEl.textContent = output;

  const results = Array.isArray(session.ideTestResults)
    ? session.ideTestResults
    : [];
  if (summaryEl) {
    const total = (ass.testCases || []).length;
    const passed = results.filter((item) => item?.passed).length;
    const percent = total ? Math.round((passed / total) * 100) : 0;
    const done = results.length > 0;
    const allPassed = done && passed === total;
    summaryEl.innerHTML = `
      <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050">
        <div class="text-xl fw-bold ${allPassed ? "fg-success" : done ? "fg-danger" : "fg-4"}">${done ? `${passed}/${total}` : "—"}</div>
        <div class="text-xs fg-4 mt-1">Test đạt</div>
      </div>
      <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050">
        <div class="text-xl fw-bold fg-body">${done ? `${percent}%` : "—"}</div>
        <div class="text-xs fg-4 mt-1">Tỉ lệ đạt</div>
      </div>
      <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050 d-flex flex-column justify-content-center">
        <span class="cs-pill ${allPassed ? "is-ok" : done ? "is-bad" : ""}">${allPassed ? "✓ PASS" : done ? "✗ FAIL" : "Chưa chạy"}</span>
        <div class="text-xs fg-4 mt-2">${escapeHtml(ass.language || "")} · ${escapeHtml(ass.difficulty || "")}</div>
      </div>
    `;
  }
  if (tbody) {
    tbody.innerHTML = (ass.testCases || [])
      .map((tc, i) => {
        const r = results[i];
        const statusClass = r
          ? r.passed
            ? "fg-emphasis-success"
            : "fg-emphasis-danger"
          : "cs-fg-gray-400";
        const statusLabel = r ? (r.passed ? "PASS" : "FAIL") : "Chưa chạy";
        return `
          <tr class="border-top">
            <td class="p-4">#${i + 1}</td>
            <td class="p-4"><code>${escapeHtml(tc.input)}</code></td>
            <td class="p-4"><code>${escapeHtml(tc.expected)}</code></td>
            <td class="p-4"><code>${escapeHtml(r?.actual ?? "—")}</code></td>
            <td class="p-4 fw-bold ${statusClass}">${statusLabel}</td>
          </tr>
        `;
      })
      .join("");
  }
}

function renderSubmissions() {
  const list = document.getElementById("submission-history");
  const detail = document.getElementById("submission-feedback");
  const count = document.getElementById("submission-count");
  if (!list || !detail) return;

  const submissions = submissionsState.list;
  if (count) count.textContent = `${submissions.length} lần nộp`;
  if (submissionsState.status === "loading") {
    list.innerHTML = `<div class="p-4">${renderLoadingState({
      message: "Đang tải lịch sử nộp bài...",
      compact: true,
    })}</div>`;
    detail.innerHTML = "";
    return;
  }
  if (submissionsState.status === "error") {
    if (count) count.textContent = "—";
    list.innerHTML = `<div class="p-4">${renderErrorState({
      title: "Không thể tải lịch sử nộp bài",
      message: submissionsState.errorMessage,
      retryAttr: "data-submissions-retry",
      compact: true,
    })}</div>`;
    detail.innerHTML = "";
    return;
  }
  if (!submissions.length) {
    list.innerHTML = '<p class="text-sm fg-4">Chưa có bài nộp nào.</p>';
    detail.innerHTML = "";
    return;
  }

  const selected =
    submissions.find((s) => s.id === selectedSubmissionId) || submissions[0];
  selectedSubmissionId = selected.id;

  list.innerHTML = submissions
    .map((s) => {
      const active = s.id === selected.id;
      const score = parseScore(s.status);
      const scoreText = score
        ? ` · ${score.passed}/${score.total} test · ${score.score}đ`
        : "";
      return `
        <button type="button" data-submission-id="${escapeHtml(s.id)}" class="w-100 text-start p-4 rounded border d-flex flex-wrap align-items-center justify-content-between gap-3 cs-transition ${active ? "bg-subtle-primary cs-border-blue-200" : "bg-body border-subtle cs-hover-bg-gray-050"}">
          <span>
            <span class="fw-semibold text-sm fg-body d-block">${escapeHtml(s.assignmentTitle || "Bài tập")}</span>
            <span class="text-xs fg-4">${escapeHtml(s.studentName || "Sinh viên")}${s.time ? ` · ${escapeHtml(s.time)}` : ""}</span>
          </span>
          <span class="text-xs fw-semibold px-3 py-1 rounded-pill ${statusClass(s.status)}">${escapeHtml(s.status || "Chưa rõ")}${escapeHtml(scoreText)}</span>
        </button>
      `;
    })
    .join("");

  const score = parseScore(selected.status);
  const feedbackText = Array.isArray(selected.feedback)
    ? selected.feedback
        .map((f) => (typeof f === "string" ? f : f.comment || ""))
        .filter(Boolean)
        .join(" ")
    : String(selected.feedback || "").trim();

  detail.innerHTML = `
    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
      <strong class="fg-body">${escapeHtml(selected.assignmentTitle || "Bài tập")}</strong>
      <span class="text-xs fw-semibold px-3 py-1 rounded-pill ${statusClass(selected.status)}">${escapeHtml(selected.status || "Chưa rõ")}${score ? ` · ${score.score}đ` : ""}</span>
    </div>
    <p class="text-xs fg-4 mt-2">${escapeHtml(selected.studentName || "Sinh viên")}${selected.time ? ` · ${escapeHtml(selected.time)}` : ""}${selected.pasteAlert ? " · Có cảnh báo dán code lớn" : ""}</p>
    <p class="fg-3 mt-3"><strong>Nhận xét từ giảng viên:</strong> ${feedbackText ? escapeHtml(feedbackText) : "Chưa có nhận xét cho lần nộp này."}</p>
  `;
}

function bindEvents() {
  bindRoleAndLogoutEvents();

  const history = document.getElementById("submission-history");
  if (history) {
    history.addEventListener("click", (e) => {
      if (e.target.closest("[data-submissions-retry]")) {
        loadSubmissionsForUser();
        return;
      }
      const btn = e.target.closest("[data-submission-id]");
      if (!btn) return;
      selectedSubmissionId = btn.dataset.submissionId;
      renderSubmissions();
    });
  }
}

function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student");
  initLayout();
  hydrateTestResult();
  loadSubmissionsForUser();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
