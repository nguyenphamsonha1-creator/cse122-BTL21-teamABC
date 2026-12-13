import { db } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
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

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function hydrateStatements() {
  const grid = document.getElementById("statements-grid");
  if (!grid) return;
  const items = db.assignments.filter((a) => a.isPublic);
  grid.innerHTML = items
    .map(
      (a) => `
        <article class="bg-white rounded-xl border border-slate-200 p-5">
          <div class="flex flex-wrap justify-between gap-2">
            <h2 class="font-bold">${escapeHtml(a.title)}</h2>
            <span class="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">${escapeHtml(a.topic)} · ${escapeHtml(a.difficulty)}</span>
          </div>
          <p class="text-sm text-slate-600 mt-2">${escapeHtml(a.description)}</p>
          <h3 class="text-xs font-bold mt-4">Test case mẫu</h3>
          <ul class="text-xs mt-2 space-y-1">
            ${(a.testCases || [])
              .map(
                (tc, i) =>
                  `<li class="bg-slate-50 rounded p-2">#${i + 1}: ${escapeHtml(tc.input)} → <code>${escapeHtml(tc.expected)}</code></li>`,
              )
              .join("")}
          </ul>
        </article>
      `,
    )
    .join("");
}

function bindEvents() {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "guest";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
}

function boot() {
  hydrateStatements();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
