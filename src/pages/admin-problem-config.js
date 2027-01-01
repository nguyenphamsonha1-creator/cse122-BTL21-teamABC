import { db, saveDB } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";

const DEFAULT_TOPICS = ["Biến", "Vòng lặp", "Hàm", "Mảng 1 chiều"];
const DEFAULT_LANGUAGES = ["C++", "Python"];

function hydrateConfig() {
  const topics = db.siteConfig?.topics || DEFAULT_TOPICS;
  const languages = db.siteConfig?.languages || DEFAULT_LANGUAGES;

  const topicsList = document.getElementById("list-topics");
  if (topicsList) {
    topicsList.innerHTML = topics
      .map(
        (item) =>
          `<li class="cs-bg-gray-100 rounded-pill px-4 py-1 text-sm">${escapeHtml(item)}</li>`,
      )
      .join("");
  }

  const languagesList = document.getElementById("list-languages");
  if (languagesList) {
    languagesList.innerHTML = languages
      .map(
        (item) =>
          `<li class="cs-bg-gray-100 rounded-pill px-4 py-1 text-sm">${escapeHtml(item)}</li>`,
      )
      .join("");
  }
}

function addConfigItem(e, key) {
  e.preventDefault();
  db.siteConfig = db.siteConfig || {};
  if (!Array.isArray(db.siteConfig[key])) {
    db.siteConfig[key] =
      key === "topics" ? [...DEFAULT_TOPICS] : [...DEFAULT_LANGUAGES];
  }
  const input = document.getElementById(`config-${key}`);
  const value = input?.value.trim();
  if (value && !db.siteConfig[key].includes(value)) {
    db.siteConfig[key].push(value);
  }
  if (input) input.value = "";
  saveDB();
  hydrateConfig();
}

function bindEvents() {
  bindRoleAndLogoutEvents("admin");

  document.querySelectorAll("[data-config-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      addConfigItem(e, form.dataset.configForm);
    });
  });
}

function boot() {
  if (!requireRole(["admin"])) return;
  initLayout();
  renderNavbar("admin", "admin-problem-config.html");
  hydrateConfig();
  bindEvents();
  safeCreateIcons();
  document.body.classList.remove("cs-boot-hide");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
