import { db, saveDB } from "../../static/js/new/main.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { quickSwitchRole, logout } from "../lib/auth.js";

function renderGradingTable() {
  const tbody = document.getElementById("grading-table-body");
  if (!tbody) return;
  tbody.innerHTML = db.submissions
    .map(
      (s) => `
        <tr class="border-t">
          <td class="p-3">${escapeHtml(s.studentName)}</td>
          <td class="p-3">${escapeHtml(s.assignmentTitle)}</td>
          <td class="p-3">
            <select id="grade-${escapeHtml(s.id)}" class="border rounded p-1">
              <option ${String(s.status || "").startsWith("PASS") ? "selected" : ""}>${escapeHtml(s.status)}</option>
              <option>PASS (đã duyệt)</option>
              <option>FAIL (cần sửa)</option>
              <option>Đang chờ</option>
            </select>
          </td>
          <td class="p-3"><input id="comment-${escapeHtml(s.id)}" class="border rounded p-1" value="${escapeHtml(s.feedback || "")}" placeholder="Nhận xét"></td>
          <td class="p-3"><button type="button" data-save-grade="${escapeHtml(s.id)}" class="text-blue-700 font-semibold">Lưu</button></td>
        </tr>
      `,
    )
    .join("");
}

function saveGrade(id) {
  const s = db.submissions.find((x) => x.id === id);
  if (!s) return;
  const gradeEl = document.getElementById(`grade-${id}`);
  const commentEl = document.getElementById(`comment-${id}`);
  if (gradeEl) s.status = gradeEl.value;
  if (commentEl) s.feedback = commentEl.value;
  saveDB();
  showToast("Đã lưu kết quả chấm.");
  renderGradingTable();
}

function bindEvents() {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "lecturer";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  const tbody = document.getElementById("grading-table-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-save-grade]");
      if (btn) saveGrade(btn.dataset.saveGrade);
    });
  }
}

function boot() {
  renderGradingTable();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
