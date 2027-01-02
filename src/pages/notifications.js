import { db, DEFAULT_DB } from "../lib/db.js";
import {
  getSubmissionsForUser,
  resolveActiveUser,
} from "../lib/submission.js";
import {
  formatApiError,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { fetchSubmissions } from "../lib/data/submissions.js";
import { loadSession } from "../lib/session.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";

const READ_KEY = "codeskill_read_notifications_v1";

const storage = () => (typeof localStorage !== "undefined" ? localStorage : null);

function currentStudent() {
  return (
    resolveActiveUser(db.users, loadSession(), "student") ||
    db.users.find((user) => user.role === "student") ||
    db.users[0] ||
    {}
  );
}

function getNotifications() {
  if (Array.isArray(db.notifications) && db.notifications.length) {
    return db.notifications;
  }
  return Array.isArray(DEFAULT_DB.notifications) ? DEFAULT_DB.notifications : [];
}

function getVisibleNotifications() {
  const student = currentStudent();
  const majorClass = student.majorClass || "";
  return getNotifications()
    .filter(
      (item) =>
        !item.audience ||
        item.audience === "all" ||
        (majorClass && item.audience === majorClass),
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime(),
    );
}

function getReadIds() {
  try {
    const parsed = JSON.parse(storage()?.getItem(READ_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function setReadIds(ids) {
  try {
    storage()?.setItem(READ_KEY, JSON.stringify(ids));
  } catch {}
}

function formatTime(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderStudentNotifications(root) {
  const items = getVisibleNotifications();
  const readIds = getReadIds();
  const unread = items.filter((item) => !readIds.includes(item.id)).length;

  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div>
        <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Thông báo</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Thông báo của lớp và hệ thống</h1>
        <p class="text-sm fg-3 mt-2">${items.length} thông báo · ${unread} chưa đọc</p>
      </div>
      <div class="d-flex flex-wrap gap-3">
        <button type="button" id="btn-read-all" class="px-5 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050 cs-disabled-opacity" ${unread ? "" : "disabled"}>Đọc tất cả</button>
        <a href="student-today.html" class="px-5 py-3 rounded bg-primary fg-white text-sm fw-semibold">Hôm nay</a>
      </div>
    </section>

    <section class="cs-space-y-3">
      ${
        items.length
          ? items
              .map((item) => {
                const read = readIds.includes(item.id);
                return `
                  <article class="bg-body border rounded-7 p-5 cs-space-y-2 ${read ? "border-subtle" : "cs-border-blue-200"}">
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
                      <div class="d-flex flex-wrap align-items-center gap-2">
                        <span class="cs-pill ${read ? "" : "is-brand"}">${read ? "Đã đọc" : "Chưa đọc"}</span>
                        <span class="cs-pill">${escapeHtml(item.audience === "all" ? "Tất cả lớp" : item.audience || "Tất cả lớp")}</span>
                      </div>
                      <span class="text-xs fg-4">${escapeHtml(formatTime(item.createdAt))}</span>
                    </div>
                    <h2 class="text-lg fw-bold fg-body">${escapeHtml(item.title)}</h2>
                    <p class="text-sm fg-3 cs-leading-relaxed">${escapeHtml(item.body)}</p>
                    <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-1">
                      <span class="text-xs fg-4">${escapeHtml(item.author || "Hệ thống")}</span>
                      ${
                        read
                          ? ""
                          : `<button type="button" data-read-notification="${escapeHtml(item.id)}" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-semibold fg-primary cs-hover-bg-gray-050">Đánh dấu đã đọc</button>`
                      }
                    </div>
                  </article>
                `;
              })
              .join("")
          : `<div class="bg-body border border-subtle rounded-7 p-6 text-sm fg-3">Chưa có thông báo nào.</div>`
      }
    </section>
  `;
}

function ownSubmissions() {
  return getSubmissionsForUser(submissionsState.list, currentStudent());
}

const submissionsState = { status: "loading", list: [], errorMessage: "" };

async function loadStaffSubmissions() {
  submissionsState.status = "loading";
  submissionsState.errorMessage = "";
  try {
    submissionsState.list = await fetchSubmissions();
    submissionsState.status = "ready";
  } catch (error) {
    submissionsState.list = [];
    submissionsState.status = "error";
    submissionsState.errorMessage = formatApiError(error);
  }
}

function renderStaffNotifications(root) {
  const announcement = db.siteConfig?.announcement || "Chưa có thông báo toàn trường.";
  const submissions = ownSubmissions().slice(0, 5);

  root.innerHTML = `
    <section class="cs-space-y-4">
      <h1 class="text-2xl cs-fw-800">Thông báo</h1>
      <article class="bg-subtle-primary border cs-border-blue-200 rounded-7 p-5">
        <h2 class="text-xs fw-semibold mb-2">Thông báo toàn trường</h2>
        <p id="site-announcement" class="text-sm">${escapeHtml(announcement)}</p>
      </article>
      <div id="notifications-list" class="cs-space-y-4">
        ${
          submissionsState.status === "loading"
            ? renderLoadingState({ message: "Đang tải hoạt động nộp bài...", compact: true })
            : submissionsState.status === "error"
              ? renderErrorState({
                  title: "Không thể tải hoạt động nộp bài",
                  message: submissionsState.errorMessage,
                  retryAttr: "data-submissions-retry",
                  compact: true,
                })
              : submissions.length
                ? submissions
                    .map(
                      (s) => `
                        <article class="bg-body border rounded-7 p-5 text-sm">
                          <strong>${escapeHtml(s.assignmentTitle)}</strong>
                          <p class="fg-3 mt-1">${escapeHtml(s.studentName)} · ${escapeHtml(s.status)} · ${escapeHtml(s.time)}</p>
                        </article>
                      `,
                    )
                    .join("")
                : `<div class="bg-body border border-subtle rounded-7 p-6 text-sm fg-3">Chưa có hoạt động nộp bài mới.</div>`
        }
      </div>
    </section>
  `;
}

function render(role) {
  const root = document.getElementById("page-root");
  if (!root) return;
  if (role === "student") {
    renderStudentNotifications(root);
  } else {
    renderStaffNotifications(root);
  }
}

function bindEvents(role) {
  const root = document.getElementById("page-root");
  if (root && role === "student") {
    root.addEventListener("click", (event) => {
      const markBtn = event.target.closest("[data-read-notification]");
      if (markBtn) {
        const ids = getReadIds();
        const id = markBtn.dataset.readNotification;
        if (!ids.includes(id)) ids.push(id);
        setReadIds(ids);
        render(role);
        safeCreateIcons();
        return;
      }
      if (event.target.closest("#btn-read-all")) {
        setReadIds(getVisibleNotifications().map((item) => item.id));
        showToast("Đã đánh dấu tất cả thông báo là đã đọc.");
        render(role);
        safeCreateIcons();
      }
    });
  }
  bindRoleAndLogoutEvents(role);
}

function boot() {
  const role = requireRole(["student", "lecturer", "admin"]);
  if (!role) return;
  initLayout();
  renderNavbar(role, "notifications.html");
  render(role);
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
