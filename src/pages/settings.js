import { showToast } from "../components/toast.js";
import { renderNavbar } from "../components/navbar.js";
import { safeCreateIcons } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, quickSwitchRole, logout } from "../lib/auth.js";

const DB_STORAGE_KEY = "codeskill_db_v1";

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
