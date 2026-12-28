import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";

function hydrateStatements() {
  const grid = document.getElementById("statements-grid");
  if (!grid) return;
  const items = db.assignments.filter((a) => a.isPublic);
  grid.innerHTML = items
    .map(
      (a) => `
        <article class="bg-body rounded-7 border border-subtle p-6">
          <div class="d-flex flex-wrap justify-content-between gap-3">
            <h2 class="fw-bold">${escapeHtml(a.title)}</h2>
            <span class="text-xs bg-subtle-primary fg-emphasis-primary px-3 py-1 rounded-3">${escapeHtml(a.topic)} · ${escapeHtml(a.difficulty)}</span>
          </div>
          <p class="text-sm fg-3 mt-3">${escapeHtml(a.description)}</p>
          <h3 class="text-xs fw-bold mt-5">Test case mẫu</h3>
          <ul class="text-xs mt-3 cs-space-y-1">
            ${(a.testCases || [])
              .map(
                (tc, i) =>
                  `<li class="cs-bg-gray-050 rounded-3 p-3">#${i + 1}: ${escapeHtml(tc.input)} → <code>${escapeHtml(tc.expected)}</code></li>`,
              )
              .join("")}
          </ul>
        </article>
      `,
    )
    .join("");
}

function bindEvents() {
  bindRoleAndLogoutEvents("guest");
}

function boot() {
  renderNavbar("guest", "visitor-problem-statements.html");
  hydrateStatements();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
