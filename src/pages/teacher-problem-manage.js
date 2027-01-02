import { initLessonStudio } from "./lesson-studio.js";
import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";

function renderAssignmentsTable() {
  const tbody = document.getElementById("manage-assignments-body");
  if (!tbody) return;
  tbody.innerHTML = db.assignments
    .map(
      (a) => `
        <tr>
          <td class="p-5 fw-semibold">${escapeHtml(a.title)}</td>
          <td class="p-5">${escapeHtml(a.topic)}</td>
          <td class="p-5">${escapeHtml(a.difficulty)}</td>
          <td class="p-5">
            <button type="button" data-toggle-public="${escapeHtml(a.id)}" class="px-3 py-1 rounded fw-semibold ${a.isPublic ? "bg-subtle-success fg-emphasis-success" : "cs-bg-gray-100 fg-3"}">
              ${a.isPublic ? "Public" : "Riêng tư"}
            </button>
          </td>
          <td class="p-5 text-end">
            <button type="button" data-delete-ass="${escapeHtml(a.id)}" class="fg-danger cs-hover-underline fw-medium">Xóa</button>
          </td>
        </tr>
      `,
    )
    .join("") || '<tr><td colspan="5" class="p-6 text-sm fg-3">Chưa có bài tập.</td></tr>';
}

function createNewAssignment(e) {
  e.preventDefault();
  const title = document.getElementById("lec-ass-title").value;
  const topic = document.getElementById("lec-ass-topic").value;
  const difficulty = document.getElementById("lec-ass-diff").value;
  const language = document.getElementById("lec-ass-lang").value;
  const description = document.getElementById("lec-ass-desc").value;
  const tcIn = document.getElementById("lec-tc-in").value;
  const tcOut = document.getElementById("lec-tc-out").value;
  const isPublic = document.getElementById("lec-ass-public").checked;

  db.assignments.push({
    id: "ass-" + Date.now(),
    title,
    topic,
    difficulty,
    language,
    isPublic,
    description,
    starterCode:
      language === "python"
        ? "def solve():\n    # Code tại đây\n    pass"
        : "#include <iostream>\nusing namespace std;\nint main() {\n    return 0;\n}",
    testCases: [{ input: tcIn, stdin: tcIn, expected: tcOut }],
    struggleRate: 15,
  });
  saveDB();
  showToast("Đã thêm bài tập và bộ Test Case!");
  e.target.reset();
  renderAssignmentsTable();
}

function toggleAssignmentPublic(id) {
  const a = db.assignments.find((x) => x.id === id);
  if (a) a.isPublic = !a.isPublic;
  saveDB();
  renderAssignmentsTable();
}

function deleteAssignment(id) {
  db.assignments = db.assignments.filter((x) => x.id !== id);
  saveDB();
  showToast("Đã xóa bài tập.");
  renderAssignmentsTable();
}

function bindEvents() {
  const assForm = document.getElementById("create-assignment-form");
  if (assForm) assForm.addEventListener("submit", createNewAssignment);

  const tbody = document.getElementById("manage-assignments-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-toggle-public]");
      if (toggleBtn) {
        toggleAssignmentPublic(toggleBtn.dataset.togglePublic);
        return;
      }
      const delBtn = e.target.closest("[data-delete-ass]");
      if (delBtn) deleteAssignment(delBtn.dataset.deleteAss);
    });
  }
}

function boot() {
  if (!initLecturerNavigation("teacher-problem-manage.html")) return;
  initLayout();
  renderAssignmentsTable();
  initLessonStudio();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
