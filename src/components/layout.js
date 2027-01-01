/**
 * P3.1 — Layout chung của toàn trang.
 *
 * - Topbar: ủy quyền render từ `renderNavbar()` (src/components/navbar.js), mọi vai trò
 *   dùng chung một khung `cs-topbar`.
 * - Toast: tự chèn node `#toast`/`#toast-msg` nếu trang chưa có, để
 *   `showToast()` (src/components/toast.js) luôn hoạt động.
 * - Bề rộng nội trang: 4 cỡ đặt trên `<html data-width="...">`:
 *     narrow  — form (28rem)
 *     medium  — trang đọc (48rem)
 *     wide    — dashboard, bảng (80rem)
 *     full    — IDE, terminal, debugger (100%)
 *   Mỗi trang khai báo `<html data-screen data-width="...">`; CSS trong
 *   style.css ánh xạ cỡ vào phần nội trang (`.page-shell` hoặc `[data-page-width]`).
 */
export const PAGE_WIDTHS = ["narrow", "medium", "wide", "full"];

/**
 * Assurance nhanh khi dev: cảnh báo nếu trang khai báo data-width lạ.
 * @param {string} size một trong PAGE_WIDTHS
 */
export function warnIfUnknownWidth(size) {
  if (size && !PAGE_WIDTHS.includes(size)) {
    console.warn(`layout: data-width="${size}" không hợp lệ (hợp lệ: ${PAGE_WIDTHS.join(", ")}).`);
  }
}

/**
 * Khởi tạo layout chung cho trang: áp data-width lên <html>, đảm bảo có toast.
 * @param {{ width?: "narrow"|"medium"|"wide"|"full" }} [options]
 */
export function initLayout(options = {}) {
  const size = options.width || document.documentElement.getAttribute("data-width");
  if (size) {
    warnIfUnknownWidth(size);
    document.documentElement.setAttribute("data-width", size);
  }
  ensureToast();
}

/**
 * Đảm bảo trang có node toast dùng chung (id khớp với showToast()).
 */
function ensureToast() {
  if (document.getElementById("toast") && document.getElementById("toast-msg")) return;
  const toast = document.createElement("div");
  toast.id = "toast";
  toast.className =
    "position-fixed cs-bottom-5 cs-right-5 cs-z-50 d-none cs-bg-gray-900 fg-white px-5 py-4 rounded-7 shadow-lg text-sm d-flex align-items-center gap-3 cs-transition";
  toast.innerHTML =
    '<i data-lucide="info" class="cs-w-4 cs-h-4 cs-fg-blue-400"></i><span id="toast-msg"></span>';
  document.body.appendChild(toast);
}
