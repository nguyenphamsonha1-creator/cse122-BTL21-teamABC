/**
 * Safely initialize Lucide icons if the global `window.lucide` helper is available.
 */
export function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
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
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
