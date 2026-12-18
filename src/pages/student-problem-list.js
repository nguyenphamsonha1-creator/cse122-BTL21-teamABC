import { db } from "../../static/js/new/main.js";

const SESSION_STORAGE_KEY = "codeskill_session_v1";
const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

let state = {
  searchQuery: "",
  difficultyFilter: "Tất cả",
};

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

function saveSession(patch = {}) {
  try {
    const next = { ...loadSession(), ...state, ...patch };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}

function restoreSession() {
  const saved = loadSession();
  if (typeof saved.searchQuery === "string")
    state.searchQuery = saved.searchQuery;
  if (typeof saved.difficultyFilter === "string") {
    state.difficultyFilter = saved.difficultyFilter;
  }
}

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function openAssignmentInIDE(id) {
  const ass = db.assignments.find((a) => a.id === id);
  if (ass) {
    saveSession({
      selectedAssignmentId: ass.id,
      ideCode: ass.starterCode,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${ass.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
}

function renderProblems() {
  const grid = document.getElementById("problem-list-grid");
  if (!grid) return;

  const q = state.searchQuery.toLowerCase();
  const filtered = db.assignments.filter(
    (a) =>
      (state.difficultyFilter === "Tất cả" ||
        a.difficulty === state.difficultyFilter) &&
      (a.title.toLowerCase().includes(q) || a.topic.toLowerCase().includes(q)),
  );

  grid.innerHTML =
    filtered
      .map(
        (a) => `
          <article class="bg-white border rounded-xl p-5">
            <div class="flex justify-between">
              <span class="text-xs text-blue-700 font-semibold">${escapeHtml(a.topic)}</span>
              <span class="text-xs text-slate-500">${escapeHtml(a.difficulty)}</span>
            </div>
            <h2 class="font-bold mt-2">${escapeHtml(a.title)}</h2>
            <p class="text-sm text-slate-600 mt-2">${escapeHtml(a.description)}</p>
            <button type="button" data-assignment-id="${escapeHtml(a.id)}" class="mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Mở trên IDE</button>
          </article>
        `,
      )
      .join("") ||
    `<p class="text-sm text-slate-500">Không tìm thấy bài tập.</p>`;
}

function bindEvents() {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  const searchInput = document.getElementById("problem-search");
  if (searchInput) {
    searchInput.value = state.searchQuery;
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      saveSession();
      renderProblems();
    });
  }

  const diffSelect = document.getElementById("problem-diff-filter");
  if (diffSelect) {
    diffSelect.value = state.difficultyFilter;
    diffSelect.addEventListener("change", (e) => {
      state.difficultyFilter = e.target.value;
      saveSession();
      renderProblems();
    });
  }

  const grid = document.getElementById("problem-list-grid");
  if (grid) {
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) openAssignmentInIDE(btn.dataset.assignmentId);
    });
  }
}

function boot() {
  restoreSession();
  renderProblems();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
