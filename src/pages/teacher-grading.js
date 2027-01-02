import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";

function renderGradingTable() {
  const tbody = document.getElementById("grading-table-body");
  if (!tbody) return;
  tbody.innerHTML = (db.submissions || [])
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
    .join("") || '<tr><td colspan="5" class="p-6 fg-3">Chưa có bài nộp.</td></tr>';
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
  const tbody = document.getElementById("grading-table-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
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
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
