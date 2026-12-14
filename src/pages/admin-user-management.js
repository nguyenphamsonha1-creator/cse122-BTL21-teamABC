import { db, saveDB } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getRoleLabel(role) {
  if (role === "lecturer") return "Giảng viên";
  if (role === "admin") return "Quản trị viên";
  if (role === "guest") return "Khách tham quan";
  return "Sinh viên";
}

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

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function renderUsersTable() {
  const tbody = document.getElementById("users-table-body");
  if (!tbody) return;
  tbody.innerHTML = db.users
    .map(
      (u) => `
        <tr class="border-t">
          <td class="p-3">${escapeHtml(u.name)}</td>
          <td class="p-3">${escapeHtml(u.email)}</td>
          <td class="p-3">${getRoleLabel(u.role)}</td>
          <td class="p-3">${u.disabled ? "Vô hiệu hóa" : "Hoạt động"}</td>
          <td class="p-3"><button type="button" data-toggle-user-id="${escapeHtml(u.id)}" class="text-blue-700">${u.disabled ? "Kích hoạt" : "Vô hiệu hóa"}</button></td>
        </tr>
      `,
    )
    .join("");
}

function addAdminUser(e) {
  e.preventDefault();
  const nameInput = document.getElementById("user-name");
  const emailInput = document.getElementById("user-email");
  const roleSelect = document.getElementById("user-role");
  db.users.push({
    id: "usr-" + Date.now(),
    name: nameInput.value.trim(),
    email: emailInput.value.trim().toLowerCase(),
    role: roleSelect.value,
    disabled: false,
  });
  nameInput.value = "";
  emailInput.value = "";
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
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "admin";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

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
  renderUsersTable();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
