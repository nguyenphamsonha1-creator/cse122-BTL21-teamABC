import { renderNavbar } from "../components/navbar.js";
import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";

function renderGradingTable() {
  const tbody = document.getElementById("grading-table-body");
  if (!tbody) return;
  tbody.innerHTML = (db.submissions || [])
    .map(
      (s) => `
        <tr>
          <td class="p-3">${escapeHtml(s.studentName)}</td>
          <td class="p-3">${escapeHtml(s.assignmentTitle)}</td>
          <td class="p-3">
            <select id="grade-${escapeHtml(s.id)}" aria-label="Kết quả của ${escapeHtml(s.studentName)}" class="rounded-lg border border-slate-300 bg-white px-2 py-1.5">
              <option ${String(s.status || "").startsWith("PASS") ? "selected" : ""}>${escapeHtml(s.status)}</option>
              <option>PASS (đã duyệt)</option>
              <option>FAIL (cần sửa)</option>
              <option>Đang chờ</option>
            </select>
          </td>
          <td class="p-3"><input id="comment-${escapeHtml(s.id)}" aria-label="Nhận xét cho ${escapeHtml(s.studentName)}" class="rounded-lg border border-slate-300 px-2 py-1.5" value="${escapeHtml(s.feedback || "")}" placeholder="Nhận xét"></td>
          <td class="p-3"><button type="button" data-save-grade="${escapeHtml(s.id)}" class="rounded-lg bg-blue-50 px-3 py-1.5 font-semibold text-blue-700 hover:bg-blue-100">Lưu</button></td>
        </tr>
      `,
    )
    .join("") || '<tr><td colspan="5" class="p-4 text-slate-600">Chưa có bài nộp.</td></tr>';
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
  bindRoleAndLogoutEvents("lecturer");

  const tbody = document.getElementById("grading-table-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-save-grade]");
      if (btn) saveGrade(btn.dataset.saveGrade);
    });
  }
}

function boot() {
  renderNavbar("lecturer", "teacher-grading.html");
  renderGradingTable();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
