import { createIcons, icons } from "lucide";

/** Lucide được đóng gói cùng trang nên icon được vẽ ngay, không chờ CDN. */
export function safeCreateIcons() {
  if (typeof document !== "undefined" && typeof document.querySelectorAll === "function") {
    createIcons({ icons });
  }
}

/**
 * Initialize Lucide icons once the DOM is ready.
 */
export function initIconsOnReady() {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", safeCreateIcons);
  } else {
    safeCreateIcons();
  }
}

/**
 * Escape HTML special characters in a string to prevent XSS when interpolating into templates.
 * @param {unknown} str
 * @returns {string}
 */
export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
