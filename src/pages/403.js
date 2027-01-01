import { DASHBOARD_ROUTES, getCurrentRole, studentLandingRoute } from "../lib/auth.js";
import { initIconsOnReady } from "../lib/ui.js";

function updateForbiddenAction() {
  const link = document.getElementById("forbidden-action");
  if (!link) return;
  const role = getCurrentRole();
  if (!role) {
    link.href = "login.html";
    link.textContent = "Đăng nhập";
    return;
  }
  link.href =
    role === "student"
      ? studentLandingRoute()
      : DASHBOARD_ROUTES[role] || "index.html";
  link.textContent = "Về trang chính của bạn";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", updateForbiddenAction);
} else {
  updateForbiddenAction();
}

initIconsOnReady();
