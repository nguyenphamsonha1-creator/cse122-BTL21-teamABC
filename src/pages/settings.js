import { showToast } from "../components/toast.js";
import { renderNavbar } from "../components/navbar.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";
const DB_STORAGE_KEY = "codeskill_db_v1";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}


function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function resetDemoData() {
  try {
    localStorage.removeItem(DB_STORAGE_KEY);
  } catch (e) {}
  showToast("Đã khôi phục dữ liệu mặc định!");
}

function bindEvents(role) {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = role;
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const settingsRoleSelect = document.getElementById("settings-role-select");
  if (settingsRoleSelect) {
    settingsRoleSelect.value = role;
    settingsRoleSelect.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  const resetBtn = document.getElementById("btn-reset-demo");
  if (resetBtn) {
    resetBtn.addEventListener("click", resetDemoData);
  }
}

function boot() {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  renderNavbar(role);
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
