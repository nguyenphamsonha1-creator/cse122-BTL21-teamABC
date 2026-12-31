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
