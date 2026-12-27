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
        <a href="${url}" class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors ${url === activeUrl ? "tab-active" : "hover:text-slate-900"}">
          <i data-lucide="${icon}" class="w-4 h-4"></i><span>${label}</span>
        </a>
      `,
    )
    .join("");

  const navbar = document.getElementById("navbar");
  if (navbar) {
    navbar.className = "bg-white border-b border-slate-200 sticky top-0 z-40";
    navbar.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
      <a href="index.html" class="flex items-center gap-3 text-inherit no-underline">
        <span class="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-lg">&lt;/&gt;</span>
        <span><strong class="font-extrabold text-lg tracking-tight">Codeskill</strong><small class="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium">LMS Lập trình</small></span>
      </a>
      <nav id="nav-links" class="nav-links flex items-center gap-1 sm:gap-4 overflow-x-auto text-sm text-slate-600">
        ${linksHtml}
      </nav>
      <div class="flex items-center gap-2">
        <select id="role-switcher" title="Chuyển vai trò demo" class="text-xs border border-slate-300 rounded-lg px-2 py-1.5 bg-slate-50 font-medium text-slate-700">
          <option value="student">Vai trò: Sinh viên</option>
          <option value="lecturer">Vai trò: Giảng viên</option>
          <option value="guest">Vai trò: Khách</option>
          <option value="admin">Vai trò: Quản trị viên</option>
        </select>
        <button id="logout-btn" type="button" class="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600">Thoát</button>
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
