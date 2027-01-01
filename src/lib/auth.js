import { loadSession, saveSession } from "./session.js";

export const ACTIVE_ROLE_KEY = "codeskill_active_role";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Determine a user's role strictly from the school email domain.
 * Never matches substrings (prevents spoofing like myadmin@gmail.com or ngv@sv.edu.vn).
 * @param {string} email
 * @returns {"student"|"lecturer"|"admin"|null}
 */
export function roleFromEmailDomain(email) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(normalized)) return null;
  if (normalized === "admin@edu.vn") return "admin";
  if (normalized.endsWith("@gv.edu.vn")) return "lecturer";
  if (normalized.endsWith("@sv.edu.vn")) return "student";
  return null;
}

/**
 * Authenticate a user against the mock user list using exact email, valid domain, and password.
 * @param {Array<Record<string, any>>} users
 * @param {string} email
 * @param {string} password
 * @returns {{ ok: boolean, user?: Record<string, any>, error?: string }}
 */
export function authenticateUser(users = [], email = "", password = "") {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const domainRole = roleFromEmailDomain(normalizedEmail);
  if (!domainRole) {
    return {
      ok: false,
      error: "Email phải thuộc domain trường (@sv.edu.vn, @gv.edu.vn) hoặc admin@edu.vn.",
    };
  }
  if (!password || typeof password !== "string") {
    return { ok: false, error: "Vui lòng nhập mật khẩu." };
  }
  const list = Array.isArray(users) ? users : [];
  const user = list.find((u) => String(u.email || "").toLowerCase() === normalizedEmail);
  if (!user) {
    return { ok: false, error: "Email hoặc mật khẩu không đúng." };
  }
  if (user.disabled) {
    return {
      ok: false,
      error: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.",
    };
  }
  if (user.password !== password) {
    return { ok: false, error: "Email hoặc mật khẩu không đúng." };
  }
  if (user.role !== domainRole) {
    return { ok: false, error: "Vai trò tài khoản không khớp domain email." };
  }
  return { ok: true, user };
}

/**
 * Validate and build a new user created by an administrator using a school email domain.
 * @param {Array<Record<string, any>>} users
 * @param {{ name?: string, email?: string, password?: string, role?: string }} payload
 * @returns {{ ok: boolean, user?: Record<string, any>, error?: string }}
 */
export function createAccountByAdmin(users = [], payload = {}) {
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim().toLowerCase();
  const password = String(payload.password || "");
  if (!name) {
    return { ok: false, error: "Vui lòng nhập họ tên." };
  }
  const domainRole = roleFromEmailDomain(email);
  if (!domainRole) {
    return {
      ok: false,
      error: "Email phải thuộc domain trường (@sv.edu.vn, @gv.edu.vn) hoặc admin@edu.vn.",
    };
  }
  const requestedRole = payload.role || domainRole;
  if (requestedRole !== domainRole) {
    return {
      ok: false,
      error: "Vai trò phải khớp với domain email trường.",
    };
  }
  if (!password.trim()) {
    return { ok: false, error: "Vui lòng nhập mật khẩu." };
  }
  const list = Array.isArray(users) ? users : [];
  if (list.some((u) => String(u.email || "").toLowerCase() === email)) {
    return { ok: false, error: "Email đã tồn tại trong hệ thống." };
  }
  return {
    ok: true,
    user: {
      id: "usr-" + Date.now(),
      name,
      email,
      password,
      role: domainRole,
      disabled: false,
    },
  };
}

export const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

/**
 * Return the currently active role if present and consistent with the persisted session user.
 * @returns {string|null}
 */
export function getCurrentRole() {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY);
  if (!role) return null;
  const session = loadSession();
  const sessionRole = session?.currentUser?.role;
  if (sessionRole && sessionRole !== role) return null;
  return role;
}

/**
 * Return true when the current session was established via real email/password login
 * (as opposed to demo quick-switch or guest mode).
 * @returns {boolean}
 */
export function isRealLogin() {
  const session = loadSession();
  return Boolean(session?.currentUser?.id && session?.currentUser?.role);
}

/**
 * Enforce that the active role is in `allowedRoles`; otherwise redirect to `403.html`.
 * @param {string[]} allowedRoles
 * @returns {string|null} The verified role, or `null` when redirected.
 */
export function requireRole(allowedRoles = []) {
  const role = getCurrentRole();
  if (!role || !allowedRoles.includes(role)) {
    window.location.replace("403.html");
    return null;
  }
  return role;
}

/**
 * Switch the active role in localStorage and redirect to that role's dashboard.
 * @param {string} role
 */
/**
 * Landing page for a student: always "Hôm nay". When no class is selected yet,
 * the Today page shows the class picker inline.
 * @returns {string}
 */
export function studentLandingRoute() {
  return "student-today.html";
}

export function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href =
    role === "student"
      ? studentLandingRoute()
      : DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

/**
 * Clear the active role and redirect to the login page.
 */
export function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  saveSession({ activeUserId: "", activeUserEmail: "", currentUser: null });
  window.location.href = "login.html";
}

/**
 * Bind change/click handlers for `#role-switcher` and `#logout-btn` if present.
 * @param {string} [role]
 */
export function bindRoleAndLogoutEvents(
  role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student",
) {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = role;
    if (!roleSwitcher.dataset.bound) {
      roleSwitcher.dataset.bound = "1";
      roleSwitcher.addEventListener("change", (e) =>
        quickSwitchRole(e.target.value),
      );
    }
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn && !logoutBtn.dataset.bound) {
    logoutBtn.dataset.bound = "1";
    logoutBtn.addEventListener("click", logout);
  }
}

/**
 * Return the Vietnamese display label for a role key.
 * @param {string} role
 * @returns {string}
 */
export function getRoleLabel(role) {
  if (role === "lecturer") return "Giảng viên";
  if (role === "admin") return "Quản trị viên";
  if (role === "guest") return "Khách tham quan";
  return "Sinh viên";
}
