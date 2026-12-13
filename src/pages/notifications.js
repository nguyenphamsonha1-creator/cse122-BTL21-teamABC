import { db } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const NAV_ROUTES = {
  guest: [
    ["visitor-problem-overview.html", "Tổng quan", "layout-dashboard"],
    ["visitor-problem-statements.html", "Đề bài mẫu", "book-open"],
    ["visitor-topic-feedback.html", "Góp ý", "message-square"],
  ],
  student: [
    ["student-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["student-problem-list.html", "Bài tập", "list-checks"],
    ["student-code-editor.html", "IDE", "code-2"],
    ["student-code-explain.html", "Giải thích code", "book-open"],
    ["profile.html", "Hồ sơ", "user"],
  ],
  lecturer: [
    ["teacher-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["teacher-problem-manage.html", "Quản lý bài tập", "folder-kanban"],
    ["teacher-test-case-build.html", "Bộ test", "list-checks"],
    ["teacher-grading.html", "Chấm bài", "clipboard-check"],
    ["teacher-analysis.html", "Phân tích", "chart-no-axes-column"],
  ],
  admin: [
    ["admin-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["admin-user-management.html", "Người dùng", "users"],
    ["admin-problem-config.html", "Cấu hình", "settings"],
  ],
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

function renderNavbar(role) {
  const nav = document.getElementById("nav-links");
  if (!nav) return;
  const routes = NAV_ROUTES[role] || NAV_ROUTES.student;
  nav.innerHTML = routes
    .map(
      ([url, label, icon]) => `
        <a href="${url}" class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors hover:text-slate-900">
          <i data-lucide="${icon}" class="w-4 h-4"></i><span>${label}</span>
        </a>
      `,
    )
    .join("");
}

function hydrateNotifications() {
  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  const list = document.getElementById("notifications-list");
  if (list && Array.isArray(db.submissions)) {
    list.innerHTML = db.submissions
      .slice(0, 3)
      .map(
        (s) => `
          <article class="bg-white border rounded-xl p-4 text-sm">
            <strong>${escapeHtml(s.assignmentTitle)}</strong>
            <p class="text-slate-600 mt-1">${escapeHtml(s.studentName)} · ${escapeHtml(s.status)} · ${escapeHtml(s.time)}</p>
          </article>
        `,
      )
      .join("");
  }
}

function bindEvents(role) {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = role;
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
}

function boot() {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  renderNavbar(role);
  hydrateNotifications();
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
