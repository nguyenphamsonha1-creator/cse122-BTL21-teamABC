import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { loadSession } from "../lib/session.js";

function hydrateTestResult() {
  const session = loadSession();
  const ass =
    db.assignments.find((a) => a.id === session.selectedAssignmentId) ||
    db.assignments[0];

  const titleEl = document.getElementById("result-title");
  const outEl = document.getElementById("result-output");
  const tbody = document.getElementById("result-table-body");

  if (!ass) {
    if (titleEl) titleEl.textContent = "Chưa có bài tập";
    if (outEl) outEl.textContent = "Không tìm thấy bài tập để hiển thị kết quả.";
    if (tbody) tbody.innerHTML = "";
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

function bindEvents() {
  bindRoleAndLogoutEvents();
}

function boot() {
  renderNavbar("student");
  hydrateTestResult();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
