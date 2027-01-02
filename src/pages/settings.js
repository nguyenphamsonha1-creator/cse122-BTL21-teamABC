import { showToast } from "../components/toast.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { safeCreateIcons } from "../lib/ui.js";
import { quickSwitchRole, bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";

const LEGACY_DB_KEYS = ["codeskill_db_v2", "codeskill_db_v1"];

function resetDemoData() {
  try {
    for (const key of LEGACY_DB_KEYS) {
      localStorage.removeItem(key);
    }
  } catch (e) {}
  showToast("Đã xóa dữ liệu cục bộ cũ. Dữ liệu chính nằm ở json-server (db.json).");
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
