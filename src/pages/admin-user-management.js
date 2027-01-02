import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import {
  bindRoleAndLogoutEvents,
  getRoleLabel,
  requireRole,
} from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import {
  createManagedUser,
  fetchUsers,
  setUserDisabled,
} from "../lib/data/users.js";

let usersLoaded = false;

function renderUsersTable(users) {
  const tbody = document.getElementById("users-table-body");
  if (!tbody) return;
  usersLoaded = true;
  if (!users.length) {
    tbody.innerHTML = `
      <tr class="border-top">
        <td colspan="5" class="p-4">${renderEmptyState({
          title: "Chưa có người dùng nào",
          message: "Hãy tạo tài khoản đầu tiên bằng form bên dưới.",
          compact: true,
        })}</td>
      </tr>
    `;
    return;
  }
  tbody.innerHTML = users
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

function showUsersState(html) {
  const tbody = document.getElementById("users-table-body");
  if (!tbody) return;
  tbody.innerHTML = `
    <tr class="border-top">
      <td colspan="5" class="p-4">${html}</td>
    </tr>
  `;
}

async function loadUsers() {
  showUsersState(renderLoadingState({ message: "Đang tải danh sách người dùng...", compact: true }));
  try {
    const users = await fetchUsers();
    renderUsersTable(users);
  } catch (error) {
    usersLoaded = false;
    showUsersState(
      renderErrorState({
        title: "Không thể tải danh sách người dùng",
        message: formatApiError(error),
        retryLabel: "Thử lại",
        compact: true,
      }),
    );
  }
}

async function addAdminUser(e) {
  e.preventDefault();
  const nameInput = document.getElementById("user-name");
  const emailInput = document.getElementById("user-email");
  const passwordInput = document.getElementById("user-password");
  const submitBtn = e.target.querySelector("button[type='submit']");
  if (submitBtn) submitBtn.disabled = true;
  try {
    const created = await createManagedUser({
      name: nameInput.value,
      email: emailInput.value,
      password: passwordInput ? passwordInput.value : "",
    });
    nameInput.value = "";
    emailInput.value = "";
    if (passwordInput) passwordInput.value = "";
    showToast(`Đã thêm người dùng ${created?.email || ""}.`.trim());
    await loadUsers();
  } catch (error) {
    showToast(formatApiError(error));
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

async function toggleUserStatus(id) {
  if (!usersLoaded) return;
  const current = document
    .querySelector(`[data-toggle-user-id="${CSS.escape(id)}"]`)
    ?.closest("tr")?.children?.[3]?.textContent?.trim();
  const disabling = current === "Hoạt động";
  try {
    await setUserDisabled(id, disabling);
    showToast(disabling ? "Đã vô hiệu hóa tài khoản." : "Đã kích hoạt tài khoản.");
    await loadUsers();
  } catch (error) {
    showToast(`Cập nhật thất bại: ${formatApiError(error)}`);
  }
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
      const retry = e.target.closest("[data-async-retry]");
      if (retry) {
        loadUsers();
        return;
      }
      const btn = e.target.closest("[data-toggle-user-id]");
      if (btn) toggleUserStatus(btn.dataset.toggleUserId);
    });
  }
}

function boot() {
  if (!requireRole(["admin"])) return;
  initLayout();
  renderNavbar("admin", "admin-user-management.html");
  loadUsers();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
