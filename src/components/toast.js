import { safeCreateIcons } from "../lib/ui.js";

/**
 * Show a temporary toast message in the bottom-right corner.
 * @param {string} msg
 */
export function showToast(msg) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.remove("hidden");
  safeCreateIcons();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}
