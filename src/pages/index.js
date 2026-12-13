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
 * Switch the active demo role and navigate to that role's dashboard.
 */
function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

/**
 * Handle school email login and redirect to the matched role dashboard.
 */
function handleEmailLogin(e) {
  e.preventDefault();
  const email = document
    .getElementById("login-email")
    .value.trim()
    .toLowerCase();
  if (!email) return;

  let user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user && email.includes("admin")) {
    user = { id: "ad-custom", name: "Quản trị viên", email, role: "admin" };
  } else if (!user && (email.endsWith("@gv.edu.vn") || email.includes("gv"))) {
    user = {
      id: "gv-new",
      name: email.split("@")[0].toUpperCase(),
      email,
      department: "Khoa CNTT",
      role: "lecturer",
    };
  } else if (!user && email.includes("@")) {
    user = {
      id: "sv-" + Date.now(),
      name:
        document.getElementById("login-name")?.value.trim() ||
        email.split("@")[0],
      email,
      majorClass:
        document.getElementById("login-class")?.value.trim() || "KTPM-K19A",
      phone: document.getElementById("login-phone")?.value.trim() || "",
      role: "student",
      streak: 1,
      xp: 100,
    };
    db.users.push(user);
    saveDB();
  }

  if (!user) {
    showToast("Vui lòng nhập email hợp lệ.");
    return;
  }

  localStorage.setItem(ACTIVE_ROLE_KEY, user.role);
  window.location.href = DASHBOARD_ROUTES[user.role] || DASHBOARD_ROUTES.student;
}

/**
 * Enter guest mode and redirect to the public problem overview.
 */
function loginAsGuest() {
  localStorage.setItem(ACTIVE_ROLE_KEY, "guest");
  window.location.href = DASHBOARD_ROUTES.guest;
}

/**
 * Sync hero copy from siteConfig.
 */
function hydratePortal() {
  const heroTitle = document.getElementById("hero-title");
  if (heroTitle && db.siteConfig?.heroTitle) {
    heroTitle.textContent = db.siteConfig.heroTitle;
  }

  const heroSubtitle = document.getElementById("hero-subtitle");
  if (heroSubtitle && db.siteConfig?.heroSubtitle) {
    heroSubtitle.textContent = db.siteConfig.heroSubtitle;
  }
}

/**
 * Attach all interactive event listeners for the login portal.
 */
function bindEvents() {
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", handleEmailLogin);
  }

  const guestBtn = document.getElementById("btn-guest-login");
  if (guestBtn) {
    guestBtn.addEventListener("click", loginAsGuest);
  }

  document.querySelectorAll("[data-quick-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      quickSwitchRole(btn.dataset.quickRole);
    });
  });
}

function boot() {
  hydratePortal();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
