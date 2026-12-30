import { initLecturerNavigation } from "../components/navbar.js";
import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { renderClassCard, renderAssignmentRow, renderScheduleItem } from "../components/dashboard-cards.js";
import { escapeHtml, safeCreateIcons } from "../lib/ui.js";
import { loadSession, saveSession } from "../lib/session.js";

function getLecturers() {
  return (db.users || []).filter((u) => u.role === "lecturer");
}

function getActiveLecturer() {
  const lecturers = getLecturers();
  const session = loadSession();
  const match = lecturers.find((u) => u.id === session.currentUserId);
  return match || lecturers[0] || null;
}

function renderTeacherSwitcher(activeLecturer) {
  const wrap = document.getElementById("teacher-switcher-wrap");
  const switcher = document.getElementById("teacher-switcher");
  if (!switcher) return;

  const isDemo = loadSession().isDemo === true;
  if (wrap) {
    wrap.classList.toggle("d-none", !isDemo);
  }
  if (!isDemo) return;

  const lecturers = getLecturers();
  switcher.innerHTML = lecturers
    .map(
      (u) =>
        `<option value="${escapeHtml(u.id)}"${activeLecturer && u.id === activeLecturer.id ? " selected" : ""}>${escapeHtml(u.name)}</option>`,
    )
    .join("");
}

function generateClassCode(name) {
  const prefix = String(name || "CLS")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .toUpperCase()
    .slice(0, 6) || "CLS";
  const suffix = String(Date.now()).slice(-3);
  return `${prefix}-${suffix}`;
}

const MAX_UPCOMING_CLASSES = 4;

const WEEKDAY_PATTERNS = [
  { day: 0, regex: /chủ\s*nhật|chu\s*nhat|\bcn\b/i },
  { day: 1, regex: /thứ\s*2|thu\s*2|\bt2\b/i },
  { day: 2, regex: /thứ\s*3|thu\s*3|\bt3\b/i },
  { day: 3, regex: /thứ\s*4|thu\s*4|\bt4\b/i },
  { day: 4, regex: /thứ\s*5|thu\s*5|\bt5\b/i },
  { day: 5, regex: /thứ\s*6|thu\s*6|\bt6\b/i },
  { day: 6, regex: /thứ\s*7|thu\s*7|\bt7\b/i },
];

function getScheduleDayOfWeek(schedule) {
  if (typeof schedule?.dayOfWeek === "number" && schedule.dayOfWeek >= 0 && schedule.dayOfWeek <= 6) {
    return schedule.dayOfWeek;
  }
  const dateText = String(schedule?.date || "");
  const matched = WEEKDAY_PATTERNS.find(({ regex }) => regex.test(dateText));
  return matched ? matched.day : null;
}

function getScheduleDayOffset(schedule, now = new Date()) {
  const today = now.getDay();
  if (Array.isArray(schedule?.daysOfWeek) && schedule.daysOfWeek.length > 0) {
    const validDays = schedule.daysOfWeek.filter(
      (d) => typeof d === "number" && d >= 0 && d <= 6,
    );
    if (validDays.includes(today)) return 0;
    if (validDays.includes((today + 1) % 7)) return 1;
    return null;
  }
  const dayOfWeek = getScheduleDayOfWeek(schedule);
  if (dayOfWeek === null) return null;
  const offset = (dayOfWeek - today + 7) % 7;
  return offset === 0 || offset === 1 ? offset : null;
}

function getDayOffsetLabel(offset) {
  return offset === 0 ? "Hôm nay" : "Ngày mai";
}

function hydrateTeacherDashboard() {
  const activeLecturer = getActiveLecturer();
  renderTeacherSwitcher(activeLecturer);

  if (activeLecturer) {
    document.getElementById("welcome-badge").textContent = `Xin chào, ${activeLecturer.name}`;
  } else {
    document.getElementById("welcome-badge").textContent = "";
  }

  const allClasses = Array.isArray(db.classes) ? db.classes : [];
  const teacherClasses = activeLecturer
    ? allClasses.filter((cls) => cls.teacherId === activeLecturer.id)
    : [];
  const teacherClassIds = new Set(teacherClasses.map((cls) => cls.id));
  const teacherClassById = new Map(teacherClasses.map((cls) => [cls.id, cls]));

  const teacherLessons = (db.lessons || []).filter((lesson) => teacherClassIds.has(lesson.classId));
  const teacherAssignments = (db.assignments || []).filter((ass) => teacherClassIds.has(ass.classId));

  const now = new Date();
  const upcomingEntries = (db.schedules || [])
    .filter((schedule) => teacherClassIds.has(schedule.classId))
    .map((schedule) => {
      const dayOffset = getScheduleDayOffset(schedule, now);
      return dayOffset === null ? null : { schedule, dayOffset };
    })
    .filter(Boolean)
    .sort(
      (a, b) =>
        a.dayOffset - b.dayOffset ||
        String(a.schedule.date || "").localeCompare(String(b.schedule.date || "")),
    );

  const upcomingClassMap = new Map();
  for (const entry of upcomingEntries) {
    if (!upcomingClassMap.has(entry.schedule.classId) && upcomingClassMap.size < MAX_UPCOMING_CLASSES) {
      upcomingClassMap.set(entry.schedule.classId, entry);
    }
  }

  const upcomingClassIds = new Set(upcomingClassMap.keys());
  const upcomingClasses = [...upcomingClassMap.keys()]
    .map((classId) => teacherClassById.get(classId))
    .filter(Boolean);

  const upcomingSchedules = upcomingEntries
    .filter((entry) => upcomingClassIds.has(entry.schedule.classId))
    .map((entry) => {
      const cls = teacherClassById.get(entry.schedule.classId);
      const sessionType =
        entry.schedule.type ||
        (/thực\s*hành|lab/i.test(String(entry.schedule.title || "")) ? "Thực hành" : "Lý thuyết");
      return {
        ...entry.schedule,
        title: cls ? `${sessionType}: ${cls.name}` : entry.schedule.title,
        date: `${getDayOffsetLabel(entry.dayOffset)} · ${entry.schedule.date}`,
      };
    });

  const summary = document.getElementById("classes-summary");
  if (summary) {
    summary.textContent = `${upcomingClasses.length} lớp trong hôm nay & ngày mai (tổng ${teacherClasses.length} lớp)`;
  }

  document.getElementById("classes-grid").innerHTML = upcomingClasses
    .map((cls) =>
      renderClassCard(cls, {
        lessonCount: teacherLessons.filter((l) => l.classId === cls.id).length,
        assignmentCount: teacherAssignments.filter((a) => a.classId === cls.id).length,
      }),
    )
    .join("") || '<p class="text-sm fg-3">Không có lớp nào có lịch dạy trong hôm nay và ngày mai.</p>';

  document.getElementById("assignments-list").innerHTML = teacherAssignments
    .map((assignment) => renderAssignmentRow({ ...assignment, actionLabel: "Cấu hình bộ test" }))
    .join("") || '<p class="p-6 text-sm fg-3">Chưa có bài tập thuộc các lớp của bạn.</p>';

  document.getElementById("schedules-list").innerHTML = upcomingSchedules
    .map(renderScheduleItem)
    .join("") || '<p class="text-sm fg-3">Không có lịch học trong hôm nay và ngày mai.</p>';

  safeCreateIcons();
}

function toggleCreateClassForm(forceOpen) {
  const form = document.getElementById("create-class-form");
  if (!form) return;
  const shouldOpen = typeof forceOpen === "boolean" ? forceOpen : form.classList.contains("d-none");
  form.classList.toggle("d-none", !shouldOpen);
  if (shouldOpen) {
    document.getElementById("class-name-input")?.focus();
  }
}

function handleCreateClassSubmit(event) {
  event.preventDefault();
  const activeLecturer = getActiveLecturer();
  if (!activeLecturer) {
    showToast("Không tìm thấy tài khoản giảng viên hiện tại.");
    return;
  }

  const name = document.getElementById("class-name-input").value.trim();
  const topic = document.getElementById("class-topic-input").value.trim();
  const codeInput = document.getElementById("class-code-input").value.trim();
  const theme = document.getElementById("class-theme-select").value || "standard";
  const studentCountRaw = Number(document.getElementById("class-student-count-input").value);
  const studentCount = Number.isFinite(studentCountRaw) && studentCountRaw >= 0 ? Math.floor(studentCountRaw) : 0;
  const isPublic = document.getElementById("class-public-input").checked;
  const description = document.getElementById("class-description-input").value.trim();

  if (!name || !topic) {
    showToast("Vui lòng nhập tên lớp và chủ đề.");
    return;
  }

  const newClass = {
    id: `cls-${Date.now()}`,
    name,
    topic,
    description,
    teacherId: activeLecturer.id,
    code: codeInput || generateClassCode(name),
    theme,
    isPublic,
    studentCount,
    createdAt: new Date().toISOString(),
  };

  if (!Array.isArray(db.classes)) {
    db.classes = [];
  }
  db.classes.unshift(newClass);
  saveDB();

  event.target.reset();
  document.getElementById("class-public-input").checked = true;
  document.getElementById("class-student-count-input").value = "0";
  toggleCreateClassForm(false);
  hydrateTeacherDashboard();
  showToast(`Đã tạo lớp "${name}".`);
}

function bindEvents() {
  document.getElementById("teacher-switcher")?.addEventListener("change", (event) => {
    saveSession({ currentUserId: event.target.value });
    hydrateTeacherDashboard();
  });

  document.getElementById("btn-view-all-classes")?.addEventListener("click", () => {
    showToast("Trang danh sách tất cả lớp học đang được phát triển.");
  });

  document.getElementById("btn-toggle-create-class")?.addEventListener("click", () => {
    toggleCreateClassForm();
  });

  document.getElementById("btn-cancel-create-class")?.addEventListener("click", () => {
    toggleCreateClassForm(false);
  });

  document.getElementById("create-class-form")?.addEventListener("submit", handleCreateClassSubmit);

  document.getElementById("assignments-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-assignment-id]");
    if (!button) return;
    saveSession({ selectedAssignmentId: button.dataset.assignmentId });
    window.location.href = "teacher-test-case-build.html";
  });

  document.getElementById("btn-join-online-class").addEventListener("click", () => {
    showToast("Đang kết nối phòng họp trực tuyến Codeskill Meet...");
  });
}

function boot() {
  initLecturerNavigation("teacher-dashboard.html");
  hydrateTeacherDashboard();
  bindEvents();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
