import {
  ACTIVE_ROLE_KEY,
  bindRoleAndLogoutEvents,
  getRoleLabel,
  isRealLogin,
  requireRole,
} from "../lib/auth.js";
import { resolveActiveUser } from "../lib/submission.js";
import { loadSession } from "../lib/session.js";
import { fetchUsers } from "../lib/data/users.js";
import { fetchNotifications } from "../lib/data/notifications.js";
import { escapeHtml, safeCreateIcons } from "../lib/ui.js";

const READ_NOTIFICATIONS_KEY = "codeskill_read_notifications_v1";

/** Student main navigation — same layout as the reference UI (top bar items). */
export const STUDENT_MENU = [
  { href: "student-today.html", label: "Hôm nay", icon: "home" },
  {
    href: "student-learning-path.html",
    label: "Giáo trình",
    icon: "book-open",
    also: ["student-lesson.html", "student-code-explain.html"],
  },
  {
    href: "student-problem-list.html",
    label: "Bài tập",
    icon: "code-2",
    also: ["student-test-result.html"],
  },
  { href: "student-code-editor.html", label: "IDE", icon: "terminal" },
  { href: "student-test-result.html", label: "Điểm", icon: "bar-chart-3" },
];

/** Student "Khác" dropdown — only pages that already exist in this app. */
export const STUDENT_MORE_MENU = [
  { href: "student-courses.html", label: "Chọn lớp", icon: "graduation-cap" },
  { href: "student-quiz.html", label: "Trắc nghiệm", icon: "clipboard-check" },
  { href: "student-game.html", label: "Trò chơi ôn luyện", icon: "gamepad-2" },
  { href: "student-attendance.html", label: "Điểm danh", icon: "calendar-check" },
  { href: "notifications.html", label: "Thông báo", icon: "bell", badge: "unread" },
  { href: "help.html", label: "Hướng dẫn sử dụng", icon: "circle-help" },
];

/** Kept for compatibility with older imports. */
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

/** Nhãn tạm cho avatar (chỉ dùng khi API chưa tải xong hoặc lỗi). */
function userOfRole(role) {
  if (role === "guest") {
    return { name: "Khách", isGuest: true, streak: 0 };
  }
  return { name: getRoleLabel(role), streak: 0 };
}

/**
 * Người dùng thật của vai trò đang xem, lấy từ API (/users) theo session
 * đăng nhập (P4.9). Lỗi/chưa có dữ liệu thì trả về null để giữ nhãn tạm.
 * @param {string} role
 * @returns {Promise<Record<string, any> | null>}
 */
async function fetchUserForRole(role) {
  if (role === "guest") return null;
  try {
    const users = await fetchUsers();
    return resolveActiveUser(users, loadSession(), role) || null;
  } catch {
    return null;
  }
}

/**
 * Đếm thông báo chưa đọc từ API (P4.9): lọc theo audience phía client,
 * so với id đã đọc lưu ở localStorage. Lỗi thì coi như 0.
 * @param {Record<string, any>} user
 */
async function unreadNotificationsCount(user) {
  try {
    const notifications = await fetchNotifications();
    const readIds = getReadNotificationIds();
    return countUnreadNotifications(notifications, user, readIds);
  } catch {
    return 0;
  }
}

function getReadNotificationIds() {
  try {
    const parsed = JSON.parse(
      (typeof localStorage !== "undefined" ? localStorage.getItem(READ_NOTIFICATIONS_KEY) : null) || "[]",
    );
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function countUnreadNotifications(notifications, user, readIds) {
  return (Array.isArray(notifications) ? notifications : []).filter((item) => {
    const forUser = !item.audience || item.audience === "all" || item.audience === user?.majorClass;
    return forUser && !readIds.includes(item.id);
  }).length;
}

const GUEST_AVATAR_SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 12.2a4.4 4.4 0 1 0-4.4-4.4 4.4 4.4 0 0 0 4.4 4.4Zm0 2.2c-4.42 0-8 2.02-8 4.5v1.1h16v-1.1c0-2.48-3.58-4.5-8-4.5Z"/></svg>';

function initialsOf(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  return words
    .slice(-2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

/**
 * Build the student top-bar main links.
 * @param {string} [activeUrl=""]
 * @returns {string}
 */
export function buildStudentNav(activeUrl = "") {
  return STUDENT_MENU.map((item) => {
    const active = menuItemActive(item, activeUrl);
    return `<a href="${item.href}" class="cs-top-link${active ? " is-active" : ""}"${active ? ' aria-current="page"' : ""}><i data-lucide="${item.icon}"></i><span>${item.label}</span></a>`;
  }).join("");
}

/**
 * Build the "Khác" dropdown items.
 * @param {string} [activeUrl=""]
 * @param {number} [unread=0]
 * @returns {string}
 */
export function buildStudentMoreMenu(activeUrl = "", unread = 0) {
  return STUDENT_MORE_MENU.map((item) => {
    const active = item.href === activeUrl;
    const badge =
      item.badge === "unread" && unread > 0 ? `<span class="cs-badge">${unread}</span>` : "";
    return `<a href="${item.href}" class="cs-more-item${active ? " is-active" : ""}"${active ? ' aria-current="page"' : ""} role="menuitem"><i data-lucide="${item.icon}"></i><span>${item.label}</span>${badge}</a>`;
  }).join("");
}

/** Kept for compatibility with older imports. */
export function buildStudentSubnav(activeUrl = "") {
  return `<div class="cs-subnav-inner">${buildStudentNav(activeUrl)}</div>`;
}

function closeStudentMenus(except) {
  const isSidebarMode = window.matchMedia?.("(max-width: 1199px)")?.matches;
  document.querySelectorAll("#navbar details.cs-more, #navbar details.cs-user").forEach((details) => {
    if (details === except) return;
    if (isSidebarMode && details.classList.contains("cs-more")) return;
    details.open = false;
  });
}

function setStudentSidebarOpen(navbar, open) {
  const isOpen = Boolean(open);
  navbar.classList.toggle("is-sidebar-open", isOpen);
  const toggle = navbar.querySelector("#student-sidebar-toggle");
  if (toggle) toggle.setAttribute("aria-expanded", String(isOpen));
  const backdrop = navbar.querySelector("#student-sidebar-backdrop");
  if (backdrop) backdrop.hidden = !isOpen;
}

let topbarRenderToken = 0;
let mobileQueryCleanup = null;

function renderTopbar(
  navbar,
  role,
  activeUrl,
  { user: providedUser = null, unread = 0, fetchRemote = true } = {},
) {
  const user = providedUser || userOfRole(role);
  const moreItems = moreMenuItemsFor(role, activeUrl, unread);
  const moreActive = moreItems.includes(`href="${activeUrl}"`);
  const mainLinks =
    role === "student" ? buildStudentNav(activeUrl) : buildTopbarNav(role, activeUrl);

  navbar.className = "cs-topbar sticky-top top-0 cs-z-40";
  navbar.innerHTML = `
    <div class="cs-topbar-inner">
      <button id="student-sidebar-toggle" type="button" class="cs-menu-toggle" aria-label="Mở menu điều hướng" aria-expanded="false" aria-controls="student-sidebar">
        <i data-lucide="menu"></i>
      </button>
      <a href="index.html" class="cs-brand" title="Về trang tổng quan">
        <span class="cs-brand-mark">&lt;/&gt;</span>
        <span class="cs-brand-name">Codeskill</span>
      </a>
      <div id="student-sidebar-backdrop" class="cs-sidebar-backdrop" hidden></div>
      <nav id="student-sidebar" class="cs-top-nav" aria-label="Điều hướng chính">
        <div class="cs-sidebar-head">
          <span class="cs-brand-name">Menu ${escapeHtml(getRoleLabel(role).toLowerCase())}</span>
          <button id="student-sidebar-close" type="button" class="cs-menu-toggle" aria-label="Đóng menu điều hướng">
            <i data-lucide="x"></i>
          </button>
        </div>
        <div class="cs-nav-group" role="group" aria-label="Điều hướng chính">
          ${role === "student" ? `<span class="cs-nav-section-label">Học tập</span>` : ""}
          ${mainLinks}
        </div>
        ${
          moreItems
            ? `<details class="cs-more">
          <summary class="cs-top-link${moreActive ? " is-active" : ""}">
            <i data-lucide="layout-grid"></i><span>Khác</span>
            ${unread > 0 ? `<span class="cs-badge">${unread}</span>` : ""}
            <i data-lucide="chevron-down" class="cs-chevron"></i>
          </summary>
          <div class="cs-more-menu" role="menu" aria-label="Khác">
            <span class="cs-nav-section-label">Khác</span>
            ${moreItems}
          </div>
        </details>`
            : ""
        }
      </nav>
      <div class="cs-top-right">
        ${
          isRealLogin() || role === "guest"
            ? `<span id="role-badge" class="cs-role-pill" aria-label="Vai trò hiện tại">${escapeHtml(getRoleLabel(role))}</span>`
            : `<select id="role-switcher" title="Chuyển vai trò demo" class="cs-role-pill">
          <option value="student"${role === "student" ? " selected" : ""}>Sinh viên</option>
          <option value="lecturer"${role === "lecturer" ? " selected" : ""}>Giảng viên</option>
          <option value="guest"${role === "guest" ? " selected" : ""}>Khách</option>
          <option value="admin"${role === "admin" ? " selected" : ""}>Quản trị viên</option>
        </select>`
        }
        <details class="cs-user">
          <summary class="cs-user-summary">
            ${
              user.isGuest
                ? `<span class="cs-avatar cs-avatar--guest" aria-hidden="true">${GUEST_AVATAR_SVG}</span>`
                : `<span class="cs-avatar">${initialsOf(user.name)}</span>`
            }
            <span class="cs-user-name">${escapeHtml(user.name)}</span>
            <i data-lucide="chevron-down" class="cs-chevron"></i>
          </summary>
          <div class="cs-user-menu" role="menu" aria-label="Tài khoản">
            ${
              user.isGuest
                ? ""
                : `<a href="profile.html" class="cs-more-item" role="menuitem"><i data-lucide="user"></i><span>Hồ sơ</span></a>
            <a href="settings.html" class="cs-more-item" role="menuitem"><i data-lucide="settings"></i><span>Cài đặt</span></a>`
            }
            <button id="logout-btn" type="button" class="cs-more-item cs-logout-item" role="menuitem"><i data-lucide="log-out"></i><span>Thoát</span></button>
          </div>
        </details>
      </div>
    </div>
  `;

  navbar.querySelector("#student-sidebar-toggle")?.addEventListener("click", () => {
    setStudentSidebarOpen(navbar, !navbar.classList.contains("is-sidebar-open"));
  });
  navbar.querySelector("#student-sidebar-close")?.addEventListener("click", () => {
    setStudentSidebarOpen(navbar, false);
  });
  navbar.querySelector("#student-sidebar-backdrop")?.addEventListener("click", () => {
    setStudentSidebarOpen(navbar, false);
  });
  navbar.querySelector("#student-sidebar")?.addEventListener("click", (event) => {
    if (event.target.closest("a[href]")) {
      setStudentSidebarOpen(navbar, false);
    }
  });
  navbar.querySelectorAll("details.cs-more, details.cs-user").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (details.open) closeStudentMenus(details);
    });
  });
  if (mobileQueryCleanup) {
    mobileQueryCleanup();
    mobileQueryCleanup = null;
  }
  const moreDetails = navbar.querySelector("details.cs-more");
  const mobileQuery = window.matchMedia?.("(max-width: 1199px)");
  if (moreDetails && mobileQuery) {
    const syncMoreOpen = () => {
      moreDetails.open = mobileQuery.matches;
    };
    syncMoreOpen();
    mobileQuery.addEventListener?.("change", syncMoreOpen);
    mobileQueryCleanup = () => mobileQuery.removeEventListener?.("change", syncMoreOpen);
  }
  if (!navbar.dataset.menuBound) {
    navbar.dataset.menuBound = "1";
    document.addEventListener("click", (event) => {
      if (!event.target.closest("#navbar details.cs-more, #navbar details.cs-user")) {
        closeStudentMenus(null);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeStudentMenus(null);
        setStudentSidebarOpen(navbar, false);
      }
    });
  }
  bindRoleAndLogoutEvents(role);

  if (fetchRemote && role !== "guest") {
    const token = ++topbarRenderToken;
    hydrateTopbarFromApi(navbar, role, activeUrl, user, token);
  }
}

async function hydrateTopbarFromApi(navbar, role, activeUrl, fallbackUser, token) {
  const apiUser = await fetchUserForRole(role);
  if (token !== topbarRenderToken || !navbar.isConnected) return;

  const activeUser = apiUser || fallbackUser;
  const unread = role === "student" ? await unreadNotificationsCount(activeUser) : 0;
  if (token !== topbarRenderToken || !navbar.isConnected) return;

  if (!apiUser && unread === 0) return;
  renderTopbar(navbar, role, activeUrl, {
    user: activeUser,
    unread,
    fetchRemote: false,
  });
  safeCreateIcons();
}

/**
 * Link chính trên topbar cho vai trò không phải sinh viên (dùng NAV_ROUTES).
 * Bỏ qua các trang dùng chung (đã nằm trong dropdown tài khoản hoặc menu user).
 * @param {string} role
 * @param {string} [activeUrl=""]
 * @returns {string}
 */
const SHARED_PAGE_LINKS = ["profile.html", "notifications.html", "settings.html"];

function buildTopbarNav(role, activeUrl = "") {
  const routes = NAV_ROUTES[role] || NAV_ROUTES.student;
  return routes
    .filter(([href]) => !SHARED_PAGE_LINKS.includes(href))
    .map(
      ([href, label, icon]) =>
        `<a href="${href}" class="cs-top-link${href === activeUrl ? " is-active" : ""}"${href === activeUrl ? ' aria-current="page"' : ""}><i data-lucide="${icon}"></i><span>${label}</span></a>`,
    )
    .join("");
}

/**
 * Các mục dropdown "Khác" theo vai trò.
 * Sinh viên dùng STUDENT_MORE_MENU; vai trò khác chỉ còn các trang dùng chung.
 * @param {string} role
 * @param {string} activeUrl
 * @param {number} unread
 * @returns {string}
 */
function moreMenuItemsFor(role, activeUrl = "", unread = 0) {
  if (role === "student") return buildStudentMoreMenu(activeUrl, unread);
  if (role === "guest") return "";
  const common = [
    { href: "profile.html", label: "Hồ sơ", icon: "user" },
    { href: "notifications.html", label: "Thông báo", icon: "bell" },
    { href: "settings.html", label: "Cài đặt", icon: "settings" },
    { href: "help.html", label: "Hướng dẫn", icon: "circle-help" },
  ];
  return common
    .map(
      (item) =>
        `<a href="${item.href}" class="cs-more-item${item.href === activeUrl ? " is-active" : ""}"${item.href === activeUrl ? ' aria-current="page"' : ""} role="menuitem"><i data-lucide="${item.icon}"></i><span>${item.label}</span></a>`,
    )
    .join("");
}

export const NAV_ROUTES = {
  guest: [
    ["visitor-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["visitor-problem-statements.html", "Đề bài mẫu", "book-open"],
    ["visitor-topic-feedback.html", "Góp ý", "message-square"],
    ["help.html", "Hướng dẫn", "circle-help"],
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
/**
 * Render the shared top-bar layout (same design for every role) into `#navbar`
 * (or `#nav-links` if `#navbar` is absent).
 * @param {string} role
 * @param {string} [activeUrl=""]
 */
export function renderNavbar(role, activeUrl = "") {
  const navbar = document.getElementById("navbar");
  if (!navbar) {
    renderLegacyNav(role, activeUrl);
    return;
  }
  renderTopbar(navbar, role, activeUrl);
}

function renderLegacyNav(role, activeUrl) {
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

  const nav = document.getElementById("nav-links");
  if (!nav) return;
  nav.innerHTML = linksHtml;
}

export function initLecturerNavigation(activeUrl) {
  if (!requireRole(["lecturer"])) return false;
  renderNavbar("lecturer", activeUrl);
  bindRoleAndLogoutEvents("lecturer");
  return true;
}
