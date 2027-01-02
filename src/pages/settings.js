import { DB_STORAGE_KEY } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { safeCreateIcons } from "../lib/ui.js";
import { quickSwitchRole, bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";

function resetDemoData() {
  try {
    localStorage.removeItem(DB_STORAGE_KEY);
  } catch (e) {}
  showToast("Đã khôi phục dữ liệu mặc định!");
}

function bindEvents(role) {
  bindRoleAndLogoutEvents(role);

  const settingsRoleSelect = document.getElementById("settings-role-select");
  if (settingsRoleSelect) {
    settingsRoleSelect.value = role;
    settingsRoleSelect.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const resetBtn = document.getElementById("btn-reset-demo");
  if (resetBtn) {
    resetBtn.addEventListener("click", resetDemoData);
  }
}

function boot() {
  const role = requireRole(["student", "lecturer", "admin"]);
  if (!role) return;
  initLayout();
  renderNavbar(role, "settings.html");
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
