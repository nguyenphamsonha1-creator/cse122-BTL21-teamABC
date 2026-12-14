import { db, saveDB } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

/**
 * Safely render Lucide icons if the global library is loaded.
 */
function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

/**
 * Show a temporary toast message in the bottom-right corner.
 */
function showToast(msg) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.remove("hidden");
  safeCreateIcons();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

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
