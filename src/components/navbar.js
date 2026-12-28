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
 * Render the shared header navbar and role-based navigation links into `#navbar`
 * (or `#nav-links` if `#navbar` is absent).
 * @param {string} role
 * @param {string} [activeUrl=""]
 */
export function renderNavbar(role, activeUrl = "") {
  const routes = NAV_ROUTES[role] || NAV_ROUTES.student;
  const linksHtml = routes
    .map(
      ([url, label, icon]) => `
        <a href="${url}" ${url === activeUrl ? 'aria-current="page" ' : ""}class="px-4 py-5 d-flex align-items-center gap-2 text-nowrap cs-transition ${url === activeUrl ? "tab-active" : "cs-hover-fg-gray-900"}">
          <i data-lucide="${icon}" class="cs-w-4 cs-h-4"></i><span>${label}</span>
        </a>
      `,
    )
    .join("");

  const lecturer = role === "lecturer";
  const selected = (value) => (role === value ? " selected" : "");

  const navbar = document.getElementById("navbar");
  if (navbar) {
    navbar.className = "bg-body border-bottom border-subtle sticky-top top-0 cs-z-40";
    navbar.innerHTML = `
    <div class="cs-max-w-7xl mx-auto px-5 d-flex align-items-center justify-content-between ${lecturer ? "flex-wrap gap-2 py-2" : "cs-h-16 gap-5"}">
      <a href="index.html" class="d-flex align-items-center gap-4 cs-fg-inherit text-decoration-none">
        <span class="cs-w-9 cs-h-9 rounded bg-primary fg-white d-flex align-items-center justify-content-center fw-bold text-lg">&lt;/&gt;</span>
        <span><strong class="cs-fw-800 text-lg cs-tracking-tight">Codeskill</strong><small class="d-none sm:d-inline-block ms-3 text-xs px-3 py-1 rounded-pill bg-subtle-primary fg-emphasis-primary fw-medium">LMS Lập trình</small></span>
      </a>
      <nav id="nav-links" aria-label="${lecturer ? "Điều hướng giảng viên" : "Điều hướng chính"}" class="nav-links d-flex align-items-center gap-1 overflow-x-auto text-sm fg-3 ${lecturer ? "order-3 order-xl-0 w-100 flex-xl-grow-1" : "sm:gap-4"}">
        ${linksHtml}
      </nav>
      <div class="d-flex align-items-center gap-3">
        <select id="role-switcher" title="Chuyển vai trò demo" class="text-xs border cs-border-gray-300 rounded px-3 py-2 cs-bg-gray-050 fw-medium fg-2">
          <option value="student"${selected("student")}>Vai trò: Sinh viên</option>
          <option value="lecturer"${selected("lecturer")}>Vai trò: Giảng viên</option>
          <option value="guest"${selected("guest")}>Vai trò: Khách</option>
          <option value="admin"${selected("admin")}>Vai trò: Quản trị viên</option>
        </select>
        <button id="logout-btn" type="button" class="text-xs px-4 py-2 rounded border border-subtle cs-hover-bg-gray-100 fg-3">Thoát</button>
      </div>
    </div>
  `;
    const roleSwitcher = document.getElementById("role-switcher");
    if (roleSwitcher && role) {
      roleSwitcher.value = role;
    }
    return;
  }

  const nav = document.getElementById("nav-links");
  if (!nav) return;
  nav.innerHTML = linksHtml;
}

export function initLecturerNavigation(activeUrl) {
  localStorage.setItem(ACTIVE_ROLE_KEY, "lecturer");
  renderNavbar("lecturer", activeUrl);
  bindRoleAndLogoutEvents("lecturer");
}
