import { db, saveDB } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const NAV_ROUTES = {
  guest: [
    ["visitor-problem-overview.html", "Tổng quan", "layout-dashboard"],
    ["visitor-problem-statements.html", "Đề bài mẫu", "book-open"],
    ["visitor-topic-feedback.html", "Góp ý", "message-square"],
  ],
  student: [
    ["student-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["student-problem-list.html", "Bài tập", "list-checks"],
    ["student-code-editor.html", "IDE", "code-2"],
    ["student-code-explain.html", "Giải thích code", "book-open"],
    ["profile.html", "Hồ sơ", "user"],
  ],
  lecturer: [
    ["teacher-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["teacher-problem-manage.html", "Quản lý bài tập", "folder-kanban"],
    ["teacher-test-case-build.html", "Bộ test", "list-checks"],
    ["teacher-grading.html", "Chấm bài", "clipboard-check"],
    ["teacher-analysis.html", "Phân tích", "chart-no-axes-column"],
  ],
  admin: [
    ["admin-dashboard.html", "Tổng quan", "layout-dashboard"],
    ["admin-user-management.html", "Người dùng", "users"],
    ["admin-problem-config.html", "Cấu hình", "settings"],
  ],
};

function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function getRoleLabel(role) {
  if (role === "lecturer") return "Giảng viên";
  if (role === "admin") return "Quản trị viên";
  if (role === "guest") return "Khách tham quan";
  return "Sinh viên";
}

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function renderNavbar(role) {
  const nav = document.getElementById("nav-links");
  if (!nav) return;
  const routes = NAV_ROUTES[role] || NAV_ROUTES.student;
  nav.innerHTML = routes
    .map(
      ([url, label, icon]) => `
        <a href="${url}" class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors ${url === "profile.html" ? "tab-active" : "hover:text-slate-900"}">
          <i data-lucide="${icon}" class="w-4 h-4"></i><span>${label}</span>
        </a>
      `,
    )
    .join("");
}

function resolveUser(role) {
  if (role === "guest") {
    return {
      id: "guest",
      name: "Khách tham quan",
      email: "guest@public",
      role: "guest",
    };
  }
  return db.users.find((u) => u.role === role) || db.users[0];
}

function hydrateProfile(role) {
  const u = resolveUser(role);
  if (!u) return;

  const avatar = document.getElementById("profile-avatar");
  if (avatar) avatar.textContent = String(u.name || "?").charAt(0);

  const nameEl = document.getElementById("profile-name");
  if (nameEl) nameEl.textContent = u.name;

  const metaEl = document.getElementById("profile-meta");
  if (metaEl) metaEl.textContent = `${u.email} • ${getRoleLabel(u.role)}`;

  const extraEl = document.getElementById("profile-extra");
  if (extraEl) {
    if (u.majorClass) {
      extraEl.className = "text-xs text-blue-600 font-medium mt-0.5";
      extraEl.textContent = `Lớp chuyên ngành: ${u.majorClass}${u.phone ? " • SĐT: " + u.phone : ""}`;
    } else if (u.department) {
      extraEl.className = "text-xs text-purple-600 font-medium mt-0.5";
      extraEl.textContent = u.department;
    } else {
      extraEl.textContent = "";
    }
  }

  const notesEl = document.getElementById("profile-notes");
  if (notesEl) {
    notesEl.value = db.notes || "";
  }
}

function bindEvents(role) {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = role;
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  const notesEl = document.getElementById("profile-notes");
  if (notesEl) {
    notesEl.addEventListener("input", (e) => {
      db.notes = e.target.value;
      saveDB();
    });
  }
}

function boot() {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  renderNavbar(role);
  hydrateProfile(role);
  bindEvents(role);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
