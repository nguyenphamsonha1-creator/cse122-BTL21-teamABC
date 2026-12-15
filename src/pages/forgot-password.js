import { showToast } from "../components/toast.js";

/**
 * Safely render Lucide icons if the global library is loaded.
 */
function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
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
