import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";

function hydrateAnalytics() {
  const struggleList = document.getElementById("struggle-list");
  if (struggleList) {
    struggleList.innerHTML = db.assignments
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
      .join("") || '<p class="text-sm fg-3">Chưa có bài tập để phân tích.</p>';
  }

  const tbody = document.getElementById("submissions-log-body");
  if (tbody) {
    tbody.innerHTML = (db.submissions || [])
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
  }
}

function boot() {
  if (!initLecturerNavigation("teacher-analysis.html")) return;
  initLayout();
  hydrateAnalytics();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
