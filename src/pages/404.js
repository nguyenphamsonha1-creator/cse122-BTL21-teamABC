import { safeCreateIcons } from "../lib/ui.js";

/**
 * Safely render Lucide icons if the global library is loaded.
 */
function boot() {
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
