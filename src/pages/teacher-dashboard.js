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
  const switcher = document.getElementById("teacher-switcher");
  if (!switcher) return;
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

function hydrateTeacherDashboard() {
  const activeLecturer = getActiveLecturer();
  renderTeacherSwitcher(activeLecturer);

  if (activeLecturer) {
    document.getElementById("welcome-badge").textContent = `Xin chào, ${activeLecturer.name}`;
  } else {
    document.getElementById("welcome-badge").textContent = "";
  }

  if (db.siteConfig?.announcement) {
    document.getElementById("site-announcement").textContent = db.siteConfig.announcement;
  }

  const allClasses = Array.isArray(db.classes) ? db.classes : [];
  const teacherClasses = activeLecturer
    ? allClasses.filter((cls) => cls.teacherId === activeLecturer.id)
    : [];
  const teacherClassIds = new Set(teacherClasses.map((cls) => cls.id));

  const teacherLessons = (db.lessons || []).filter((lesson) => teacherClassIds.has(lesson.classId));
  const teacherAssignments = (db.assignments || []).filter((ass) => teacherClassIds.has(ass.classId));
  const teacherAssignmentTitles = new Set(teacherAssignments.map((ass) => ass.title));
  const teacherSchedules = (db.schedules || []).filter(
    (schedule) => !schedule.classId || teacherClassIds.has(schedule.classId),
  );
  const teacherSubmissions = (db.submissions || []).filter((sub) =>
    teacherAssignmentTitles.has(sub.assignmentTitle),
  );
  const passed = teacherSubmissions.filter((sub) => String(sub.status).startsWith("PASS")).length;
  const totalStudents = teacherClasses.reduce(
    (sum, cls) => sum + (Number.isFinite(Number(cls.studentCount)) ? Number(cls.studentCount) : 0),
    0,
  );

  document.getElementById("classes-count").textContent = teacherClasses.length;
  document.getElementById("students-count").textContent = totalStudents;
  document.getElementById("assignments-count").textContent = teacherAssignments.length;
  document.getElementById("pass-rate").textContent = teacherSubmissions.length
    ? `${Math.round((passed / teacherSubmissions.length) * 100)}%`
    : "—";

  const summary = document.getElementById("classes-summary");
  if (summary) {
    summary.textContent = `${teacherClasses.length} lớp · ${totalStudents} học sinh`;
  }

  document.getElementById("classes-grid").innerHTML = teacherClasses
    .map((cls) =>
      renderClassCard(cls, {
        lessonCount: teacherLessons.filter((l) => l.classId === cls.id).length,
        assignmentCount: teacherAssignments.filter((a) => a.classId === cls.id).length,
      }),
    )
    .join("") || '<p class="text-sm fg-3">Chưa có lớp học nào. Nhấn "Tạo lớp mới" để bắt đầu.</p>';

  document.getElementById("assignments-list").innerHTML = teacherAssignments
    .map((assignment) => renderAssignmentRow({ ...assignment, actionLabel: "Cấu hình bộ test" }))
    .join("") || '<p class="p-6 text-sm fg-3">Chưa có bài tập thuộc các lớp của bạn.</p>';

  document.getElementById("schedules-list").innerHTML = teacherSchedules
    .map(renderScheduleItem)
    .join("") || '<p class="text-sm fg-3">Chưa có lịch học.</p>';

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
