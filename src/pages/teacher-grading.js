import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";

function renderGradingTable() {
  const tbody = document.getElementById("grading-table-body");
  if (!tbody) return;
  tbody.innerHTML = db.submissions
    .map(
      (s) => `
        <tr class="border-top">
          <td class="p-4">${escapeHtml(s.studentName)}</td>
          <td class="p-4">${escapeHtml(s.assignmentTitle)}</td>
          <td class="p-4">
            <select id="grade-${escapeHtml(s.id)}" class="border rounded-3 p-1">
              <option ${String(s.status || "").startsWith("PASS") ? "selected" : ""}>${escapeHtml(s.status)}</option>
              <option>PASS (đã duyệt)</option>
              <option>FAIL (cần sửa)</option>
              <option>Đang chờ</option>
            </select>
          </td>
          <td class="p-4"><input id="comment-${escapeHtml(s.id)}" class="border rounded-3 p-1" value="${escapeHtml(s.feedback || "")}" placeholder="Nhận xét"></td>
          <td class="p-4"><button type="button" data-save-grade="${escapeHtml(s.id)}" class="fg-emphasis-primary fw-semibold">Lưu</button></td>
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
