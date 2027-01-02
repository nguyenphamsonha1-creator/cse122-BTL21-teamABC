import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { safeCreateIcons } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, getRoleLabel, requireRole } from "../lib/auth.js";
import { loadSession } from "../lib/session.js";
import { fetchNotesByUser, saveUserNote } from "../lib/data/notes.js";
import { findUserById } from "../lib/data/users.js";

let activeUser = null;
let activeNoteId = "";
let notesLoaded = false;
let notesSavingTimer = null;
let latestSaveSeq = 0;

function showProfileState(html) {
  const stateEl = document.getElementById("profile-state");
  if (!stateEl) return;
  stateEl.innerHTML = html;
  stateEl.classList.toggle("d-none", !html);
}

async function loadProfileUser(role) {
  const sessionUser = loadSession()?.currentUser;
  if (sessionUser?.id) {
    try {
      const user = await findUserById(sessionUser.id);
      if (user) return user;
    } catch (error) {
      showProfileState(
        renderErrorState({
          title: "Không thể tải thông tin cá nhân",
          message: formatApiError(error),
          retryLabel: "Thử lại",
          compact: true,
        }),
      );
      return null;
    }
  }
  showProfileState(
    renderEmptyState({
      title: "Chưa có thông tin cá nhân",
      message: "Hãy đăng nhập bằng tài khoản trường để xem hồ sơ.",
      actionLabel: "Đăng nhập",
      actionHref: "login.html",
      compact: true,
    }),
  );
  return null;
}

function setNotesStatus(text, isError = false) {
  const statusEl = document.getElementById("profile-notes-status");
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.className = isError ? "cs-fs-11 text-danger fw-medium" : "cs-fs-11 cs-fg-gray-400";
}

function showNotesState(html) {
  const stateEl = document.getElementById("profile-notes-state");
  if (!stateEl) return;
  if (!html) {
    stateEl.innerHTML = "";
    stateEl.classList.add("d-none");
    return;
  }
  stateEl.innerHTML = html;
  stateEl.classList.remove("d-none");
}

function hydrateProfile(user) {
  if (!user) return;

  const details = {
    name: user.name,
    email: user.email,
    role: user.role ? getRoleLabel(user.role) : "",
    phone: user.phone,
    class: user.majorClass,
    department: user.department,
    bio: user.bio,
  };
  for (const [key, value] of Object.entries(details)) {
    const field = document.getElementById(`profile-detail-${key}`);
    if (field) field.textContent = String(value || "").trim() || "Chưa cập nhật";
  }
  document.getElementById("profile-detail-class-row")?.classList.toggle("d-none", user.role !== "student");
  document.getElementById("profile-detail-department-row")?.classList.toggle("d-none", user.role !== "lecturer");
  document.getElementById("profile-detail-bio-row")?.classList.toggle("d-none", user.role !== "lecturer");
  document.getElementById("profile-details")?.classList.remove("d-none");

  const avatar = document.getElementById("profile-avatar");
  if (avatar) avatar.textContent = String(user.name || "?").charAt(0);

  const nameEl = document.getElementById("profile-name");
  if (nameEl) nameEl.textContent = user.name;

  const metaEl = document.getElementById("profile-meta");
  if (metaEl) metaEl.textContent = `${user.email} • ${getRoleLabel(user.role)}`;

  const extraEl = document.getElementById("profile-extra");
  if (extraEl) {
    if (user.majorClass) {
      extraEl.className = "text-xs fg-primary fw-medium mt-1";
      extraEl.textContent = `Lớp chuyên ngành: ${user.majorClass}${user.phone ? " • SĐT: " + user.phone : ""}`;
    } else if (user.department) {
      extraEl.className = "text-xs cs-fg-purple-600 fw-medium mt-1";
      extraEl.textContent = user.department;
    } else {
      extraEl.textContent = "";
    }
  }
}

async function loadUserNotes() {
  const notesEl = document.getElementById("profile-notes");
  if (!notesEl || !activeUser?.id) return;

  notesLoaded = false;
  notesEl.disabled = true;
  setNotesStatus("Đang tải...");
  showNotesState(renderLoadingState({ message: "Đang tải ghi chú cá nhân...", compact: true }));

  try {
    const notes = await fetchNotesByUser(activeUser.id);
    const primary = notes[0] || null;
    activeNoteId = primary?.id || "";
    notesEl.value = primary?.content || "";
    notesEl.disabled = false;
    notesLoaded = true;

    if (!primary) {
      showNotesState(
        renderEmptyState({
          title: "Bạn chưa có ghi chú nào",
          message: "Hãy nhập nội dung vào ô bên dưới để tự động tạo ghi chú riêng.",
          compact: true,
        }),
      );
      setNotesStatus("Chưa có ghi chú");
    } else {
      showNotesState("");
      setNotesStatus("Đã tải từ API");
    }
  } catch (error) {
    activeNoteId = "";
    notesEl.value = "";
    notesEl.disabled = true;
    setNotesStatus("Lỗi tải ghi chú", true);
    showNotesState(
      renderErrorState({
        title: "Không thể tải ghi chú cá nhân",
        message: formatApiError(error),
        retryLabel: "Thử lại",
        compact: true,
      }),
    );
  }
}

async function persistNotes(content) {
  if (!activeUser?.id || !notesLoaded) return;
  const seq = ++latestSaveSeq;
  setNotesStatus("Đang lưu...");

  try {
    const saved = await saveUserNote(activeUser.id, content, {
      existingId: activeNoteId,
    });
    if (seq !== latestSaveSeq) return;
    if (saved?.id) activeNoteId = saved.id;
    showNotesState("");
    setNotesStatus("Đã lưu");
  } catch (error) {
    if (seq !== latestSaveSeq) return;
    setNotesStatus(`Lưu thất bại: ${formatApiError(error)}`, true);
  }
}

function bindEvents(role) {
  bindRoleAndLogoutEvents(role);

  const stateEl = document.getElementById("profile-notes-state");
  if (stateEl) {
    stateEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadUserNotes();
      }
    });
  }

  const notesEl = document.getElementById("profile-notes");
  if (notesEl) {
    notesEl.addEventListener("input", (e) => {
      if (!notesLoaded) return;
      const value = e.target.value;
      clearTimeout(notesSavingTimer);
      setNotesStatus("Đang chờ lưu...");
      notesSavingTimer = setTimeout(() => {
        persistNotes(value);
      }, 450);
    });
  }
}

async function boot() {
  const role = requireRole(["student", "lecturer", "admin"]);
  if (!role) return;
  initLayout();
  renderNavbar(role, "profile.html");
  bindEvents(role);

  const profileCard = document.getElementById("profile-header");
  if (profileCard) profileCard.classList.add("d-none");
  const sessionUser = loadSession()?.currentUser;
  if (!sessionUser?.id) {
    showProfileState(renderEmptyState({
      title: "Chế độ xem thử",
      message: "Đăng nhập nhanh chỉ chọn vai trò. Đăng nhập bằng tài khoản để xem thông tin và ghi chú cá nhân.",
      actionLabel: "Đăng nhập",
      actionHref: "login.html",
      compact: true,
    }));
    if (profileCard) profileCard.classList.remove("d-none");
    hydrateProfile({ name: "Hồ sơ xem thử", email: "Chưa cập nhật", role });
    setNotesStatus("Cần đăng nhập");
    showNotesState(renderEmptyState({
      title: "Ghi chú cá nhân đang khóa",
      message: "Đăng nhập bằng tài khoản để xem và lưu ghi chú.",
      compact: true,
    }));
    safeCreateIcons();
    return;
  }
  activeUser = await loadProfileUser(role);
  if (activeUser) {
    if (profileCard) profileCard.classList.remove("d-none");
    hydrateProfile(activeUser);
  }
  loadUserNotes();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
