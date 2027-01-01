import { db } from "../lib/db.js";
import {
  getSubmissionsForUser,
  resolveActiveUser,
} from "../lib/submission.js";
import { loadSession } from "../lib/session.js";
import { renderNavbar } from "../components/navbar.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";

function currentStudent() {
  return resolveActiveUser(db.users, loadSession(), "student") || {};
}

/**
 * Bài nộp chỉ thuộc về user hiện hành, không hiển thị bài của sinh viên khác.
 * @returns {Array<Record<string, any>>}
 */
function ownSubmissions() {
  return getSubmissionsForUser(
    Array.isArray(db.submissions) ? db.submissions : [],
    currentStudent(),
  );
}

function hydrateNotifications() {
  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  const list = document.getElementById("notifications-list");
  if (list && Array.isArray(db.submissions)) {
    list.innerHTML = ownSubmissions()
      .slice(0, 3)
      .map(
        (s) => `
          <article class="bg-body border rounded-7 p-5 text-sm">
            <strong>${escapeHtml(s.assignmentTitle)}</strong>
            <p class="fg-3 mt-1">${escapeHtml(s.studentName)} · ${escapeHtml(s.status)} · ${escapeHtml(s.time)}</p>
          </article>
        `,
      )
      .join("");
  }
}

function bindEvents(role) {
  bindRoleAndLogoutEvents(role);
}

function boot() {
  const role = requireRole(["student", "lecturer", "admin"]);
  if (!role) return;
  renderNavbar(role, "notifications.html");
  hydrateNotifications();
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
