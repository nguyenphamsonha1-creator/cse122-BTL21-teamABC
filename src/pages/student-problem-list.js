import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { loadSession, saveSession as persistSession } from "../lib/session.js";

let state = {
  searchQuery: "",
  difficultyFilter: "Tất cả",
};

function saveSession(patch = {}) {
  persistSession({ ...state, ...patch });
}

function restoreSession() {
  const saved = loadSession();
  if (typeof saved.searchQuery === "string")
    state.searchQuery = saved.searchQuery;
  if (typeof saved.difficultyFilter === "string") {
    state.difficultyFilter = saved.difficultyFilter;
  }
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
          <article class="bg-body border rounded-7 p-6">
            <div class="d-flex justify-content-between">
              <span class="text-xs fg-emphasis-primary fw-semibold">${escapeHtml(a.topic)}</span>
              <span class="text-xs fg-4">${escapeHtml(a.difficulty)}</span>
            </div>
            <h2 class="fw-bold mt-3">${escapeHtml(a.title)}</h2>
            <p class="text-sm fg-3 mt-3">${escapeHtml(a.description)}</p>
            <button type="button" data-assignment-id="${escapeHtml(a.id)}" class="mt-5 px-5 py-3 rounded bg-primary fg-white text-sm">Mở trên IDE</button>
          </article>
        `,
      )
      .join("") ||
    `<p class="text-sm fg-4">Không tìm thấy bài tập.</p>`;
}

function bindEvents() {
  bindRoleAndLogoutEvents();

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
  renderNavbar("student", "student-problem-list.html");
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
