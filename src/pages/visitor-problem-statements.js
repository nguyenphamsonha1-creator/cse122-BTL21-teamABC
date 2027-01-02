import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { fetchAssignments } from "../lib/data/assignments.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

const LANGUAGE_LABELS = {
  python: "Python",
  cpp: "C++",
  c: "C",
  java: "Java",
  javascript: "JavaScript",
  js: "JavaScript",
  sql: "SQL",
};

function languageLabel(lang) {
  const key = String(lang || "").toLowerCase();
  return LANGUAGE_LABELS[key] || key.toUpperCase() || "Khác";
}

async function hydrateStatements() {
  const grid = document.getElementById("statements-grid");
  if (!grid) return;
  grid.innerHTML = renderLoadingState({
    message: "Đang tải đề bài công khai...",
    compact: true,
  });

  let items = [];
  try {
    const assignments = await fetchAssignments({ includeTestCases: false });
    items = assignments.filter((a) => a.isPublic);
  } catch (error) {
    grid.innerHTML = renderErrorState({
      title: "Không thể tải đề bài",
      message: formatApiError(error),
      compact: true,
    });
    grid
      .querySelector("[data-async-retry]")
      ?.addEventListener("click", hydrateStatements);
    return;
  }

  if (!items.length) {
    grid.innerHTML = renderEmptyState({
      title: "Chưa có đề bài công khai",
      compact: true,
    });
    return;
  }
  grid.innerHTML = items
    .map((a) => {
      const tests = Array.isArray(a.testCases) ? a.testCases : [];
      const visibleTests = tests.filter((t) => t.visible !== false);
      const examples = visibleTests
        .map(
          (tc, i) =>
            `<li class="cs-bg-gray-050 rounded-3 p-3">#${i + 1}: ${escapeHtml(tc.input)} → <code class="cs-break-all">${escapeHtml(tc.expected)}</code></li>`,
        )
        .join("");
      const starter = a.starterCode
        ? `<h3 class="text-xs fw-bold mt-5">Code khởi đầu</h3>
           <pre class="text-xs font-monospace p-3 rounded-3 cs-bg-gray-050 cs-scroll-x mt-3"><code>${escapeHtml(a.starterCode)}</code></pre>`
        : "";
      const testList = examples
        ? `<h3 class="text-xs fw-bold mt-5">Test case mẫu</h3>
           <ul class="text-xs mt-3 cs-space-y-1">${examples}</ul>`
        : "";
      return `
        <article class="bg-body rounded-7 border border-subtle p-6">
          <div class="d-flex flex-wrap justify-content-between gap-3">
            <h2 class="fw-bold">${escapeHtml(a.title)}</h2>
            <div class="d-flex flex-wrap align-items-center gap-2">
              <span class="text-xs bg-subtle-primary fg-emphasis-primary px-3 py-1 rounded-3">${escapeHtml(a.topic)} · ${escapeHtml(a.difficulty)}</span>
              <span class="text-xs cs-bg-gray-100 fg-3 px-3 py-1 rounded-3 font-monospace text-uppercase">${escapeHtml(languageLabel(a.language))}</span>
            </div>
          </div>
          <p class="text-sm fg-3 mt-3">${escapeHtml(a.description)}</p>
          ${testList}
          ${starter}
          <p class="text-xs fg-4 mt-4">Số ca kiểm thử công khai: ${visibleTests.length} · Hỗ trợ chấm tự động</p>
        </article>
      `;
    })
    .join("");
}

function bindEvents() {
  bindRoleAndLogoutEvents("guest");
}

function boot() {
  initLayout();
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
