import DEFAULT_DB from "/db.json" with { type: "json" };

const DB_STORAGE_KEY = "codeskill_db_v1";
const SESSION_STORAGE_KEY = "codeskill_session_v1";
const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const DIFFICULTY_BADGE_CLASSES = {
  Dễ: "bg-emerald-50 text-emerald-700",
  "Trung bình": "bg-amber-50 text-amber-700",
};

/**
 * Safely render Lucide icons if the global library is loaded.
 */
function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

/**
 * Escape special HTML characters to prevent XSS when hydrating DOM strings.
 */
function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Load the mock database from localStorage, falling back to db.json.
 */
function loadDB() {
  try {
    const saved = localStorage.getItem(DB_STORAGE_KEY);
    const parsed = saved
      ? JSON.parse(saved)
      : JSON.parse(JSON.stringify(DEFAULT_DB));
    if (
      parsed &&
      Array.isArray(parsed.lessons) &&
      Array.isArray(parsed.assignments)
    ) {
      return parsed;
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}

/**
 * Read persisted session state from localStorage.
 */
function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

/**
 * Merge and persist session fields to localStorage.
 */
function saveSession(patch) {
  try {
    const next = { ...loadSession(), ...patch };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}

/**
 * Show a temporary toast message in the bottom-right corner.
 */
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

/**
 * Switch the active demo role and navigate to that role's dashboard.
 */
function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

/**
 * Clear the active demo role and return to the login page.
 */
function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

/**
 * Persist the selected lesson and navigate to the code-explain screen.
 */
function openLesson(id) {
  saveSession({ selectedLessonId: id, activeDebugStep: 0 });
  window.location.href = "student-code-explain.html";
}

/**
 * Persist the selected assignment and navigate to the IDE screen.
 */
function openAssignmentInIDE(db, id) {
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

function renderLessonCard(les) {
  const themeClass =
    les.theme === "rpg"
      ? "bg-purple-100 text-purple-700"
      : "bg-slate-100 text-slate-600";
  return `
    <div class="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 transition flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">${escapeHtml(les.topic)}</span>
          <span class="text-[11px] px-2 py-0.5 rounded-full ${themeClass}">
            Theme: ${escapeHtml(String(les.theme || "standard").toUpperCase())}
          </span>
        </div>
        <h3 class="font-bold text-slate-900 mb-1.5">${escapeHtml(les.title)}</h3>
        <p class="text-xs text-slate-600 line-clamp-2 mb-4">${escapeHtml(les.summary)}</p>
      </div>
      <button type="button" data-lesson-id="${escapeHtml(les.id)}" class="w-full py-2 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-semibold transition">
        Vào học ngay &rarr;
      </button>
    </div>
  `;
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

/**
 * Sync the static dashboard DOM with live database values from localStorage.
 */
function hydrateStudentDashboard(db) {
  const user = db.users.find((u) => u.role === "student") || db.users[0];

  const announcement = document.getElementById("site-announcement");
  if (announcement && db.siteConfig?.announcement) {
    announcement.textContent = db.siteConfig.announcement;
  }

  const streakText = document.getElementById("student-streak-text");
  if (streakText && user) {
    streakText.textContent = `Chuỗi học ${user.streak || 12} ngày! (+${user.xp || 1450} XP)`;
  }

  const welcomeBadge = document.getElementById("welcome-badge");
  if (welcomeBadge && user) {
    welcomeBadge.textContent = `Xin chào, ${user.name} (Sinh viên)`;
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

/**
 * Attach all interactive event listeners for the student dashboard.
 */
function bindEvents(db) {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "student";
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
      window.location.href = "student-code-explain.html";
    });
  }

  const ideBtn = document.getElementById("btn-open-ide");
  if (ideBtn) {
    ideBtn.addEventListener("click", () => {
      window.location.href = "student-code-editor.html";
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
      if (btn) openAssignmentInIDE(db, btn.dataset.assignmentId);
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
  const db = loadDB();
  hydrateStudentDashboard(db);
  bindEvents(db);
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
