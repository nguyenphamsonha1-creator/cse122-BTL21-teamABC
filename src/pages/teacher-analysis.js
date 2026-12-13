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

function hydrateAnalytics() {
  const struggleList = document.getElementById("struggle-list");
  if (struggleList) {
    struggleList.innerHTML = db.assignments
      .map((a) => {
        const rate = Number(a.struggleRate) || 0;
        const barColor =
          rate > 50
            ? "bg-rose-500"
            : rate > 30
              ? "bg-amber-500"
              : "bg-emerald-500";
        return `
          <div>
            <div class="flex justify-between text-xs font-semibold mb-1">
              <span>${escapeHtml(a.title)} (${escapeHtml(a.topic)})</span>
              <span class="${rate > 50 ? "text-rose-600" : "text-slate-600"}">${rate}% sinh viên cần hỗ trợ</span>
            </div>
            <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div class="h-full ${barColor}" style="width: ${rate}%"></div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const tbody = document.getElementById("submissions-log-body");
  if (tbody) {
    tbody.innerHTML = db.submissions
      .map(
        (s) => `
          <tr>
            <td class="p-3 font-semibold">${escapeHtml(s.studentName)}</td>
            <td class="p-3 text-slate-500">${escapeHtml(s.studentEmail)}</td>
            <td class="p-3">${escapeHtml(s.assignmentTitle)}</td>
            <td class="p-3 font-bold ${String(s.status || "").includes("PASS") ? "text-emerald-600" : "text-rose-600"}">${escapeHtml(s.status)}</td>
            <td class="p-3">
              ${
                s.pasteAlert
                  ? `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">⚠️ Cảnh báo Paste lớn</span>`
                  : `<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Bình thường</span>`
              }
            </td>
            <td class="p-3 text-slate-400">${escapeHtml(s.time)}</td>
          </tr>
        `,
      )
      .join("");
  }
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
}

function boot() {
  hydrateAnalytics();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
