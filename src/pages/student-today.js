import { fetchAssignments } from "../lib/data/assignments.js";
import {
  getSubmissionsForUser,
  resolveActiveUser,
} from "../lib/submission.js";
import { fetchSubmissionsByStudent } from "../lib/data/submissions.js";
import { loadSession, saveSession } from "../lib/session.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderStreakTree, shakeTree } from "../components/streak-tree.js";
import {
  ensureAssignmentsData,
  ensureCoursesData,
  getLessons,
  getCourses,
  getSelectedCourse,
  selectCourse,
  assignmentsForCourse,
  lessonsForCourse,
  resolveActiveStudentFromApi,
} from "../lib/course-store.js";
import {
  renderLoadingState,
  renderEmptyState,
  renderErrorState,
  formatApiError,
} from "../components/async-state.js";
import { fetchQuizChapters } from "../lib/data/quiz.js";
import {
  isLessonRead,
  touchStreak,
  getStreak,
  getXp,
  addXp,
  getLatestQuizResult,
} from "../lib/learning-progress.js";

const quizState = {
  status: "loading",
  chapters: [],
  errorMessage: "",
};

const assignmentsState = {
  status: "loading",
  list: [],
  errorMessage: "",
};

const submissionsState = {
  status: "loading",
  list: [],
  errorMessage: "",
};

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

function todayLabel() {
  return new Date().toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function hasSubmitted(studentName, assignmentTitle) {
  const student = currentStudent();
  return getSubmissionsForUser(submissionsState.list, student).some(
    (item) =>
      item.studentName === studentName && item.assignmentTitle === assignmentTitle,
  );
}

function pendingAssignments(student, course) {
  const list = course
    ? assignmentsForCourse(course.id, assignmentsState.list)
    : assignmentsState.list;
  return list.filter((item) => !hasSubmitted(student.name, item.title));
}

function pendingLessons(course) {
  const list = course ? lessonsForCourse(course.id) : getLessons();
  return list.filter((lesson) => !isLessonRead(lesson.id));
}

function pendingQuizzes(course) {
  return quizState.chapters
    .filter((chapter) => !course || chapter.courseId === course.id)
    .filter((chapter) => !getLatestQuizResult(chapter.courseId, chapter.chapterId));
}

function emptyState(text) {
  return `<p class="cs-today-empty">${text}</p>`;
}

function todayButton(attr, title) {
  return `
    <button type="button" class="cs-today-btn" ${attr} title="${escapeHtml(title)}">
      <span class="cs-today-btn-title">${escapeHtml(title)}</span>
    </button>
  `;
}

function renderAssignments(student, course) {
  if (assignmentsState.status === "loading") {
    return renderLoadingState({ message: "Đang tải bài tập...", compact: true });
  }
  if (assignmentsState.status === "error") {
    return renderErrorState({
      title: "Không tải được bài tập",
      message: assignmentsState.errorMessage,
      compact: true,
    });
  }
  const list = pendingAssignments(student, course);
  if (!list.length) return emptyState("✓ Đã xong — không còn bài tập nào.");
  return list
    .map((item) => todayButton(`data-open-assignment="${escapeHtml(item.id)}"`, item.title))
    .join("");
}

function renderLessons(course) {
  const list = pendingLessons(course);
  if (!list.length) return emptyState("✓ Đã xong — không còn bài phải đọc.");
  return list
    .map((lesson) => todayButton(`data-open-lesson="${escapeHtml(lesson.id)}"`, lesson.title))
    .join("");
}

function renderQuizzes(course) {
  if (quizState.status === "loading") {
    return renderLoadingState({ message: "Đang tải bài kiểm tra...", compact: true });
  }
  if (quizState.status === "error") {
    return renderErrorState({
      title: "Không tải được trắc nghiệm",
      message: quizState.errorMessage,
      compact: true,
    });
  }
  const available = quizState.chapters.filter((chapter) => !course || chapter.courseId === course.id);
  if (!available.length) {
    return renderEmptyState({
      title: "Chưa có bài kiểm tra",
      compact: true,
    });
  }
  const list = pendingQuizzes(course);
  if (!list.length) return emptyState("✓ Đã xong — không còn bài kiểm tra nào.");
  return list
    .map((chapter) =>
      todayButton(
        `data-open-quiz="${escapeHtml(chapter.courseId)}" data-chapter="${escapeHtml(chapter.chapterId)}"`,
        chapter.chapter,
      ),
    )
    .join("");
}

function renderCoursePicker() {
  const courses = getCourses();
  return `
    <section class="cs-today-card">
      <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Hôm nay · ${escapeHtml(todayLabel())}</p>
      <h1 class="text-2xl cs-fw-800 fg-body mt-1">Chọn lớp học</h1>
      <p class="text-sm fg-3 mt-2">Chọn lớp để bắt đầu việc học hôm nay. Lớp đã chọn sẽ được ghi nhớ cho lần sau.</p>
      <div class="cs-chapter-card mt-4">
        <div class="cs-chapter-body">
          ${courses
            .map((course) => {
              const lessonCount = lessonsForCourse(course.id).length;
              const assignmentCount = assignmentsForCourse(course.id, assignmentsState.list).length;
              return `
                <button type="button" class="cs-chapter-row" data-pick-course="${escapeHtml(course.id)}">
                  <span class="cs-chapter-row-title">${escapeHtml(course.icon || "📘")} ${escapeHtml(course.title)}<span class="cs-chapter-row-sub">${escapeHtml(course.description || "")} · ${lessonCount} bài giảng · ${assignmentCount} bài tập</span></span>
                  <span class="cs-pill is-brand">Chọn</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>
    </section>
  `;
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const student = currentStudent();
  const course = getSelectedCourse();
  if (!course) {
    root.innerHTML = renderCoursePicker();
    return;
  }
  const streak = Math.max(getStreak(), 1);
  const xp = getXp() + (Number(student.xp) || 0);

  const quizTotal =
    quizState.status === "ready"
      ? quizState.chapters.filter((c) => !course || c.courseId === course.id).length
      : 0;
  const quizPending = quizState.status === "ready" ? pendingQuizzes(course).length : 0;

  root.innerHTML = `
    <section class="cs-today-card">
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Hôm nay · ${escapeHtml(todayLabel())}${course ? ` · ${escapeHtml(course.icon || "📘")} ${escapeHtml(course.title)}` : ""}</p>
          <h1 class="text-2xl cs-fw-800 fg-body mt-1">Việc học hôm nay</h1>
        </div>
        <span class="cs-pill is-brand">Xin chào ${escapeHtml(student.name || "Sinh viên")}</span>
      </div>

      <div class="cs-today-layout mt-5">
        <div class="cs-grid-3">
          <div class="cs-today-col">
            <div class="cs-today-head">
              <h2 class="fw-bold fg-body">🧪 Bài phải làm</h2>
              <span class="cs-pill is-warn">${pendingAssignments(student, course).length}</span>
            </div>
            <div class="cs-today-list">${renderAssignments(student, course)}</div>
          </div>

          <div class="cs-today-col">
            <div class="cs-today-head">
              <h2 class="fw-bold fg-body">📖 Bài phải đọc</h2>
              <span class="cs-pill is-warn">${pendingLessons(course).length}</span>
            </div>
            <div class="cs-today-list">${renderLessons(course)}</div>
          </div>

          <div class="cs-today-col">
            <div class="cs-today-head">
              <h2 class="fw-bold fg-body">📝 Trắc nghiệm phải làm</h2>
              <span class="cs-pill is-warn">${quizState.status === "ready" ? quizPending : "—"}</span>
            </div>
            <div class="cs-today-list">${renderQuizzes(course)}</div>
            <p class="text-xs fg-4 mt-auto">${quizState.status === "loading" ? "Đang đồng bộ..." : quizState.status === "error" ? "Lỗi kết nối API" : quizTotal ? `Đã làm ${Math.max(quizTotal - quizPending, 0)}/${quizTotal} chương` : "Chưa có bài kiểm tra"}</p>
          </div>
        </div>

        <aside class="cs-streak-card">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <div>
              <p class="text-xs fw-bold text-uppercase cs-fg-orange-600">Daily streak</p>
              <h2 class="text-lg fw-bold cs-fg-orange-600 mt-1">🔥 Chuỗi học ${streak} ngày</h2>
            </div>
            <button id="btn-water-tree" type="button" class="cs-water-btn">🌱 Tưới cây</button>
          </div>
          <div id="streak-tree" class="cs-streak-tree" title="Bấm vào cây để rung">
            ${renderStreakTree({ streak })}
          </div>
          <p class="text-xs fg-3 text-center">${xp} XP tích lũy · Học đều mỗi ngày để cây lớn thêm nhé!</p>
        </aside>
      </div>
    </section>
  `;
}

function openAssignment(id) {
  const assignment = assignmentsState.list.find((item) => item.id === id);
  if (assignment) {
    saveSession({
      selectedAssignmentId: assignment.id,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${assignment.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
}

async function loadAssignments() {
  assignmentsState.status = "loading";
  assignmentsState.errorMessage = "";
  render();
  try {
    assignmentsState.list = await fetchAssignments({ includeTestCases: false });
    assignmentsState.status = "ready";
  } catch (error) {
    assignmentsState.list = [];
    assignmentsState.status = "error";
    assignmentsState.errorMessage = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

async function loadQuizChapters() {
  quizState.status = "loading";
  quizState.errorMessage = "";
  render();
  safeCreateIcons();
  try {
    quizState.chapters = await fetchQuizChapters();
    quizState.status = "ready";
  } catch (error) {
    quizState.chapters = [];
    quizState.status = "error";
    quizState.errorMessage = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

async function loadSubmissions() {
  submissionsState.status = "loading";
  submissionsState.errorMessage = "";
  try {
    const user = currentStudent();
    submissionsState.list = await fetchSubmissionsByStudent(String(user.id || ""));
    submissionsState.status = "ready";
  } catch (error) {
    submissionsState.list = [];
    submissionsState.status = "error";
    submissionsState.errorMessage = formatApiError(error);
  }
  render();
  safeCreateIcons();
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-async-retry]")) {
      if (assignmentsState.status === "error") {
        loadAssignments();
      } else if (submissionsState.status === "error") {
        loadSubmissions();
      } else {
        loadQuizChapters();
      }
      return;
    }
    const pickCourseBtn = event.target.closest("[data-pick-course]");
    if (pickCourseBtn) {
      const courseId = pickCourseBtn.dataset.pickCourse;
      selectCourse(courseId);
      const picked = getSelectedCourse();
      showToast(`Đã chọn lớp ${picked ? picked.title : ""}`.trim());
      render();
      safeCreateIcons();
      return;
    }
    const assignmentBtn = event.target.closest("[data-open-assignment]");
    if (assignmentBtn) {
      openAssignment(assignmentBtn.dataset.openAssignment);
      return;
    }
    const lessonBtn = event.target.closest("[data-open-lesson]");
    if (lessonBtn) {
      saveSession({ selectedLessonId: lessonBtn.dataset.openLesson, activeDebugStep: 0 });
      window.location.href = "student-code-explain.html";
      return;
    }
    const quizBtn = event.target.closest("[data-open-quiz]");
    if (quizBtn) {
      saveSession({
        quizCourseId: quizBtn.dataset.openQuiz,
        quizChapterId: quizBtn.dataset.chapter,
      });
      window.location.href = "student-quiz.html";
      return;
    }
    if (event.target.closest("#streak-tree")) {
      shakeTree(document.getElementById("streak-tree"));
      showToast("🌿 Cây streak rung nhẹ — cố gắng học đều nhé!");
      return;
    }
    if (event.target.closest("#btn-water-tree")) {
      addXp(5);
      touchStreak();
      showToast("🌱 Đã tưới cây! +5 XP. Cố lên nhé!");
      render();
      shakeTree(document.getElementById("streak-tree"));
      safeCreateIcons();
    }
  });
  bindRoleAndLogoutEvents("student");
}

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-today.html");
  initLayout();
  render();
  bindEvents();
  safeCreateIcons();
  await loadActiveStudent();
  render();
  // Khóa học/bài giảng tải từ API (P4.9); loadAssignments dùng cache này.
  try {
    await ensureAssignmentsData();
    await ensureCoursesData();
  } catch {
    // Trang hiển thị trạng thái lỗi riêng cho từng khối dữ liệu.
  }
  loadAssignments();
  loadQuizChapters();
  loadSubmissions();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
