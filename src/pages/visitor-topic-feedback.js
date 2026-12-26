import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";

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
  bindRoleAndLogoutEvents("guest");

  const form = document.getElementById("feedback-form");
  if (form) form.addEventListener("submit", submitFeedback);
}

function boot() {
  renderNavbar("guest", "visitor-topic-feedback.html");
  renderFeedbackList();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
