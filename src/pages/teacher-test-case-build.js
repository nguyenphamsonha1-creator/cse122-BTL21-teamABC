import { db, saveDB } from "../../static/js/new/main.js";

const SESSION_STORAGE_KEY = "codeskill_session_v1";
const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

let selectedAssignmentId = db.assignments[0]?.id || "";

function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function saveSession(patch) {
  try {
    const next = { ...loadSession(), ...patch };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.remove("hidden");
  safeCreateIcons();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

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
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "lecturer";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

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
