import { initLessonStudio } from "./lesson-studio.js";
import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import {
  createAssignment,
  deleteAssignment,
  fetchAssignments,
  updateAssignment,
} from "../lib/data/assignments.js";
import { createTestCase } from "../lib/data/test-cases.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";

let assignments = [];

function renderAssignmentsRows() {
  const tbody = document.getElementById("manage-assignments-body");
  if (!tbody) return;
  if (!assignments.length) {
    tbody.innerHTML = `<tr><td colspan="5" class="p-4">${renderEmptyState({
      title: "Chưa có bài tập",
      message: "Tạo bài tập mới bằng biểu mẫu bên cạnh.",
      compact: true,
    })}</td></tr>`;
    return;
  }
  tbody.innerHTML = assignments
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
    .join("");
}

async function loadAssignmentsTable() {
  const tbody = document.getElementById("manage-assignments-body");
  if (!tbody) return;
  tbody.innerHTML = `<tr><td colspan="5" class="p-4">${renderLoadingState({
    message: "Đang tải danh sách bài tập...",
    compact: true,
  })}</td></tr>`;
  try {
    assignments = await fetchAssignments();
    renderAssignmentsRows();
  } catch (error) {
    assignments = [];
    tbody.innerHTML = `<tr><td colspan="5" class="p-4">${renderErrorState({
      title: "Không thể tải danh sách bài tập",
      message: formatApiError(error),
      compact: true,
    })}</td></tr>`;
  }
  safeCreateIcons();
}

async function createNewAssignment(e) {
  e.preventDefault();
  const form = e.target;
  const title = document.getElementById("lec-ass-title").value.trim();
  const topicValue = document.getElementById("lec-ass-topic").value.trim();
  const difficulty = document.getElementById("lec-ass-diff").value;
  const languageId = document.getElementById("lec-ass-lang").value;
  const description = document.getElementById("lec-ass-desc").value.trim();
  const tcIn = document.getElementById("lec-tc-in").value.trim();
  const tcOut = document.getElementById("lec-tc-out").value.trim();
  const isPublic = document.getElementById("lec-ass-public").checked;

  try {
    const created = await createAssignment({
      title,
      topicId: topicValue,
      difficulty,
      languageId,
      isPublic,
      description,
      starterCode:
        languageId === "python"
          ? "def solve():\n    # Code tại đây\n    pass"
          : "#include <iostream>\nusing namespace std;\nint main() {\n    return 0;\n}",
      struggleRate: 0,
    });
    if (tcOut) {
      await createTestCase({
        assignmentId: created.id,
        input: tcIn,
        stdin: tcIn,
        expected: tcOut,
        order: 1,
      });
    }
    showToast("Đã thêm bài tập và bộ Test Case!");
    form.reset();
    await loadAssignmentsTable();
  } catch (error) {
    showToast(`Không thể tạo bài tập: ${formatApiError(error)}`);
  }
}

async function toggleAssignmentPublic(id) {
  const target = assignments.find((x) => x.id === id);
  if (!target) return;
  try {
    await updateAssignment(id, { isPublic: !target.isPublic });
    await loadAssignmentsTable();
  } catch (error) {
    showToast(`Không thể cập nhật trạng thái: ${formatApiError(error)}`);
  }
}

async function removeAssignment(id) {
  try {
    await deleteAssignment(id);
    showToast("Đã xóa bài tập và các test case liên quan.");
    await loadAssignmentsTable();
  } catch (error) {
    showToast(`Không thể xóa bài tập: ${formatApiError(error)}`);
  }
}

function bindEvents() {
  const assForm = document.getElementById("create-assignment-form");
  if (assForm) assForm.addEventListener("submit", createNewAssignment);

  const tbody = document.getElementById("manage-assignments-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadAssignmentsTable();
        return;
      }
      const toggleBtn = e.target.closest("[data-toggle-public]");
      if (toggleBtn) {
        toggleAssignmentPublic(toggleBtn.dataset.togglePublic);
        return;
      }
      const delBtn = e.target.closest("[data-delete-ass]");
      if (delBtn) removeAssignment(delBtn.dataset.deleteAss);
    });
  }
}

function boot() {
  if (!initLecturerNavigation("teacher-problem-manage.html")) return;
  initLayout();
  loadAssignmentsTable();
  initLessonStudio();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
