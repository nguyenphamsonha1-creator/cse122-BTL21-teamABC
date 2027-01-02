import { db, saveDB } from "../lib/db.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { safeCreateIcons } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, getRoleLabel, requireRole } from "../lib/auth.js";

function resolveUser(role) {
  if (role === "guest") {
    return {
      id: "guest",
      name: "Khách tham quan",
      email: "guest@public",
      role: "guest",
    };
  }
  return db.users.find((u) => u.role === role) || db.users[0];
}

function hydrateProfile(role) {
  const u = resolveUser(role);
  if (!u) return;

  const avatar = document.getElementById("profile-avatar");
  if (avatar) avatar.textContent = String(u.name || "?").charAt(0);

  const nameEl = document.getElementById("profile-name");
  if (nameEl) nameEl.textContent = u.name;

  const metaEl = document.getElementById("profile-meta");
  if (metaEl) metaEl.textContent = `${u.email} • ${getRoleLabel(u.role)}`;

  const extraEl = document.getElementById("profile-extra");
  if (extraEl) {
    if (u.majorClass) {
      extraEl.className = "text-xs fg-primary fw-medium mt-1";
      extraEl.textContent = `Lớp chuyên ngành: ${u.majorClass}${u.phone ? " • SĐT: " + u.phone : ""}`;
    } else if (u.department) {
      extraEl.className = "text-xs cs-fg-purple-600 fw-medium mt-1";
      extraEl.textContent = u.department;
    } else {
      extraEl.textContent = "";
    }
  }

  const notesEl = document.getElementById("profile-notes");
  if (notesEl) {
    notesEl.value = db.notes || "";
  }
}

function bindEvents(role) {
  bindRoleAndLogoutEvents(role);

  const notesEl = document.getElementById("profile-notes");
  if (notesEl) {
    notesEl.addEventListener("input", (e) => {
      db.notes = e.target.value;
      saveDB();
    });
  }
}

function boot() {
  const role = requireRole(["student", "lecturer", "admin"]);
  if (!role) return;
  initLayout();
  renderNavbar(role, "profile.html");
  hydrateProfile(role);
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
