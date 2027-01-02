import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { loadSession } from "../lib/session.js";
import { fetchUsers } from "../lib/data/users.js";
import {
  fetchAttendanceSessions,
  fetchAttendanceRecords,
  createAttendanceRecord,
} from "../lib/data/attendance.js";
import { resolveActiveUser } from "../lib/submission.js";
import {
  getActiveSessions,
  getAttendanceStats,
  validateCheckIn,
} from "../lib/student-attendance.js";

const state = {
  status: "loading",
  errorMessage: "",
  sessions: [],
  records: [],
  student: null,
  submitting: false,
};

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(timestamp) {
  return new Date(timestamp).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function renderHeader() {
  return `
    <section class="bg-body border border-subtle rounded-9 p-7">
      <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Điểm danh</p>
      <h1 class="text-2xl cs-fw-800 fg-body mt-2">Nhập mã điểm danh</h1>
      <p class="text-sm fg-3 mt-2">Giảng viên tạo phiên và đọc mã. Mã chỉ có hiệu lực trong thời gian phiên mở.</p>
    </section>
  `;
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;

  if (state.status === "loading") {
    root.innerHTML = `
      ${renderHeader()}
      <section class="bg-body border border-subtle rounded-7 p-6">
        ${renderLoadingState({ message: "Đang tải dữ liệu điểm danh..." })}
      </section>
    `;
    return;
  }

  if (state.status === "error") {
    root.innerHTML = `
      ${renderHeader()}
      <section class="bg-body border border-subtle rounded-7 p-6">
        ${renderErrorState({
          title: "Không thể tải dữ liệu điểm danh",
          message: state.errorMessage,
          retryAttr: "data-attendance-retry",
        })}
      </section>
    `;
    return;
  }

  const studentId = state.student?.id || "";
  const active = getActiveSessions(state.sessions);
  const stats = getAttendanceStats(state.sessions, state.records, studentId);

  root.innerHTML = `
    ${renderHeader()}

    <section class="cs-grid-2">
      <div class="bg-body border border-subtle rounded-7 p-6 cs-space-y-4">
        ${
          active.length
            ? `<form id="attendance-form" class="cs-space-y-3">
                <div>
                  <label for="attendance-code" class="d-block text-xs fw-semibold fg-2 mb-2">Mã điểm danh (6 ký tự)</label>
                  <input id="attendance-code" name="code" type="text" maxlength="6" required autocomplete="off" placeholder="VD: A7K2Q9"
                    class="w-100 px-4 py-3 rounded border cs-border-gray-300 cs-attendance-code" />
                </div>
                <button type="submit" class="w-100 px-5 py-3 rounded bg-primary cs-hover-bg-blue-700 fg-white text-sm fw-semibold" ${state.submitting ? "disabled" : ""}>✓ Xác nhận điểm danh</button>
              </form>`
            : `<div class="bg-subtle-warning border cs-border-amber-200 rounded-7 p-4 text-sm cs-fg-amber-950">Hiện không có phiên điểm danh nào đang mở. Hãy chờ giảng viên tạo phiên mới.</div>`
        }

        <div class="cs-space-y-2">
          ${active
            .map((session) => {
              const historyItem = stats.history.find((item) => item.id === session.id);
              const mine = Boolean(historyItem?.attended);
              return `
                <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050 d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <div>
                    <div class="text-xs fg-4">Phiên đang mở · ${escapeHtml(session.title || "Phiên điểm danh")}</div>
                    <div class="fw-semibold text-sm fg-body mt-1">Kết thúc lúc ${formatTime(session.endsAt)}</div>
                  </div>
                  <span class="cs-pill ${mine ? "is-ok" : "is-warn"}">${mine ? "✓ Bạn đã điểm danh" : "Chưa điểm danh"}</span>
                </div>
              `;
            })
            .join("")}
        </div>

        <div class="cs-grid-2">
          <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050">
            <div class="text-xl fw-bold fg-success">${stats.attended}</div>
            <div class="text-xs fg-4 mt-1">Số buổi đã điểm danh</div>
          </div>
          <div class="p-4 rounded-7 border border-subtle cs-bg-gray-050">
            <div class="text-xl fw-bold fg-body">${stats.total}</div>
            <div class="text-xs fg-4 mt-1">Tổng số phiên</div>
          </div>
        </div>
      </div>

      <div class="bg-body border border-subtle rounded-7 p-6 cs-space-y-3">
        <div>
          <p class="text-xs fw-bold fg-4 text-uppercase">Lịch sử</p>
          <h2 class="fw-bold fg-body mt-1">Các phiên điểm danh</h2>
        </div>
        <div class="cs-space-y-2">
          ${
            stats.history.length
              ? stats.history
                  .map((session) => {
                    const status = session.attended
                      ? { cls: "is-ok", text: "✓ Có mặt" }
                      : session.ended
                        ? { cls: "is-bad", text: "Vắng" }
                        : { cls: "is-warn", text: "Chưa điểm danh" };
                    return `
                      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 rounded border border-subtle">
                        <div>
                          <div class="fw-semibold text-sm fg-body">${escapeHtml(session.title || "Phiên điểm danh")}</div>
                          <div class="text-xs fg-4 mt-1">${formatDateTime(session.startsAt)} · ${session.ended ? "Đã kết thúc" : "Đang mở"}</div>
                        </div>
                        <span class="cs-pill ${status.cls}">${status.text}</span>
                      </div>
                    `;
                  })
                  .join("")
              : renderEmptyState({
                  title: "Chưa có phiên điểm danh",
                  message: "Chưa có phiên điểm danh nào trên hệ thống.",
                  compact: true,
                })
          }
        </div>
      </div>
    </section>
  `;
}

async function loadAttendanceData() {
  state.status = "loading";
  state.errorMessage = "";
  render();
  safeCreateIcons();
  try {
    const [sessions, records, users] = await Promise.all([
      fetchAttendanceSessions(),
      fetchAttendanceRecords(),
      fetchUsers(),
    ]);
    state.sessions = sessions;
    state.records = records;
    state.student = resolveActiveUser(users, loadSession(), "student");
    state.status = "ready";
  } catch (error) {
    state.sessions = [];
    state.records = [];
    state.status = "error";
    state.errorMessage = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

let renderTimer = null;

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-attendance-retry]")) {
      loadAttendanceData();
    }
  });
  root.addEventListener("submit", async (event) => {
    if (!event.target.matches("#attendance-form")) return;
    event.preventDefault();
    if (state.submitting || state.status !== "ready") return;
    const input = document.getElementById("attendance-code");
    const studentId = state.student?.id || "";
    const check = validateCheckIn({
      code: input?.value || "",
      studentId,
      sessions: state.sessions,
      records: state.records,
    });
    if (!check.ok) {
      showToast(check.message);
      return;
    }
    state.submitting = true;
    try {
      const created = await createAttendanceRecord(check.record);
      state.records = [...state.records, created];
      showToast(check.message);
      render();
      safeCreateIcons();
    } catch (error) {
      showToast(`Không thể lưu điểm danh: ${formatApiError(error)}`);
    } finally {
      state.submitting = false;
    }
  });
  root.addEventListener("input", (event) => {
    if (event.target.id === "attendance-code") {
      event.target.value = event.target.value.toUpperCase();
    }
  });
  bindRoleAndLogoutEvents("student");
  if (!renderTimer) {
    renderTimer = window.setInterval(() => {
      if (state.status === "ready") {
        render();
        safeCreateIcons();
      }
    }, 30000);
  }
}

function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-attendance.html");
  initLayout();
  bindEvents();
  loadAttendanceData();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
