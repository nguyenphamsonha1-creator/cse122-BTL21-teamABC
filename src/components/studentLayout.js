import { enableMocking } from "../mocks/enableMocking.js";
import {
  applyUiConfig,
  getStudentUser,
  getUnreadAnnouncementCount,
  resetDemoStore,
} from "../api/student-store.js";
import { showToast } from "../lib/toast.js";

export async function initStudentPage(activeKey) {
  await enableMocking();
  applyUiConfig();

  const user = getStudentUser();
  const unread = getUnreadAnnouncementCount();

  // Ensure skip link exists
  if (!document.querySelector(".skip-link")) {
    const skip = document.createElement("a");
    skip.href = "#main-content";
    skip.className = "skip-link";
    skip.textContent = "Bỏ qua đến nội dung chính";
    document.body.prepend(skip);
  }

  const header = document.getElementById("student-navbar");
  if (header) {
    const navItems = [
      { key: "dashboard", label: "Dashboard", href: "/student-dashboard.html", icon: "bi-speedometer2" },
      {
        key: "announcements",
        label: "Thông báo",
        href: "/student-announcements.html",
        icon: "bi-bell",
        badge: unread > 0 ? unread : null,
      },
      { key: "assignments", label: "Bài tập", href: "/student-assignments.html", icon: "bi-journal-code" },
      { key: "classes", label: "Lớp", href: "/student-classes.html", icon: "bi-collection" },
      { key: "codespace", label: "Code space", href: "/student-codespace.html", icon: "bi-terminal" },
    ];

    const initials = (user.name || "SV")
      .split(" ")
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase();

    header.innerHTML = `
      <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top" aria-label="Điều hướng chính">
        <div class="container-fluid px-3 px-lg-4">
          <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="/student-dashboard.html">
            <span class="cs-brand-badge">&lt;/&gt;</span>
            <span>CodeSkill</span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#studentMainNav" aria-controls="studentMainNav" aria-expanded="false" aria-label="Mở menu">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="studentMainNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
              ${navItems
                .map(
                  (item) => `
                <li class="nav-item">
                  <a class="nav-link d-flex align-items-center gap-1 ${
                    activeKey === item.key ? "active fw-semibold text-primary" : ""
                  }" href="${item.href}">
                    <i class="bi ${item.icon}"></i>
                    <span>${item.label}</span>
                    ${
                      item.badge
                        ? `<span class="badge rounded-pill text-bg-danger ms-1" style="font-size: 0.68rem;">${item.badge}</span>`
                        : ""
                    }
                  </a>
                </li>`
                )
                .join("")}
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center gap-1" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i class="bi bi-grid"></i> Khác
                </a>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="/student-guide.html"><i class="bi bi-book me-2"></i>Hướng dẫn sử dụng</a></li>
                  <li><a class="dropdown-item" href="https://cs50.readthedocs.io/projects/check50/en/latest/" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right me-2"></i>Tài liệu Check50</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><button class="dropdown-item text-warning" type="button" id="btn-reset-demo"><i class="bi bi-arrow-counterclockwise me-2"></i>Khôi phục dữ liệu demo</button></li>
                </ul>
              </li>
            </ul>

            <div class="dropdown">
              <button class="btn btn-light border dropdown-toggle d-flex align-items-center gap-2 rounded-pill px-3 py-1" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                <span class="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold" style="width: 28px; height: 28px; font-size: 0.75rem;">${initials}</span>
                <span class="text-start lh-sm">
                  <span class="d-block small fw-semibold">${user.name}</span>
                  <span class="d-block text-muted" style="font-size: 0.68rem;">Học sinh · ${user.majorClass || "K19"}</span>
                </span>
              </button>
              <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                <li><a class="dropdown-item" href="/student-profile.html"><i class="bi bi-person me-2"></i>Không gian cá nhân</a></li>
                <li><a class="dropdown-item" href="/student-settings.html"><i class="bi bi-gear me-2"></i>Cài đặt chung</a></li>
                <li><a class="dropdown-item" href="/student-guide.html"><i class="bi bi-question-circle me-2"></i>Hướng dẫn sử dụng</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><button class="dropdown-item text-danger" type="button" id="btn-logout"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất</button></li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    `;

    document.getElementById("btn-reset-demo")?.addEventListener("click", () => {
      resetDemoStore();
      showToast("Đã khôi phục dữ liệu demo mặc định!", "success");
      setTimeout(() => window.location.reload(), 500);
    });

    document.getElementById("btn-logout")?.addEventListener("click", () => {
      localStorage.removeItem("codeskill_active_role");
      window.location.href = "/login.html";
    });
  }

  // Ensure toast element exists
  if (!document.getElementById("toast")) {
    const toast = document.createElement("div");
    toast.id = "toast";
    toast.className =
      "position-fixed bottom-0 end-0 m-3 z-3 hidden bg-dark text-white px-3 py-2 rounded-3 shadow d-flex align-items-center gap-2 small";
    toast.innerHTML = `<i class="bi bi-info-circle text-info"></i><span id="toast-msg">Thông báo</span>`;
    document.body.appendChild(toast);
  }
}

export async function verifyAndNavigate(endpoint, payload) {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      window.location.href = `/404.html?reason=${encodeURIComponent(data.message || "Không có quyền truy cập (404)")}`;
      return;
    }
    window.location.href = data.url;
  } catch (err) {
    showToast("Lỗi xác thực điều hướng MSW.", "error");
  }
}
