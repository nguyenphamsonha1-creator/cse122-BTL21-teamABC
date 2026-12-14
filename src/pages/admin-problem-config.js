import { db, saveDB } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const DEFAULT_TOPICS = ["Biến", "Vòng lặp", "Hàm", "Mảng 1 chiều"];
const DEFAULT_LANGUAGES = ["C++", "Python"];

function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function hydrateConfig() {
  const topics = db.siteConfig?.topics || DEFAULT_TOPICS;
  const languages = db.siteConfig?.languages || DEFAULT_LANGUAGES;

  const topicsList = document.getElementById("list-topics");
  if (topicsList) {
    topicsList.innerHTML = topics
      .map(
        (item) =>
          `<li class="bg-slate-100 rounded-full px-3 py-1 text-sm">${escapeHtml(item)}</li>`,
      )
      .join("");
  }

  const languagesList = document.getElementById("list-languages");
  if (languagesList) {
    languagesList.innerHTML = languages
      .map(
        (item) =>
          `<li class="bg-slate-100 rounded-full px-3 py-1 text-sm">${escapeHtml(item)}</li>`,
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
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "admin";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  document.querySelectorAll("[data-config-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      addConfigItem(e, form.dataset.configForm);
    });
  });
}

function boot() {
  hydrateConfig();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
