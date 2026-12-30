import { saveSession } from "./session.js";

export const ACTIVE_ROLE_KEY = "codeskill_active_role";

export const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

/**
 * Switch the active role in localStorage and redirect to that role's dashboard.
 * @param {string} role
 */
export function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  saveSession({ isDemo: true });
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

/**
 * Clear the active role and redirect to the login page.
 */
export function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  saveSession({ isDemo: false, currentUserId: null });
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
