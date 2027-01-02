import { fetchAssignments } from "../lib/data/assignments.js";
import {
  getSubmissionsForUser,
  resolveActiveUser,
} from "../lib/submission.js";
import {
  fetchSubmissionsByStudent,
} from "../lib/data/submissions.js";
import { loadSession, saveSession as persistSession } from "../lib/session.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import {
  ensureAssignmentsData,
  ensureCoursesData,
  getCourses,
  getCourse,
  getSelectedCourse,
  resolveActiveStudentFromApi,
} from "../lib/course-store.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

let loadedAssignments = [];

const LANGUAGE_LABELS = {
  python: "Python",
  cpp: "C++",
  c: "C",
  java: "Java",
  javascript: "JavaScript",
  js: "JavaScript",
  sql: "SQL",
};

function languageKey(lang) {
  return String(lang || "").toLowerCase();
}

function languageLabel(lang) {
  const key = languageKey(lang);
  return LANGUAGE_LABELS[key] || key.toUpperCase() || "Khác";
}

let state = {
  searchQuery: "",
  difficultyFilter: "Tất cả",
  languageFilter: "Tất cả",
  courseFilter: "Tất cả",
};

function saveSession(patch = {}) {
  persistSession({ ...state, ...patch });
}

function restoreSession() {
  const saved = loadSession();
  if (typeof saved.searchQuery === "string")
    state.searchQuery = saved.searchQuery;
  if (typeof saved.difficultyFilter === "string")
    state.difficultyFilter = saved.difficultyFilter;
  if (typeof saved.languageFilter === "string")
    state.languageFilter = saved.languageFilter;
  if (typeof saved.courseFilter === "string") {
    state.courseFilter = saved.courseFilter;
  } else {
    const selected = getSelectedCourse();
    if (selected) state.courseFilter = selected.id;
  }
}

function populateCourseFilter() {
  const select = document.getElementById("problem-course-filter");
  if (!select) return;
  const courses = getCourses();
  select.innerHTML =
    '<option value="Tất cả">Khóa học: Tất cả</option>' +
    courses
      .map(
        (course) =>
          `<option value="${escapeHtml(course.id)}">Khóa học: ${escapeHtml(course.title)}</option>`,
      )
      .join("");
  if (
    state.courseFilter !== "Tất cả" &&
    !courses.some((course) => course.id === state.courseFilter)
  ) {
    state.courseFilter = "Tất cả";
  }
  select.value = state.courseFilter;
}

function openAssignmentInIDE(id) {
  const ass = loadedAssignments.find((a) => a.id === id);
  if (ass) {
    saveSession({
      selectedAssignmentId: ass.id,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${ass.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
}

function populateLanguageFilter() {
  const select = document.getElementById("problem-lang-filter");
  if (!select) return;
  const langs = [];
  loadedAssignments.forEach((a) => {
    const key = languageKey(a.language);
    if (key && !langs.includes(key)) langs.push(key);
  });
  select.innerHTML =
    '<option value="Tất cả">Ngôn ngữ: Tất cả</option>' +
    langs
      .map(
        (lang) =>
          `<option value="${escapeHtml(lang)}">Ngôn ngữ: ${escapeHtml(languageLabel(lang))}</option>`,
      )
      .join("");
  const savedLang = languageKey(state.languageFilter);
  if (savedLang !== "tất cả" && !langs.includes(savedLang)) {
    state.languageFilter = "Tất cả";
  }
  select.value = savedLang === "tất cả" ? "Tất cả" : savedLang;
}

let activeStudent = {};

function currentStudent() {
  return activeStudent;
}

async function loadActiveStudent() {
  try {
    activeStudent = await resolveActiveStudentFromApi();
  } catch {
    activeStudent = {};
  }
}

/**
 * Trạng thái bài nộp tải từ API (/submissions) — không đọc db.submissions
 * trong localStorage (P4.8).
 */
let submissionsState = { status: "loading", list: [], errorMessage: "" };

async function loadSubmissionsForStudent() {
  submissionsState = { status: "loading", list: [], errorMessage: "" };
  try {
    const user = currentStudent();
    const list = await fetchSubmissionsByStudent(String(user.id || ""));
    submissionsState = { status: "ready", list, errorMessage: "" };
  } catch (error) {
    submissionsState = {
      status: "error",
      list: [],
      errorMessage: formatApiError(error),
    };
  }
  renderProblems();
  safeCreateIcons();
}

/**
 * Bài nộp chỉ thuộc về user hiện hành, không tính bài của sinh viên khác.
 * @returns {Array<Record<string, any>>}
 */
function ownSubmissions() {
  return getSubmissionsForUser(submissionsState.list, currentStudent());
}

function submissionFor(student, assignment) {
  return ownSubmissions().find(
    (item) => item.studentName === student.name && item.assignmentTitle === assignment.title,
  );
}

function renderProblems() {
  const grid = document.getElementById("problem-list-grid");
  if (!grid) return;

  if (submissionsState.status === "error") {
    const banner = document.getElementById("submissions-banner");
    if (banner) {
      banner.innerHTML = `<div class="p-4">${renderErrorState({
        title: "Không thể tải danh sách bài nộp",
        message: submissionsState.errorMessage,
        retryAttr: "data-submissions-retry",
        compact: true,
      })}</div>`;
    }
  } else if (submissionsState.status === "loading") {
    const banner = document.getElementById("submissions-banner");
    if (banner) {
      banner.innerHTML = `<p class="text-sm fg-4">Đang tải thông tin bài nộp...</p>`;
    }
  } else {
    const banner = document.getElementById("submissions-banner");
    if (banner) banner.innerHTML = "";
  }

  const q = state.searchQuery.trim().toLowerCase();
  const langFilter = languageKey(state.languageFilter);
  const courseFilter = state.courseFilter;
  const selectedCourse =
    courseFilter !== "Tất cả" ? getCourse(courseFilter) : null;
  const filtered = loadedAssignments.filter((a) => {
    const okQuery =
      !q ||
      [a.title, a.topic, languageLabel(a.language)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    const okDiff =
      state.difficultyFilter === "Tất cả" ||
      a.difficulty === state.difficultyFilter;
    const okLang =
      langFilter === "tất cả" || languageKey(a.language) === langFilter;
    const okCourse =
      !selectedCourse ||
      languageKey(a.language) === languageKey(selectedCourse.language);
    return okQuery && okDiff && okLang && okCourse;
  });

  const current = currentStudent();
  const submittedCount = filtered.filter((a) => submissionFor(current, a)).length;
  const titleEl = document.getElementById("problem-course-title");
  if (titleEl) titleEl.textContent = selectedCourse ? selectedCourse.title : "Tất cả khóa học";
  const submittedEl = document.getElementById("problem-submitted");
  if (submittedEl) submittedEl.textContent = `Đã nộp ${submittedCount} / ${filtered.length} bài`;

  const courses = getCourses();
  const courseForAssignment = (assignment) =>
    courses.find(
      (course) => languageKey(course.language) === languageKey(assignment.language),
    ) || null;

  const groups = [];
  filtered.forEach((a) => {
    const course = courseForAssignment(a);
    const key = course ? course.id : "other";
    const title = course ? course.title : "Khác";
    let group = groups.find((item) => item.key === key);
    if (!group) {
      group = { key, title, items: [] };
      groups.push(group);
    }
    group.items.push(a);
  });

  grid.innerHTML =
    groups
      .map(
        (group, index) => `
          <details class="cs-chapter-card"${index === 0 ? " open" : ""}>
            <summary class="cs-chapter-summary">
              <i data-lucide="chevron-right" class="cs-chapter-chevron"></i>
              <span class="cs-chapter-icon"><i data-lucide="folder"></i></span>
              <span class="cs-chapter-head">
                <span class="cs-chapter-title">${escapeHtml(group.title)}</span>
                <span class="cs-chapter-meta">${group.items.length} bài</span>
              </span>
            </summary>
            <div class="cs-chapter-body">
              ${group.items
                .map((a) => {
                  const sub = submissionFor(current, a);
                  return `
                    <button type="button" class="cs-problem-row" data-assignment-id="${escapeHtml(a.id)}">
                      <span class="cs-problem-icon"><i data-lucide="code-2"></i></span>
                      <span class="cs-problem-main">
                        <span class="cs-problem-title">${escapeHtml(a.title)}</span>
                        <span class="cs-problem-meta">${escapeHtml(a.topic || "Bài tập")} · ${escapeHtml(a.difficulty)} · ${escapeHtml(languageLabel(a.language))}</span>
                      </span>
                      <span class="cs-problem-side">
                        ${sub ? `<span class="cs-problem-status">${escapeHtml(sub.status || "Đã nộp")}</span>` : ""}
                        <span class="cs-pill ${sub ? "is-ok" : "is-warn"}">${sub ? "Đã nộp" : "Chưa nộp"}</span>
                        <span class="cs-problem-open">IDE</span>
                      </span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          </details>
        `,
      )
      .join("") || `<p class="text-sm fg-4">Không tìm thấy bài tập.</p>`;
  safeCreateIcons();
}

async function loadAssignments() {
  const grid = document.getElementById("problem-list-grid");
  if (!grid) return;

  grid.innerHTML = `<div class="p-4">${renderLoadingState({
    message: "Đang tải danh sách bài tập...",
    compact: true,
  })}</div>`;

  try {
    // Khóa học + bài tập đi qua API (P4.9): lọc theo ngôn ngữ của khóa học.
    await ensureAssignmentsData();
    await ensureCoursesData();
    loadedAssignments = await fetchAssignments({ includeTestCases: false });
    populateLanguageFilter();
    renderProblems();
  } catch (error) {
    loadedAssignments = [];
    grid.innerHTML = `<div class="p-4">${renderErrorState({
      title: "Không thể tải danh sách bài tập",
      message: formatApiError(error),
      retryAttr: "data-assignments-retry",
      compact: true,
    })}</div>`;
  }
  safeCreateIcons();
}

function bindEvents() {
  bindRoleAndLogoutEvents();

  populateCourseFilter();

  const searchInput = document.getElementById("problem-search");
  if (searchInput) {
    searchInput.value = state.searchQuery;
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      saveSession();
      renderProblems();
    });
  }

  const diffSelect = document.getElementById("problem-diff-filter");
  if (diffSelect) {
    diffSelect.value = state.difficultyFilter;
    diffSelect.addEventListener("change", (e) => {
      state.difficultyFilter = e.target.value;
      saveSession();
      renderProblems();
    });
  }

  const langSelect = document.getElementById("problem-lang-filter");
  if (langSelect) {
    langSelect.addEventListener("change", (e) => {
      state.languageFilter = e.target.value;
      saveSession();
      renderProblems();
    });
  }

  const courseSelect = document.getElementById("problem-course-filter");
  if (courseSelect) {
    courseSelect.addEventListener("change", (e) => {
      state.courseFilter = e.target.value;
      saveSession();
      renderProblems();
    });
  }

  const grid = document.getElementById("problem-list-grid");
  if (grid) {
    grid.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadAssignments();
        return;
      }
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) openAssignmentInIDE(btn.dataset.assignmentId);
    });
  }

  const banner = document.getElementById("submissions-banner");
  if (banner) {
    banner.addEventListener("click", (e) => {
      if (e.target.closest("[data-submissions-retry]")) {
        loadSubmissionsForStudent();
      }
    });
  }
}

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-problem-list.html");
  initLayout();
  restoreSession();
  bindEvents();
  await loadActiveStudent();
  loadAssignments();
  loadSubmissionsForStudent();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
