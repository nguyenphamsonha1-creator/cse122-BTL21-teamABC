import { db, saveDB } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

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

function showToast(msg) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.remove("hidden");
  safeCreateIcons();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function renderFeedbackList() {
  const list = document.getElementById("feedback-list");
  if (!list) return;
  list.innerHTML = (db.feedbacks || [])
    .map(
      (f) =>
        `<div class="bg-slate-50 p-3 rounded-lg text-sm"><strong>${escapeHtml(f.topic)}</strong> — ${escapeHtml(f.detail || "Chưa có mô tả")}</div>`,
    )
    .join("");
}

function submitFeedback(e) {
  e.preventDefault();
  const topicEl = document.getElementById("feedback-topic");
  const detailEl = document.getElementById("feedback-detail");
  db.feedbacks = db.feedbacks || [];
  db.feedbacks.unshift({
    id: "fb-" + Date.now(),
    topic: topicEl.value.trim(),
    detail: detailEl.value.trim(),
    status: "Đang chờ",
  });
  topicEl.value = "";
  detailEl.value = "";
  saveDB();
  showToast("Đã gửi góp ý chủ đề!");
  renderFeedbackList();
}

function bindEvents() {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "guest";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  const form = document.getElementById("feedback-form");
  if (form) form.addEventListener("submit", submitFeedback);
}

function boot() {
  renderFeedbackList();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
