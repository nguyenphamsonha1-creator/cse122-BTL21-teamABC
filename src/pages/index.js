import {
  DASHBOARD_ROUTES,
  getCurrentRole,
  studentLandingRoute,
} from "../lib/auth.js";

/**
 * Determine the entry redirect target based on the active role.
 * @param {string|null} role
 * @returns {string}
 */
export function resolveEntryRedirect(role) {
  if (!role) return "login.html";
  if (role === "student") return studentLandingRoute();
  return DASHBOARD_ROUTES[role] || "login.html";
}

function redirectFromEntry() {
  const target = resolveEntryRedirect(getCurrentRole());
  window.location.replace(target);
}

redirectFromEntry();
