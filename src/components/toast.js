import { safeCreateIcons } from "../lib/ui.js";

/**
 * Show a temporary toast message in the bottom-right corner.
 * Supports both the shared `#toast` shell and the legacy `#toast-msg` markup.
 * @param {string} msg
 */
export function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  const toastMsg = document.getElementById("toast-msg");
  if (toastMsg) {
    toastMsg.textContent = msg;
    toast.classList.remove("hidden");
  } else {
    toast.textContent = msg;
    toast.classList.add("show");
  }

  safeCreateIcons();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => {
    if (toastMsg) toast.classList.add("hidden");
    else toast.classList.remove("show");
  }, 3200);
}
