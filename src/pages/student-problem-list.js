import { db } from "../lib/db.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { loadSession, saveSession as persistSession } from "../lib/session.js";
import { getCourses, getCourse } from "../lib/course-store.js";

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
  if (typeof saved.courseFilter === "string")
    state.courseFilter = saved.courseFilter;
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

function populateLanguageFilter() {
  const select = document.getElementById("problem-lang-filter");
  if (!select) return;
  const langs = [];
  db.assignments.forEach((a) => {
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

function renderProblems() {
  const grid = document.getElementById("problem-list-grid");
  if (!grid) return;

  const q = state.searchQuery.trim().toLowerCase();
  const langFilter = languageKey(state.languageFilter);
  const courseFilter = state.courseFilter;
  const selectedCourse =
    courseFilter !== "Tất cả" ? getCourse(courseFilter) : null;
  const filtered = db.assignments.filter((a) => {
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

  const countEl = document.getElementById("problem-count");
  if (countEl) countEl.textContent = `${filtered.length} bài tập`;

  grid.innerHTML =
    filtered
      .map(
        (a) => `
          <article class="bg-body border rounded-7 p-6">
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
              <span class="text-xs fg-emphasis-primary fw-semibold">${escapeHtml(a.topic)}</span>
              <div class="d-flex flex-wrap align-items-center gap-2">
                <span class="text-xs cs-bg-gray-100 fg-3 px-3 py-1 rounded-3 font-monospace text-uppercase">${escapeHtml(languageLabel(a.language))}</span>
                <span class="text-xs fg-4">${escapeHtml(a.difficulty)}</span>
              </div>
            </div>
            <h2 class="fw-bold mt-3">${escapeHtml(a.title)}</h2>
            <p class="text-sm fg-3 mt-3">${escapeHtml(a.description)}</p>
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mt-5">
              <button type="button" data-assignment-id="${escapeHtml(a.id)}" class="px-5 py-3 rounded bg-primary fg-white text-sm">Mở trên IDE</button>
              <span class="text-xs fg-4">Tỉ lệ gặp khó: ${Number(a.struggleRate) || 0}%</span>
            </div>
          </article>
        `,
      )
      .join("") ||
    `<p class="text-sm fg-4">Không tìm thấy bài tập.</p>`;
}

function bindEvents() {
  bindRoleAndLogoutEvents();

  populateLanguageFilter();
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
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) openAssignmentInIDE(btn.dataset.assignmentId);
    });
  }
}

function boot() {
  renderNavbar("student", "student-problem-list.html");
  restoreSession();
  renderProblems();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
