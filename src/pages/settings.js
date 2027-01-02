import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { safeCreateIcons } from "../lib/ui.js";
import { quickSwitchRole, bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";

function bindEvents(role) {
  bindRoleAndLogoutEvents(role);

  const settingsRoleSelect = document.getElementById("settings-role-select");
  if (settingsRoleSelect) {
    settingsRoleSelect.value = role;
    settingsRoleSelect.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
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
