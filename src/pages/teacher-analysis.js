import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";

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
            <div class="d-flex justify-content-between text-xs fw-semibold mb-1">
              <span>${escapeHtml(a.title)} (${escapeHtml(a.topic)})</span>
              <span class="${rate > 50 ? "fg-danger" : "fg-3"}">${rate}% sinh viên cần hỗ trợ</span>
            </div>
            <div class="w-100 cs-bg-gray-100 cs-h-2-5 rounded-pill overflow-hidden">
              <div class="h-100 ${barColor}" style="width: ${rate}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const tbody = document.getElementById("submissions-log-body");
  if (tbody) {
    tbody.innerHTML = db.submissions
      .map(
        (s) => `
          <tr>
            <td class="p-4 fw-semibold">${escapeHtml(s.studentName)}</td>
            <td class="p-4 fg-4">${escapeHtml(s.studentEmail)}</td>
            <td class="p-4">${escapeHtml(s.assignmentTitle)}</td>
            <td class="p-4 fw-bold ${String(s.status || "").includes("PASS") ? "fg-success" : "fg-danger"}">${escapeHtml(s.status)}</td>
            <td class="p-4">
              ${
                s.pasteAlert
                  ? `<span class="px-3 py-1 rounded-3 bg-subtle-danger fg-emphasis-danger fw-bold">⚠️ Cảnh báo Paste lớn</span>`
                  : `<span class="px-3 py-1 rounded-3 bg-subtle-success fg-emphasis-success">Bình thường</span>`
              }
            </td>
            <td class="p-4 cs-fg-gray-400">${escapeHtml(s.time)}</td>
          </tr>
        `,
      )
      .join("");
  }
}

function bindEvents() {
  bindRoleAndLogoutEvents("lecturer");
}

function boot() {
  renderNavbar("lecturer", "teacher-analysis.html");
  hydrateAnalytics();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
