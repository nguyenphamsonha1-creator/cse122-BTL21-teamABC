import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import { fetchSubmissions } from "../lib/data/submissions.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";

async function loadStruggleList() {
  const struggleList = document.getElementById("struggle-list");
  if (!struggleList) return;
  struggleList.innerHTML = renderLoadingState({
    message: "Đang tải phân tích bài tập...",
    compact: true,
  });
  try {
    const assignments = await fetchAssignments({ includeTestCases: false });
    struggleList.innerHTML = assignments.length
      ? assignments
          .map((a) => {
            const rate = Number(a.struggleRate) || 0;
            const barColor =
              rate > 50
                ? "bg-danger"
                : rate > 30
                  ? "cs-bg-amber-500"
                  : "bg-success";
            return `
              <div>
                <div class="mb-2 d-flex flex-wrap justify-content-between column-gap-5 text-xs fw-semibold">
                  <span>${escapeHtml(a.title)} (${escapeHtml(a.topic)})</span>
                  <span class="${rate > 50 ? "fg-danger" : "fg-3"}">${rate}% sinh viên cần hỗ trợ</span>
                </div>
                <div class="w-100 cs-bg-gray-100 cs-h-2-5 rounded-pill overflow-hidden">
                  <div class="h-100 ${barColor}" style="width: ${rate}%"></div>
                </div>
              </div>
            `;
          })
          .join("")
      : renderEmptyState({
          title: "Chưa có bài tập để phân tích",
          compact: true,
        });
  } catch (error) {
    struggleList.innerHTML = renderErrorState({
      title: "Không thể tải dữ liệu phân tích",
      message: formatApiError(error),
      compact: true,
    });
  }
  safeCreateIcons();
}

async function loadSubmissionsLog() {
  const tbody = document.getElementById("submissions-log-body");
  if (!tbody) return;
  tbody.innerHTML = `<tr><td colspan="6" class="p-6">${renderLoadingState({
    message: "Đang tải lịch sử nộp bài...",
    compact: true,
  })}</td></tr>`;
  try {
    const submissions = await fetchSubmissions();
    tbody.innerHTML = submissions
      .map(
        (s) => `
          <tr>
            <td class="p-5 fw-semibold">${escapeHtml(s.studentName)}</td>
            <td class="p-5 fg-4">${escapeHtml(s.studentEmail)}</td>
            <td class="p-5">${escapeHtml(s.assignmentTitle)}</td>
            <td class="p-5 fw-bold ${String(s.status || "").startsWith("PASS") ? "fg-success" : "fg-danger"}">${escapeHtml(s.status)}</td>
            <td class="p-5">
              ${
                s.pasteAlert
                  ? `<span class="px-3 py-1 rounded bg-subtle-danger fg-emphasis-danger fw-bold">⚠️ Cảnh báo Paste lớn</span>`
                  : `<span class="px-3 py-1 rounded bg-subtle-success fg-emphasis-success">Bình thường</span>`
              }
            </td>
            <td class="p-5 fg-4">${escapeHtml(s.time)}</td>
          </tr>
        `,
      )
      .join("") || '<tr><td colspan="6" class="p-6 text-sm fg-3">Chưa có bài nộp.</td></tr>';
  } catch (error) {
    tbody.innerHTML = `<tr><td colspan="6" class="p-6">${renderErrorState({
      title: "Không thể tải lịch sử nộp bài",
      message: formatApiError(error),
      retryAttr: "data-async-retry",
      compact: true,
    })}</td></tr>`;
  }
}

function hydrateAnalytics() {
  loadStruggleList();
  loadSubmissionsLog();
}

function bindEvents() {
  const struggleList = document.getElementById("struggle-list");
  if (struggleList) {
    struggleList.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadStruggleList();
      }
    });
  }
  const logBody = document.getElementById("submissions-log-body");
  if (logBody) {
    logBody.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadSubmissionsLog();
      }
    });
  }
}

function boot() {
  if (!initLecturerNavigation("teacher-analysis.html")) return;
  initLayout();
  bindEvents();
  hydrateAnalytics();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
