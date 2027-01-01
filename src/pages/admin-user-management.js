import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import {
  bindRoleAndLogoutEvents,
  createAccountByAdmin,
  getRoleLabel,
  requireRole,
} from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";

function renderUsersTable() {
  const tbody = document.getElementById("users-table-body");
  if (!tbody) return;
  tbody.innerHTML = db.users
    .map(
      (u) => `
        <tr class="border-top">
          <td class="p-4">${escapeHtml(u.name)}</td>
          <td class="p-4">${escapeHtml(u.email)}</td>
          <td class="p-4">${getRoleLabel(u.role)}</td>
          <td class="p-4">${u.disabled ? "Vô hiệu hóa" : "Hoạt động"}</td>
          <td class="p-4"><button type="button" data-toggle-user-id="${escapeHtml(u.id)}" class="fg-emphasis-primary">${u.disabled ? "Kích hoạt" : "Vô hiệu hóa"}</button></td>
        </tr>
      `,
    )
    .join("");
}

function addAdminUser(e) {
  e.preventDefault();
  const nameInput = document.getElementById("user-name");
  const emailInput = document.getElementById("user-email");
  const passwordInput = document.getElementById("user-password");
  const roleSelect = document.getElementById("user-role");
  const result = createAccountByAdmin(db.users, {
    name: nameInput.value,
    email: emailInput.value,
    password: passwordInput ? passwordInput.value : "",
    role: roleSelect.value,
  });
  if (!result.ok) {
    showToast(result.error);
    return;
  }
  db.users.push(result.user);
  nameInput.value = "";
  emailInput.value = "";
  if (passwordInput) passwordInput.value = "";
  saveDB();
  showToast("Đã thêm người dùng.");
  renderUsersTable();
}

function toggleUserStatus(id) {
  const u = db.users.find((x) => x.id === id);
  if (u) u.disabled = !u.disabled;
  saveDB();
  renderUsersTable();
}

function bindEvents() {
  bindRoleAndLogoutEvents("admin");

  const form = document.getElementById("add-user-form");
  if (form) {
    form.addEventListener("submit", addAdminUser);
  }

  const tbody = document.getElementById("users-table-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toggle-user-id]");
      if (btn) toggleUserStatus(btn.dataset.toggleUserId);
    });
  }
}

function boot() {
  if (!requireRole(["admin"])) return;
  initLayout();
  renderNavbar("admin", "admin-user-management.html");
  renderUsersTable();
  bindEvents();
  safeCreateIcons();
  document.body.classList.remove("cs-boot-hide");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
