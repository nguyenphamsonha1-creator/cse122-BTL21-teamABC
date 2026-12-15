import { db } from "../../static/js/new/main.js";
import { showToast } from "../components/toast.js";
import { renderLessonCard } from "../components/dashboard-cards.js";

const SESSION_STORAGE_KEY = "codeskill_session_v1";
const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const DIFFICULTY_BADGE_CLASSES = {
  "Dễ": "bg-emerald-50 text-emerald-700",
  "Trung bình": "bg-amber-50 text-amber-700",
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

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function saveSession(patch) {
  try {
    const next = { ...loadSession(), ...patch };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}


function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function openLesson(id) {
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  window.location.href = "student-code-explain.html";
}

function openAssignmentInIDE(id) {
  const ass = db.assignments.find((a) => a.id === id);
  if (ass) {
    saveSession({
      selectedAssignmentId: ass.id,
      ideCode: ass.starterCode,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${ass.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
}


function renderAssignmentRow(ass) {
  const diffClass =
    DIFFICULTY_BADGE_CLASSES[ass.difficulty] || "bg-rose-50 text-rose-700";
  return `
    <div class="p-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="font-semibold text-sm text-slate-900">${escapeHtml(ass.title)}</span>
          <span class="text-[11px] px-2 py-0.5 rounded font-medium ${diffClass}">${escapeHtml(ass.difficulty)}</span>
          <span class="text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">${escapeHtml(ass.language)}</span>
        </div>
        <p class="text-xs text-slate-500 mt-1">${escapeHtml(ass.description)}</p>
      </div>
      <button type="button" data-assignment-id="${escapeHtml(ass.id)}" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg">
        Giải trên IDE
      </button>
    </div>
  `;
}

function renderScheduleItem(s) {
  return `
    <div class="p-3 rounded-lg bg-slate-50 border border-slate-100">
      <div class="font-semibold text-sm text-slate-900">${escapeHtml(s.title)}</div>
      <div class="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
        <i data-lucide="calendar" class="w-3.5 h-3.5"></i> ${escapeHtml(s.date)}
      </div>
      <div class="text-xs text-slate-500 mt-1 flex items-center gap-1">
        <i data-lucide="video" class="w-3.5 h-3.5"></i> ${escapeHtml(s.room)}
      </div>
    </div>
  `;
}

function hydrateAdminDashboard() {
  const user = db.users.find((u) => u.role === "admin") || db.users[0];

  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  const welcomeBadge = document.getElementById("welcome-badge");
  if (welcomeBadge && user) {
    welcomeBadge.textContent = `Xin chào, ${user.name} (Quản trị viên)`;
  }

  const heroTitle = document.getElementById("hero-title");
  if (heroTitle && db.siteConfig?.heroTitle) {
    heroTitle.textContent = db.siteConfig.heroTitle;
  }

  const heroSubtitle = document.getElementById("hero-subtitle");
  if (heroSubtitle && db.siteConfig?.heroSubtitle) {
    heroSubtitle.textContent = db.siteConfig.heroSubtitle;
  }

  const lessonsCount = document.getElementById("lessons-count");
  if (lessonsCount) {
    lessonsCount.textContent = String(db.lessons.length);
  }

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.innerHTML = db.lessons.map(renderLessonCard).join("");
  }

  const assignmentsCount = document.getElementById("assignments-count");
  if (assignmentsCount) {
    assignmentsCount.textContent = String(db.assignments.length);
  }

  const assignmentsList = document.getElementById("assignments-list");
  if (assignmentsList) {
    assignmentsList.innerHTML = db.assignments
      .map(renderAssignmentRow)
      .join("");
  }

  const schedulesList = document.getElementById("schedules-list");
  if (schedulesList && Array.isArray(db.schedules)) {
    schedulesList.innerHTML = db.schedules.map(renderScheduleItem).join("");
  }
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

  const lessonsBtn = document.getElementById("btn-interactive-lessons");
  if (lessonsBtn) {
    lessonsBtn.addEventListener("click", () => {
      window.location.href = "admin-problem-config.html";
    });
  }

  const ideBtn = document.getElementById("btn-open-ide");
  if (ideBtn) {
    ideBtn.addEventListener("click", () => {
      window.location.href = "admin-problem-config.html";
    });
  }

  const lessonsGrid = document.getElementById("lessons-grid");
  if (lessonsGrid) {
    lessonsGrid.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lesson-id]");
      if (btn) openLesson(btn.dataset.lessonId);
    });
  }

  const assignmentsList = document.getElementById("assignments-list");
  if (assignmentsList) {
    assignmentsList.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) openAssignmentInIDE(btn.dataset.assignmentId);
    });
  }

  const joinClassBtn = document.getElementById("btn-join-online-class");
  if (joinClassBtn) {
    joinClassBtn.addEventListener("click", () => {
      showToast("Đang kết nối phòng họp trực tuyến Codeskill Meet...");
    });
  }
}

function boot() {
  hydrateAdminDashboard();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
