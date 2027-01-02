import { escapeHtml } from "../lib/ui.js";

/**
 * Chuẩn hóa thông điệp lỗi từ API/fetch để hiển thị cho người dùng.
 * @param {unknown} error
 * @param {string} [fallback]
 */
export function formatApiError(
  error,
  fallback = "Không thể kết nối tới máy chủ API. Hãy kiểm tra json-server đang chạy.",
) {
  if (error && typeof error === "object" && typeof error.message === "string" && error.message.trim()) {
    return error.message.trim();
  }
  if (typeof error === "string" && error.trim()) {
    return error.trim();
  }
  return fallback;
}

/**
 * Khung trạng thái đang tải dữ liệu.
 * @param {{ message?: string, compact?: boolean }} [options]
 */
export function renderLoadingState({
  message = "Đang tải dữ liệu...",
  compact = false,
} = {}) {
  return `
    <div class="cs-async-state is-loading${compact ? " is-compact" : ""}" role="status" aria-live="polite" data-async-state="loading">
      <span class="cs-async-spinner" aria-hidden="true"></span>
      <p class="cs-async-text">${escapeHtml(message)}</p>
    </div>
  `;
}

/**
 * Khung trạng thái dữ liệu rỗng.
 * @param {{ title?: string, message?: string, actionLabel?: string, actionHref?: string, compact?: boolean }} [options]
 */
export function renderEmptyState({
  title = "Chưa có dữ liệu",
  message = "",
  actionLabel = "",
  actionHref = "",
  compact = false,
} = {}) {
  const actionHtml =
    actionLabel && actionHref
      ? `<a href="${escapeHtml(actionHref)}" class="cs-outline-btn cs-async-action">${escapeHtml(actionLabel)}</a>`
      : "";
  return `
    <div class="cs-async-state is-empty${compact ? " is-compact" : ""}" role="status" data-async-state="empty">
      <p class="cs-async-title">${escapeHtml(title)}</p>
      ${message ? `<p class="cs-async-text">${escapeHtml(message)}</p>` : ""}
      ${actionHtml}
    </div>
  `;
}

/**
 * Khung trạng thái lỗi kèm nút thử lại.
 * @param {{ title?: string, message?: string, retryLabel?: string, retryAttr?: string, compact?: boolean }} [options]
 */
export function renderErrorState({
  title = "Không thể tải dữ liệu",
  message = "Vui lòng kiểm tra kết nối máy chủ API và thử lại.",
  retryLabel = "Thử lại",
  retryAttr = "data-async-retry",
  compact = false,
} = {}) {
  return `
    <div class="cs-async-state is-error${compact ? " is-compact" : ""}" role="alert" data-async-state="error">
      <p class="cs-async-title">${escapeHtml(title)}</p>
      <p class="cs-async-text">${escapeHtml(message)}</p>
      <button type="button" class="cs-async-retry-btn" ${retryAttr}>${escapeHtml(retryLabel)}</button>
    </div>
  `;
}
