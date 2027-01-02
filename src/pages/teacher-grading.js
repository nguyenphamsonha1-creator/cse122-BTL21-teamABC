import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { fetchSubmissions, updateSubmissionStatus } from "../lib/data/submissions.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

let submissionsState = {
  status: "loading",
  list: [],
  errorMessage: "",
};

function submissionById(id) {
  return submissionsState.list.find((s) => String(s.id) === String(id)) || null;
}

function renderGradingTable() {
  const tbody = document.getElementById("grading-table-body");
  if (!tbody) return;

  if (submissionsState.status === "loading") {
    tbody.innerHTML = `<tr><td colspan="5" class="p-6">${renderLoadingState({
      message: "Đang tải danh sách bài nộp...",
      compact: true,
    })}</td></tr>`;
    return;
  }
  if (submissionsState.status === "error") {
    tbody.innerHTML = `<tr><td colspan="5" class="p-6">${renderErrorState({
      title: "Không thể tải danh sách bài nộp",
      message: submissionsState.errorMessage,
      retryAttr: "data-async-retry",
      compact: true,
    })}</td></tr>`;
    return;
  }
  if (!submissionsState.list.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-6">${renderEmptyState({
      title: "Chưa có bài nộp nào",
      compact: true,
    })}</td></tr>`;
    return;
  }

  tbody.innerHTML = submissionsState.list
    .map(
      (s) => `
        <tr>
          <td class="p-5">${escapeHtml(s.studentName)}</td>
          <td class="p-5">${escapeHtml(s.assignmentTitle)}</td>
          <td class="p-5">
            <select id="grade-${escapeHtml(s.id)}" aria-label="Kết quả của ${escapeHtml(s.studentName)}" class="rounded border cs-border-gray-300 bg-body px-3 py-3">
              <option ${String(s.status || "").startsWith("PASS") ? "selected" : ""}>${escapeHtml(s.status)}</option>
              <option>PASS (đã duyệt)</option>
              <option>FAIL (cần sửa)</option>
              <option>Đang chờ</option>
            </select>
          </td>
          <td class="p-5"><input id="comment-${escapeHtml(s.id)}" aria-label="Nhận xét cho ${escapeHtml(s.studentName)}" class="rounded border cs-border-gray-300 px-3 py-3" value="${escapeHtml(s.feedback || "")}" placeholder="Nhận xét"></td>
          <td class="p-5"><button type="button" data-save-grade="${escapeHtml(s.id)}" class="rounded bg-subtle-primary px-5 py-3 fw-semibold fg-emphasis-primary cs-hover-bg-gray-100">Lưu</button></td>
        </tr>
      `,
    )
    .join("");
}

async function loadSubmissions() {
  submissionsState = { status: "loading", list: [], errorMessage: "" };
  renderGradingTable();
  try {
    const submissions = await fetchSubmissions();
    submissions.sort((a, b) => {
      const ta = new Date(a.submittedAt || 0).getTime();
      const tb = new Date(b.submittedAt || 0).getTime();
      return tb - ta;
    });
    submissionsState = { status: "ready", list: submissions, errorMessage: "" };
  } catch (error) {
    submissionsState = {
      status: "error",
      list: [],
      errorMessage: formatApiError(error),
    };
  }
  renderGradingTable();
  safeCreateIcons();
}

async function saveGrade(id) {
  const s = submissionById(id);
  if (!s) return;
  const gradeEl = document.getElementById(`grade-${id}`);
  const commentEl = document.getElementById(`comment-${id}`);
  const nextStatus = gradeEl ? gradeEl.value : s.status;
  const nextFeedback = commentEl ? commentEl.value : s.feedback || "";
  try {
    const updated = await updateSubmissionStatus(id, {
      status: nextStatus,
      feedback: nextFeedback,
    });
    if (updated && typeof updated === "object") Object.assign(s, updated);
    s.status = nextStatus;
    s.feedback = nextFeedback;
    showToast("Đã lưu kết quả chấm.");
    renderGradingTable();
  } catch (error) {
    showToast(`Không lưu được kết quả chấm: ${formatApiError(error)}`);
  }
}

function bindEvents() {
  const tbody = document.getElementById("grading-table-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadSubmissions();
        return;
      }
      const btn = e.target.closest("[data-save-grade]");
      if (btn) saveGrade(btn.dataset.saveGrade);
    });
  }
}

function boot() {
  if (!initLecturerNavigation("teacher-grading.html")) return;
  initLayout();
  renderGradingTable();
  bindEvents();
  loadSubmissions();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}