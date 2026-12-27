import { ACTIVE_ROLE_KEY, bindRoleAndLogoutEvents } from "../lib/auth.js";

export const NAV_ROUTES = {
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
    ["profile.html", "Hồ sơ", "user"],
    ["notifications.html", "Thông báo", "bell"],
    ["settings.html", "Cài đặt", "settings"],
  ],
  admin: [
    ["admin-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["admin-user-management.html", "Người dùng", "users"],
    ["admin-problem-config.html", "Cấu hình", "settings"],
  ],
};

/**
 * Render role-based navigation links into `#nav-links`.
 * @param {string} role
 * @param {string} [activeUrl=""]
 */
export function renderNavbar(role, activeUrl = "") {
  const nav = document.getElementById("nav-links");
  if (!nav) return;
  const routes = NAV_ROUTES[role] || NAV_ROUTES.student;
  nav.innerHTML = routes
    .map(
      ([url, label, icon]) => `
        <a href="${url}" ${url === activeUrl ? 'aria-current="page" ' : ""}class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors ${url === activeUrl ? "tab-active" : "hover:text-slate-900"}">
          <i data-lucide="${icon}" class="w-4 h-4"></i><span>${label}</span>
        </a>
      `,
    )
    .join("");
}

export function initLecturerNavigation(activeUrl) {
  localStorage.setItem(ACTIVE_ROLE_KEY, "lecturer");
  renderNavbar("lecturer", activeUrl);
  bindRoleAndLogoutEvents("lecturer");
}
