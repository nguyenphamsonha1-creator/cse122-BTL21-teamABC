import { ACTIVE_ROLE_KEY, bindRoleAndLogoutEvents } from "../lib/auth.js";
import { db } from "../lib/db.js";

const READ_NOTIFICATIONS_KEY = "codeskill_read_notifications_v1";

/** Student menu — same order and labels as the demo web. */
export const STUDENT_MENU = [
  { href: "student-courses.html", label: "🎓 Chọn môn" },
  { href: "student-today.html", label: "Hôm nay" },
  {
    href: "student-learning-path.html",
    label: "Bài giảng",
    also: ["student-code-explain.html", "student-lesson.html", "student-quiz.html"],
  },
  {
    href: "student-problem-list.html",
    label: "Luyện tập",
    group: "practice",
    children: [
      { href: "student-problem-list.html", label: "📋 Danh sách bài tập" },
      { href: "student-code-editor.html", label: "🖥 IDE" },
      { href: "student-test-result.html", label: "🧪 Kết quả test" },
    ],
  },
  { href: "student-game.html", label: "Trò chơi ôn luyện" },
  { href: "student-attendance.html", label: "Điểm danh" },
];

/** Right-aligned menu items — same as the demo web. */
export const STUDENT_MENU_END = [
  { href: "help.html", label: "Hướng dẫn" },
  { href: "profile.html", label: "Hồ sơ" },
  { href: "settings.html", label: "Cài đặt" },
];

function menuItemActive(item, activeUrl) {
  if (item.href && (item.href === activeUrl || (item.also || []).includes(activeUrl))) {
    return true;
  }
  return (item.children || []).some((child) => child.href === activeUrl);
}

function studentUser() {
  return (db.users || []).find((user) => user.role === "student") || { name: "Sinh viên", streak: 0 };
}

function initialsOf(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  return words
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function unreadNotificationsCount(user) {
  let readIds = [];
  try {
    readIds = JSON.parse(localStorage.getItem(READ_NOTIFICATIONS_KEY) || "[]");
  } catch (e) {
    readIds = [];
  }
  return (db.notifications || []).filter((item) => {
    const forStudent = item.audience === "all" || item.audience === user.majorClass;
    return forStudent && !readIds.includes(item.id);
  }).length;
}

/**
 * Build the demo-like sub-navigation for the student role.
 * @param {string} [activeUrl=""]
 * @returns {string}
 */
export function buildStudentSubnav(activeUrl = "") {
  const pill = (item, active) =>
    `<a class="cs-subnav-pill${active ? " is-active" : ""}" href="${item.href}"${active ? ' aria-current="page"' : ""}>${item.label}</a>`;

  const mainHtml = STUDENT_MENU.map((item) => pill(item, menuItemActive(item, activeUrl))).join("");
  const endHtml = STUDENT_MENU_END.map((item) => pill(item, item.href === activeUrl)).join("");

  let html =
    '<div class="cs-subnav-inner">' +
    '<span class="cs-subnav-label">Sinh viên:</span>' +
    mainHtml +
    '<span class="cs-subnav-spacer"></span>' +
    endHtml +
    "</div>";

  const practice = STUDENT_MENU.find((item) => item.group === "practice");
  if (practice && practice.children.some((child) => child.href === activeUrl)) {
    const childrenHtml = practice.children
      .map(
        (child) =>
          `<a class="cs-subnav-pill cs-subnav-pill-sm${child.href === activeUrl ? " is-active" : ""}" href="${child.href}"${child.href === activeUrl ? ' aria-current="page"' : ""}>${child.label}</a>`,
      )
      .join("");
    html +=
      '<div class="cs-subnav-inner cs-subnav-secondary">' +
      '<span class="cs-subnav-label">Luyện tập:</span>' +
      childrenHtml +
      "</div>";
  }
  return html;
}

function renderStudentSubnav(role, activeUrl) {
  const existing = document.getElementById("student-subnav");
  if (role !== "student") {
    existing?.remove();
    return;
  }
  const anchor = document.getElementById("navbar") || document.getElementById("nav-links");
  if (!anchor) return;
  let subnav = existing;
  if (!subnav) {
    subnav = document.createElement("nav");
    subnav.id = "student-subnav";
    subnav.setAttribute("aria-label", "Điều hướng sinh viên");
    anchor.insertAdjacentElement("afterend", subnav);
  }
  subnav.className = "cs-subnav";
  subnav.innerHTML = buildStudentSubnav(activeUrl);
}

function renderStudentTopbar(navbar, activeUrl) {
  const user = studentUser();
  const unread = unreadNotificationsCount(user);
  navbar.className = "cs-topbar sticky-top top-0 cs-z-40";
  navbar.innerHTML = `
    <div class="cs-topbar-inner">
      <a href="index.html" class="cs-brand" title="Về trang tổng quan">
        <span class="cs-brand-mark">&lt;/&gt;</span>
        <span class="cs-brand-name">Codeskill</span>
        <span class="cs-brand-tag">LMS Lập trình</span>
      </a>
      <div class="cs-top-actions">
        <span class="cs-pill-streak" title="Chuỗi ngày học liên tiếp">🔥 ${user.streak || 0} ngày</span>
        <select id="role-switcher" title="Chuyển vai trò demo" class="cs-role-select">
          <option value="student" selected>Vai trò: Sinh viên</option>
          <option value="lecturer">Vai trò: Giảng viên</option>
          <option value="guest">Vai trò: Khách</option>
          <option value="admin">Vai trò: Quản trị viên</option>
        </select>
        <a class="cs-icon-link" href="student-notifications.html" title="Thông báo" aria-label="Thông báo">🔔${
          unread ? '<span class="cs-badge-dot"></span>' : ""
        }</a>
        <a class="cs-icon-link cs-icon-avatar" href="profile.html" title="Hồ sơ (${user.name})" aria-label="Hồ sơ">${initialsOf(user.name)}</a>
        <a class="cs-icon-link" href="settings.html" title="Cài đặt" aria-label="Cài đặt">⚙</a>
        <button id="logout-btn" type="button" class="cs-logout-btn">Thoát</button>
      </div>
    </div>
  `;
  renderStudentSubnav("student", activeUrl);
}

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
  const navbar = document.getElementById("navbar");
  if (role === "student" && navbar) {
    renderStudentTopbar(navbar, activeUrl);
    return;
  }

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

  if (navbar) {
    navbar.className = "bg-body border-bottom border-subtle sticky-top top-0 cs-z-40";
    navbar.innerHTML = `
    <div class="cs-max-w-7xl mx-auto px-5 d-flex align-items-center justify-content-between ${lecturer ? "flex-wrap gap-2 py-2" : "cs-h-16 gap-5"}">
      <a href="index.html" class="d-flex align-items-center gap-4 cs-fg-inherit text-decoration-none">
        <span class="cs-w-9 cs-h-9 rounded bg-primary fg-white d-flex align-items-center justify-content-center fw-bold text-lg">&lt;/&gt;</span>
        <span><strong class="cs-fw-800 text-lg cs-tracking-tight">Codeskill</strong><small class="d-none sm:d-inline-block ms-3 text-xs px-3 py-1 rounded-pill bg-subtle-primary fg-emphasis-primary fw-medium">LMS Lập trình</small></span>
      </a>
      <nav id="nav-links" aria-label="${lecturer ? "Điều hướng giảng viên" : "Điều hướng chính"}" class="nav-links d-flex align-items-center gap-1 overflow-x-auto text-sm fg-3 ${lecturer ? "cs-lecturer-nav" : "sm:gap-4"}">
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
    renderStudentSubnav(role, activeUrl);
    return;
  }

  const nav = document.getElementById("nav-links");
  if (!nav) return;
  nav.innerHTML = linksHtml;
  renderStudentSubnav(role, activeUrl);
}

export function initLecturerNavigation(activeUrl) {
  localStorage.setItem(ACTIVE_ROLE_KEY, "lecturer");
  renderNavbar("lecturer", activeUrl);
  bindRoleAndLogoutEvents("lecturer");
}
