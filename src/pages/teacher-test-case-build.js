import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { loadSession, saveSession } from "../lib/session.js";

let selectedAssignmentId = db.assignments[0]?.id || "";

function getSelectedAssignment() {
  return (
    db.assignments.find((a) => a.id === selectedAssignmentId) ||
    db.assignments[0] ||
    null
  );
}

function hydrateTestCases() {
  const ass = getSelectedAssignment();
  const subtitle = document.getElementById("tc-subtitle");
  const emptyState = document.getElementById("tc-empty-state");
  const workspace = document.getElementById("tc-workspace");

  if (!ass) {
    if (subtitle) subtitle.textContent = "Chưa có bài tập nào trong hệ thống.";
    if (emptyState) emptyState.classList.remove("hidden");
    if (workspace) workspace.classList.add("hidden");
    return;
  }

  selectedAssignmentId = ass.id;
  if (emptyState) emptyState.classList.add("hidden");
  if (workspace) workspace.classList.remove("hidden");
  if (subtitle) {
    subtitle.textContent = `Thêm test case cho bài tập đang chọn: ${ass.title}`;
  }

  const select = document.getElementById("tc-assignment-select");
  if (select) {
    select.innerHTML = db.assignments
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
    listEl.innerHTML = testCases
      .map(
        (tc, i) =>
          `<li class="p-3 bg-slate-50 rounded-lg text-sm"><strong>#${i + 1}</strong> · ${escapeHtml(tc.input)} → <code>${escapeHtml(tc.expected)}</code></li>`,
      )
      .join("");
  }
}

function addTestCase(e) {
  e.preventDefault();
  const ass = getSelectedAssignment();
  if (!ass) return;
  ass.testCases = ass.testCases || [];
  const inputEl = document.getElementById("tc-input");
  const expectedEl = document.getElementById("tc-expected");
  const ruleEl = document.getElementById("tc-rule");

  ass.testCases.push({
    input: inputEl.value.trim(),
    expected: expectedEl.value.trim(),
    rule: ruleEl.value.trim() || "custom",
  });
  inputEl.value = "";
  expectedEl.value = "";
  saveDB();
  showToast("Đã thêm test case.");
  hydrateTestCases();
}

function bindEvents() {
  bindRoleAndLogoutEvents("lecturer");

  const select = document.getElementById("tc-assignment-select");
  if (select) {
    select.addEventListener("change", (e) => {
      selectedAssignmentId = e.target.value;
      saveSession({ selectedAssignmentId });
      hydrateTestCases();
    });
  }

  const form = document.getElementById("add-tc-form");
  if (form) form.addEventListener("submit", addTestCase);
}

function boot() {
  renderNavbar("lecturer", "teacher-test-case-build.html");
  const session = loadSession();
  if (session.selectedAssignmentId) {
    selectedAssignmentId = session.selectedAssignmentId;
  }
  hydrateTestCases();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
