import { fetchFeedbacks, createFeedback } from "../lib/data/feedbacks.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";

const STATUS_CLASSES = {
  "Đã lên kế hoạch": "bg-subtle-success fg-emphasis-success",
  "Đang chờ": "bg-subtle-warning fg-emphasis-warning",
};

const state = {
  status: "loading",
  items: [],
  errorMessage: "",
  submitting: false,
};

function formatTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function renderFeedbackList() {
  const list = document.getElementById("feedback-list");
  if (!list) return;

  if (state.status === "loading") {
    list.innerHTML = renderLoadingState({
      message: "Đang tải danh sách góp ý...",
      compact: true,
    });
    return;
  }

  if (state.status === "error") {
    list.innerHTML = renderErrorState({
      title: "Không thể tải góp ý",
      message: state.errorMessage,
      retryAttr: "data-feedback-retry",
      compact: true,
    });
    return;
  }

  if (!state.items.length) {
    list.innerHTML = renderEmptyState({
      title: "Chưa có góp ý nào",
      message: "Hãy gửi góp ý chủ đề đầu tiên.",
      compact: true,
    });
    return;
  }

  list.innerHTML = state.items
    .map((f) => {
      const status = f.status || "Đang chờ";
      const statusClass = STATUS_CLASSES[status] || "cs-bg-gray-100 fg-3";
      const author = f.author || "Khách tham quan";
      const time = formatTime(f.createdAt);
      return `
        <div class="cs-bg-gray-050 border border-subtle p-4 rounded-3 text-sm">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
            <strong>${escapeHtml(f.topic || "")}</strong>
            <span class="text-xs px-3 py-1 rounded-pill fw-semibold ${statusClass}">${escapeHtml(status)}</span>
          </div>
          <p class="fg-3 mt-2">${escapeHtml(f.detail || "Chưa có mô tả")}</p>
          <p class="text-xs fg-4 mt-2">Bởi ${escapeHtml(author)}${time ? ` · ${escapeHtml(time)}` : ""}</p>
        </div>
      `;
    })
    .join("");
}

async function loadFeedbacks() {
  state.status = "loading";
  state.errorMessage = "";
  renderFeedbackList();
  safeCreateIcons();
  try {
    state.items = await fetchFeedbacks();
    state.status = "ready";
  } catch (error) {
    state.items = [];
    state.status = "error";
    state.errorMessage = formatApiError(error);
  }
  renderFeedbackList();
  safeCreateIcons();
}

async function submitFeedback(e) {
  e.preventDefault();
  if (state.submitting) return;
  const authorEl = document.getElementById("feedback-author");
  const topicEl = document.getElementById("feedback-topic");
  const detailEl = document.getElementById("feedback-detail");
  const topic = topicEl.value.trim();
  if (!topic) return;

  state.submitting = true;
  try {
    const created = await createFeedback({
      author: authorEl ? authorEl.value.trim() : "",
      topic,
      detail: detailEl.value.trim(),
    });
    if (authorEl) authorEl.value = "";
    topicEl.value = "";
    detailEl.value = "";
    state.items = [created, ...state.items];
    state.status = "ready";
    showToast("Đã gửi góp ý chủ đề!");
    renderFeedbackList();
    safeCreateIcons();
  } catch (error) {
    showToast(`Không thể gửi góp ý: ${formatApiError(error)}`);
  } finally {
    state.submitting = false;
  }
}

function bindEvents() {
  bindRoleAndLogoutEvents("guest");

  const form = document.getElementById("feedback-form");
  if (form) form.addEventListener("submit", submitFeedback);

  const list = document.getElementById("feedback-list");
  if (list) {
    list.addEventListener("click", (event) => {
      if (event.target.closest("[data-feedback-retry]")) {
        loadFeedbacks();
      }
    });
  }
}

function boot() {
  initLayout();
  renderNavbar("guest", "visitor-topic-feedback.html");
  bindEvents();
  loadFeedbacks();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
