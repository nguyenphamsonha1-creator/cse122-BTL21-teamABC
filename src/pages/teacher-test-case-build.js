import { initLecturerNavigation } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import { createTestCase } from "../lib/data/test-cases.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { loadSession, saveSession } from "../lib/session.js";

let assignments = [];
let selectedAssignmentId = "";

function getSelectedAssignment() {
  return (
    assignments.find((a) => a.id === selectedAssignmentId) ||
    assignments[0] ||
    null
  );
}

function renderWorkspace() {
  const ass = getSelectedAssignment();
  const subtitle = document.getElementById("tc-subtitle");
  const emptyState = document.getElementById("tc-empty-state");
  const workspace = document.getElementById("tc-workspace");

  if (!ass) {
    if (subtitle) subtitle.textContent = "Chưa có bài tập nào trong hệ thống.";
    if (emptyState) {
      emptyState.innerHTML = renderEmptyState({
        title: "Chưa có bài tập",
        message: "Hãy tạo bài tập trước khi cấu hình test case.",
        compact: true,
      });
      emptyState.classList.remove("d-none");
    }
    if (workspace) workspace.classList.add("d-none");
    return;
  }

  selectedAssignmentId = ass.id;
  if (emptyState) emptyState.classList.add("d-none");
  if (workspace) workspace.classList.remove("d-none");
  if (subtitle) {
    subtitle.textContent = `Thêm test case cho bài tập đang chọn: ${ass.title}`;
  }

  const select = document.getElementById("tc-assignment-select");
  if (select) {
    select.innerHTML = assignments
      .map(
        (a) =>
          `<option value="${escapeHtml(a.id)}" ${a.id === ass.id ? "selected" : ""}>${escapeHtml(a.title)}</option>`,
      )
      .join("");
  }

  const testCases = ass.testCases || [];
  const countEl = document.getElementById("tc-count");
  if (countEl) countEl.textContent = String(testCases.length);

  const listEl = document.getElementById("tc-list");
  if (listEl) {
    listEl.innerHTML = testCases.length
      ? testCases
          .map(
            (tc, i) =>
              `<li class="p-5 cs-bg-gray-050 rounded text-sm"><strong>#${i + 1}</strong> · ${escapeHtml(tc.input)} → <code>${escapeHtml(tc.expected)}</code></li>`,
          )
          .join("")
      : `<li class="list-unstyled">${renderEmptyState({
          title: "Chưa có test case",
          message: "Thêm test case đầu tiên cho bài tập này.",
          compact: true,
        })}</li>`;
  }
}

async function loadTestCasesData() {
  const emptyState = document.getElementById("tc-empty-state");
  const workspace = document.getElementById("tc-workspace");
  const subtitle = document.getElementById("tc-subtitle");

  if (subtitle) subtitle.textContent = "Đang tải danh sách bài tập và test case...";
  if (workspace) workspace.classList.add("d-none");
  if (emptyState) {
    emptyState.innerHTML = renderLoadingState({
      message: "Đang tải bài tập và test case...",
      compact: true,
    });
    emptyState.classList.remove("d-none");
  }

  try {
    assignments = await fetchAssignments();
    renderWorkspace();
  } catch (error) {
    assignments = [];
    if (subtitle) subtitle.textContent = "Không thể tải dữ liệu từ API.";
    if (emptyState) {
      emptyState.innerHTML = renderErrorState({
        title: "Không thể tải bài tập và test case",
        message: formatApiError(error),
        compact: true,
      });
      emptyState.classList.remove("d-none");
    }
  }
  safeCreateIcons();
}

async function addTestCase(e) {
  e.preventDefault();
  const ass = getSelectedAssignment();
  if (!ass) return;
  const inputEl = document.getElementById("tc-input");
  const expectedEl = document.getElementById("tc-expected");

  const rawInput = inputEl.value.trim();
  const expected = expectedEl.value.trim();
  const nextOrder = (ass.testCases?.length || 0) + 1;

  try {
    await createTestCase({
      assignmentId: ass.id,
      input: rawInput,
      stdin: rawInput,
      expected,
      order: nextOrder,
    });
    inputEl.value = "";
    expectedEl.value = "";
    showToast("Đã thêm test case.");
    await loadTestCasesData();
  } catch (error) {
    showToast(`Không thể thêm test case: ${formatApiError(error)}`);
  }
}

function bindEvents() {
  const emptyState = document.getElementById("tc-empty-state");
  if (emptyState) {
    emptyState.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadTestCasesData();
      }
    });
  }

  const select = document.getElementById("tc-assignment-select");
  if (select) {
    select.addEventListener("change", (e) => {
      selectedAssignmentId = e.target.value;
      saveSession({ selectedAssignmentId });
      renderWorkspace();
    });
  }

  const form = document.getElementById("add-tc-form");
  if (form) form.addEventListener("submit", addTestCase);
}

function boot() {
  if (!initLecturerNavigation("teacher-test-case-build.html")) return;
  initLayout();
  const session = loadSession();
  if (session.selectedAssignmentId) {
    selectedAssignmentId = session.selectedAssignmentId;
  }
  bindEvents();
  loadTestCasesData();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
