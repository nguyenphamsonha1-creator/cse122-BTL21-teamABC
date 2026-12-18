import { db } from "../../static/js/new/main.js";

const SESSION_STORAGE_KEY = "codeskill_session_v1";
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

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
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

function hydrateTestResult() {
  const session = loadSession();
  const ass =
    db.assignments.find((a) => a.id === session.selectedAssignmentId) ||
    db.assignments[0];

  const titleEl = document.getElementById("result-title");
  const outEl = document.getElementById("result-output");
  const tbody = document.getElementById("result-table-body");

  if (!ass) {
    if (titleEl) titleEl.textContent = "Chưa có bài tập";
    if (outEl) outEl.textContent = "Không tìm thấy bài tập để hiển thị kết quả.";
    if (tbody) tbody.innerHTML = "";
    return;
  }

  if (titleEl) titleEl.textContent = ass.title;
  if (outEl && session.ideOutput) outEl.textContent = session.ideOutput;

  const results = Array.isArray(session.ideTestResults)
    ? session.ideTestResults
    : [];
  if (tbody) {
    tbody.innerHTML = (ass.testCases || [])
      .map((tc, i) => {
        const r = results[i];
        const statusClass = r
          ? r.passed
            ? "text-emerald-700"
            : "text-rose-700"
          : "text-slate-400";
        const statusLabel = r ? (r.passed ? "PASS" : "FAIL") : "Chưa chạy";
        return `
          <tr class="border-t">
            <td class="p-3">#${i + 1}</td>
            <td class="p-3"><code>${escapeHtml(tc.input)}</code></td>
            <td class="p-3"><code>${escapeHtml(tc.expected)}</code></td>
            <td class="p-3"><code>${escapeHtml(r?.actual ?? "—")}</code></td>
            <td class="p-3 font-bold ${statusClass}">${statusLabel}</td>
          </tr>
        `;
      })
      .join("");
  }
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
}

function boot() {
  hydrateTestResult();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
