import { schoolEmailSchema } from './schemas.js';

export const ACTIVE_ROLE_KEY = "codeskill_active_role";

export const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const SESSION_KEY = 'codeskill_school_session';

export function roleFromEmail(email) {
  const parsed = schoolEmailSchema.safeParse(email);
  if (!parsed.success) return '';
  const value = parsed.data;
  if (value.endsWith('@gv.edu.vn')) return 'teacher';
  if (value.endsWith('@sv.edu.vn')) return 'student';
  if (value.endsWith('@codeskill.edu.vn')) return 'admin';
  return '';
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function loginWithSchoolEmail(email, fullName = '') {
  const role = roleFromEmail(email);
  if (!role) return null;
  const session = {
    email: String(email).trim().toLowerCase(),
    role,
    fullName: fullName || String(email).split('@')[0],
    loginAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem('codeskill_demo_role', JSON.stringify(role));
  return session;
}

export function requireAuth(allowedRoles = []) {
  const session = getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(session.role)) {
    window.location.href = '403.html';
    return null;
  }
  return session;
}

/**
 * Switch the active role in localStorage and redirect to that role's dashboard.
 * @param {string} role
 */
export function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

/**
 * Clear the active session/role and redirect to the login page.
 */
export function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('codeskill_demo_role');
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
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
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
