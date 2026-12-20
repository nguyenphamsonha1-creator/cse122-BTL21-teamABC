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
        <a href="${url}" class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors ${url === activeUrl ? "tab-active" : "hover:text-slate-900"}">
          <i data-lucide="${icon}" class="w-4 h-4"></i><span>${label}</span>
        </a>
      `,
    )
    .join("");
}

export const PAGE_NAV_GROUPS = {
  visitor: [
    { href: "visitor-problem-overview.html", page: "visitor-overview", label: "Tổng quan bài tập" },
    { href: "visitor-problem-statements.html", page: "visitor-statements", label: "Đề bài mẫu" },
    { href: "visitor-topic-feedback.html", page: "visitor-feedback", label: "Góp ý chủ đề" },
  ],
  student: [
    { href: "student-today.html", page: "student-today", label: "Hôm nay" },
    { href: "student-learning-path.html", page: "student-learning-path", label: "Bài giảng" },
    { href: "student-problem-list.html", page: "student-problems", label: "Luyện tập", group: "practice" },
    { href: "student-game.html", page: "student-game", label: "Trò chơi ôn luyện" },
    { href: "student-attendance.html", page: "student-attendance", label: "Điểm danh" },
  ],
  teacher: [
    { href: "teacher-problem-manage.html", page: "teacher-problems", label: "Bài tập & nội dung", group: "content" },
    { href: "teacher-attendance.html", page: "teacher-attendance", label: "Điểm danh" },
    { href: "teacher-grading.html", page: "teacher-grading", label: "Chấm bài" },
    { href: "teacher-dashboard.html", page: "teacher-dashboard", label: "Bảng điều khiển & phân tích" },
  ],
  admin: [
    { href: "admin-dashboard.html", page: "admin-dashboard", label: "Bảng điều khiển Admin" },
    { href: "admin-user-management.html", page: "admin-users", label: "Quản lý người dùng" },
    { href: "admin-problem-config.html", page: "admin-config", label: "Cấu hình hệ thống" },
  ],
};

export const STUDENT_TAB_GROUPS = {
  practice: {
    label: "Luyện tập",
    pages: ["student-problems", "student-editor", "student-results"],
    items: [
      { href: "student-problem-list.html", page: "student-problems", label: "📋 Danh sách bài tập" },
      { href: "student-test-result.html", page: "student-results", label: "🧪 Kết quả test" },
    ],
  },
};

export const TEACHER_TAB_GROUPS = {
  content: {
    label: "Bài tập & nội dung",
    pages: ["teacher-problems", "teacher-tests", "teacher-quiz-bank"],
    items: [
      { href: "teacher-problem-manage.html", page: "teacher-problems", label: "📋 Quản lý bài tập" },
      { href: "teacher-test-case-build.html", page: "teacher-tests", label: "🧪 Cấu hình bộ test" },
      { href: "teacher-quiz-bank.html", page: "teacher-quiz-bank", label: "📝 Ngân hàng câu hỏi" },
    ],
  },
};

export function groupForPage(groups, pageId) {
  let found = null;
  Object.keys(groups).some((key) => {
    if (groups[key].pages.indexOf(pageId) !== -1) {
      found = key;
      return true;
    }
    return false;
  });
  return found;
}

export function studentGroupForPage(pageId) {
  return groupForPage(STUDENT_TAB_GROUPS, pageId);
}

export function teacherGroupForPage(pageId) {
  return groupForPage(TEACHER_TAB_GROUPS, pageId);
}

function escapeNav(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Render the role-based sub navigation bar used by the shared page shell.
 * @param {string} roleGroup
 * @param {string} pageId
 * @returns {string}
 */
export function renderRoleSubnav(roleGroup, pageId) {
  const groupItems = PAGE_NAV_GROUPS[roleGroup] || PAGE_NAV_GROUPS.student;
  const groupLabel =
    roleGroup === "visitor" ? "Khách"
      : roleGroup === "teacher" ? "Giảng viên"
      : roleGroup === "admin" ? "Quản trị"
      : "Sinh viên";

  let html =
    '<div class="subnav-inner">' +
      '<span class="subnav-label">' + escapeNav(groupLabel) + ':</span>' +
      groupItems.map((item) => {
        const active =
          pageId === item.page ||
          (item.group && (studentGroupForPage(pageId) === item.group || teacherGroupForPage(pageId) === item.group)) ||
          (item.page === "student-learning-path" && ["student-explain", "student-quiz"].indexOf(pageId) !== -1);
        return '<a class="subnav-pill' + (active ? " is-active" : "") + '" href="' + item.href + '">' + escapeNav(item.label) + "</a>";
      }).join("") +
      '<span style="flex:1"></span>' +
      '<a class="subnav-pill' + (pageId === "help" ? " is-active" : "") + '" href="help.html">Hướng dẫn</a>' +
      '<a class="subnav-pill' + (pageId === "profile" ? " is-active" : "") + '" href="profile.html">Hồ sơ</a>' +
      '<a class="subnav-pill' + (pageId === "settings" ? " is-active" : "") + '" href="settings.html">Cài đặt</a>' +
    "</div>";

  const studentGroup = roleGroup === "student" ? studentGroupForPage(pageId) : null;
  const teacherGroup = roleGroup === "teacher" ? teacherGroupForPage(pageId) : null;
  const activeGroup = studentGroup
    ? STUDENT_TAB_GROUPS[studentGroup]
    : teacherGroup
      ? TEACHER_TAB_GROUPS[teacherGroup]
      : null;

  if (activeGroup) {
    html +=
      '<div class="subnav-inner subnav-secondary">' +
        '<span class="subnav-label">' + escapeNav(activeGroup.label) + ':</span>' +
        activeGroup.items.map((item) => {
          const childActive =
            pageId === item.page ||
            (item.page === "student-problems" && pageId === "student-editor");
          return '<a class="subnav-pill subnav-pill-sm' + (childActive ? " is-active" : "") + '" href="' + item.href + '">' + escapeNav(item.label) + "</a>";
        }).join("") +
      "</div>";
  }

  return html;
}
