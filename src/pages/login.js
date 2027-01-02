import { db } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons } from "../lib/ui.js";
import { saveSession } from "../lib/session.js";
import {
  ACTIVE_ROLE_KEY,
  DASHBOARD_ROUTES,
  quickSwitchRole,
  roleFromEmailDomain,
  studentLandingRoute,
} from "../lib/auth.js";
import { loginWithEmailPassword } from "../lib/data/users.js";

function showInputError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) {
    input.classList.add("cs-input-error");
    input.setAttribute("aria-invalid", "true");
  }
  if (error) error.textContent = message;
}

function clearInputError(inputId, errorId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) {
    input.classList.remove("cs-input-error");
    input.removeAttribute("aria-invalid");
  }
  if (error) error.textContent = "";
}

function clearAllErrors() {
  clearInputError("login-email", "email-error");
  clearInputError("login-password", "password-error");
}

function persistUserSession(user) {
  localStorage.setItem(ACTIVE_ROLE_KEY, user.role);
  saveSession({
    activeUserId: user.id,
    activeUserEmail: user.email,
    currentUser: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}

/**
 * Handle mock school email + password login against the users API and
 * redirect to the matched role dashboard.
 */
async function handleEmailLogin(e) {
  e.preventDefault();
  clearAllErrors();

  const emailEl = document.getElementById("login-email");
  const passwordEl = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-btn");
  const email = emailEl?.value.trim().toLowerCase() || "";
  const password = passwordEl?.value || "";

  let hasFieldError = false;
  if (!roleFromEmailDomain(email)) {
    showInputError(
      "login-email",
      "email-error",
      "Email phải thuộc @sv.edu.vn, @gv.edu.vn hoặc admin@edu.vn.",
    );
    hasFieldError = true;
  }
  if (!password) {
    showInputError("login-password", "password-error", "Vui lòng nhập mật khẩu.");
    hasFieldError = true;
  }
  if (hasFieldError) {
    showToast("Vui lòng kiểm tra lại email và mật khẩu.");
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  let result;
  try {
    result = await loginWithEmailPassword(email, password);
  } catch (error) {
    const message =
      error?.name === "ApiError"
        ? "Không thể kết nối tới máy chủ API. Hãy kiểm tra json-server (`npm run api`) rồi thử lại."
        : "Đăng nhập thất bại. Vui lòng thử lại.";
    showInputError("login-password", "password-error", message);
    showToast(message);
    return;
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }

  if (!result.ok) {
    showInputError("login-email", "email-error", "");
    showInputError("login-password", "password-error", result.error);
    showToast(result.error);
    return;
  }

  const { user } = result;
  persistUserSession(user);
  window.location.href =
    user.role === "student"
      ? studentLandingRoute()
      : DASHBOARD_ROUTES[user.role] || DASHBOARD_ROUTES.student;
}

/**
 * Enter guest mode and redirect to the public problem overview.
 */
function loginAsGuest() {
  localStorage.setItem(ACTIVE_ROLE_KEY, "guest");
  saveSession({ activeUserId: "", activeUserEmail: "", currentUser: null });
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

  document.getElementById("login-email")?.addEventListener("input", () => {
    clearInputError("login-email", "email-error");
  });
  document.getElementById("login-password")?.addEventListener("input", () => {
    clearInputError("login-password", "password-error");
  });

  const guestBtn = document.getElementById("btn-guest-login");
  if (guestBtn) {
    guestBtn.addEventListener("click", loginAsGuest);
  }

  document.querySelectorAll("[data-quick-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      saveSession({ activeUserId: "", activeUserEmail: "", currentUser: null });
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
