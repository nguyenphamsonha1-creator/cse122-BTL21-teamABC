import { db } from "../../static/js/new/main.js";
import { renderNavbar } from "../components/navbar.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, quickSwitchRole, logout } from "../lib/auth.js";

function hydrateNotifications() {
  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  const list = document.getElementById("notifications-list");
  if (list && Array.isArray(db.submissions)) {
    list.innerHTML = db.submissions
      .slice(0, 3)
      .map(
        (s) => `
          <article class="bg-white border rounded-xl p-4 text-sm">
            <strong>${escapeHtml(s.assignmentTitle)}</strong>
            <p class="text-slate-600 mt-1">${escapeHtml(s.studentName)} · ${escapeHtml(s.status)} · ${escapeHtml(s.time)}</p>
          </article>
        `,
      )
      .join("");
  }
}

function bindEvents(role) {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = role;
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }
}

function boot() {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  renderNavbar(role);
  hydrateNotifications();
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
