/**
 * Safely render Lucide icons if the global library is loaded.
 */
function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

/**
 * Show a temporary toast message in the bottom-right corner.
 */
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

function boot() {
  const form = document.getElementById("forgot-password-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      showToast("Nếu email tồn tại, hướng dẫn khôi phục sẽ được gửi.");
    });
  }
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
