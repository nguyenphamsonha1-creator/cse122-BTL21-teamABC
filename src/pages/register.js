import { db, saveDB } from "../../static/js/new/main.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, DASHBOARD_ROUTES } from "../lib/auth.js";

/**
 * Safely render Lucide icons if the global library is loaded.
 */
/**
 * Handle new user registration and redirect to their role dashboard.
 */
function submitRegistration(e) {
  e.preventDefault();
  const name = document.getElementById("register-name").value.trim();
  const email = document
    .getElementById("register-email")
    .value.trim()
    .toLowerCase();
  const role = document.getElementById("register-role").value;
  if (db.users.some((u) => u.email.toLowerCase() === email)) {
    showToast("Email đã được sử dụng.");
    return;
  }
  const user = { id: "usr-" + Date.now(), name, email, role };
  db.users.push(user);
  saveDB();
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function boot() {
  const form = document.getElementById("register-form");
  if (form) {
    form.addEventListener("submit", submitRegistration);
  }
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
