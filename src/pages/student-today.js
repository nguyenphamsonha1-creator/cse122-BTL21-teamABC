import { db } from "../lib/db.js";
import { renderNavbar } from "../components/navbar.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents } from "../lib/auth.js";
import { saveSession } from "../lib/session.js";
import { renderStreakTree, shakeTree } from "../components/streak-tree.js";
import {
  getSelectedCourse,
  assignmentsForCourse,
  lessonsForCourse,
} from "../lib/course-store.js";
import { getQuizChapters } from "../lib/quiz-bank.js";
import {
  isLessonRead,
  touchStreak,
  getStreak,
  getXp,
  addXp,
  getLatestQuizResult,
} from "../lib/learning-progress.js";

function currentStudent() {
  return db.users.find((user) => user.role === "student") || db.users[0] || {};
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
  return (db.submissions || []).some(
    (item) =>
      item.studentName === studentName && item.assignmentTitle === assignmentTitle,
  );
}

function renderAssignments(student, course) {
  const list = course
    ? assignmentsForCourse(course.id)
    : db.assignments;
  if (!list.length) {
    return '<p class="text-sm fg-4">Chưa có bài tập cho môn này.</p>';
  }
  return list
    .map((item) => {
      const submitted = hasSubmitted(student.name, item.title);
      return `
        <div class="cs-today-item">
          <div class="min-w-0">
            <div class="fw-semibold text-sm fg-body">${escapeHtml(item.title)}</div>
            <div class="text-xs fg-4 mt-1">${escapeHtml(item.difficulty)} · ${escapeHtml(item.language)}</div>
          </div>
          <div class="d-flex flex-column align-items-end gap-1">
            <span class="cs-pill ${submitted ? "is-ok" : "is-warn"}">${submitted ? "Đã nộp" : "Chưa nộp"}</span>
            <button type="button" data-open-assignment="${escapeHtml(item.id)}" class="text-xs fw-semibold fg-primary cs-hover-underline">Làm bài →</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderLessons(course) {
  const list = course ? lessonsForCourse(course.id) : db.lessons;
  if (!list.length) {
    return '<p class="text-sm fg-4">Chưa có bài giảng cho môn này.</p>';
  }
  return list
    .map((lesson) => {
      const read = isLessonRead(lesson.id);
      return `
        <div class="cs-today-item">
          <div class="min-w-0">
            <div class="fw-semibold text-sm fg-body">${escapeHtml(lesson.title)}</div>
            <div class="text-xs fg-4 mt-1">${escapeHtml(lesson.topic || "Bài giảng")}</div>
          </div>
          <div class="d-flex flex-column align-items-end gap-1">
            <span class="cs-pill ${read ? "is-ok" : "is-warn"}">${read ? "Đã đọc" : "Chưa đọc"}</span>
            <button type="button" data-open-lesson="${escapeHtml(lesson.id)}" class="text-xs fw-semibold fg-primary cs-hover-underline">Đọc bài →</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderQuizzes(course) {
  const chapters = getQuizChapters().filter(
    (chapter) => !course || chapter.courseId === course.id,
  );
  if (!chapters.length) {
    return '<p class="text-sm fg-4">Chưa có bài kiểm tra cho môn này.</p>';
  }
  return chapters
    .map((chapter) => {
      const latest = getLatestQuizResult(chapter.courseId, chapter.chapterId);
      return `
        <div class="cs-today-item">
          <div class="min-w-0">
            <div class="fw-semibold text-sm fg-body">${escapeHtml(chapter.chapter)}</div>
            <div class="text-xs fg-4 mt-1">${chapter.count} câu hỏi</div>
          </div>
          <div class="d-flex flex-column align-items-end gap-1">
            <span class="cs-pill ${latest ? "is-ok" : "is-warn"}">${latest ? `Điểm ${latest.score}` : "Chưa làm"}</span>
            <button type="button" data-open-quiz="${escapeHtml(chapter.courseId)}" data-chapter="${escapeHtml(chapter.chapterId)}" class="text-xs fw-semibold fg-primary cs-hover-underline">Làm bài →</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  const student = currentStudent();
  const course = getSelectedCourse();
  const streak = Math.max(getStreak(), 1);
  const xp = getXp() + (Number(student.xp) || 0);

  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div>
        <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Hôm nay · ${escapeHtml(todayLabel())}${course ? ` · ${escapeHtml(course.icon || "📘")} ${escapeHtml(course.title)}` : ""}</p>
        <h1 class="text-2xl cs-fw-800 fg-body mt-2">Việc học hôm nay</h1>
        <p class="text-sm fg-3 mt-2">Xin chào ${escapeHtml(student.name || "Sinh viên")}. Hoàn thành các mục bên dưới để giữ chuỗi học tập.</p>
      </div>
      <div class="d-flex flex-wrap gap-3">
        <a href="student-courses.html" class="px-4 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">${course ? "🎓 Đổi môn học" : "🎓 Chọn môn học"}</a>
        <a href="student-attendance.html" class="px-4 py-3 rounded border cs-border-gray-300 text-sm fw-medium cs-hover-bg-gray-050">✅ Điểm danh</a>
      </div>
    </section>

    ${
      course
        ? ""
        : `<div class="bg-subtle-warning border cs-border-amber-200 rounded-7 p-5 text-sm cs-fg-amber-950">Bạn chưa chọn môn học. Hãy chọn môn để nội dung Hôm nay, Bài giảng và Trắc nghiệm theo đúng môn của bạn. <a href="student-courses.html" class="fw-semibold text-decoration-underline">Chọn môn ngay →</a></div>`
    }

    <section class="cs-grid-2-1">
      <div class="cs-grid-3">
        <div class="cs-today-col">
          <div class="d-flex align-items-center justify-content-between gap-2">
            <h2 class="fw-bold fg-body">📝 Bài tập phải làm</h2>
            <span class="cs-pill is-brand">${course ? assignmentsForCourse(course.id).length : db.assignments.length}</span>
          </div>
          <div class="cs-space-y-2">${renderAssignments(student, course)}</div>
          <a href="student-problem-list.html" class="text-xs fw-semibold fg-primary mt-auto cs-hover-underline">Xem tất cả bài tập →</a>
        </div>

        <div class="cs-today-col">
          <div class="d-flex align-items-center justify-content-between gap-2">
            <h2 class="fw-bold fg-body">📖 Bài phải đọc</h2>
            <span class="cs-pill is-brand">${course ? lessonsForCourse(course.id).length : db.lessons.length}</span>
          </div>
          <div class="cs-space-y-2">${renderLessons(course)}</div>
          <a href="student-learning-path.html" class="text-xs fw-semibold fg-primary mt-auto cs-hover-underline">Mở lộ trình bài giảng →</a>
        </div>

        <div class="cs-today-col">
          <div class="d-flex align-items-center justify-content-between gap-2">
            <h2 class="fw-bold fg-body">🧠 Trắc nghiệm phải làm</h2>
            <span class="cs-pill is-brand">${getQuizChapters().filter((c) => !course || c.courseId === course.id).length}</span>
          </div>
          <div class="cs-space-y-2">${renderQuizzes(course)}</div>
          <a href="student-quiz.html" class="text-xs fw-semibold fg-primary mt-auto cs-hover-underline">Mở trang trắc nghiệm →</a>
        </div>
      </div>

      <aside class="cs-space-y-4">
        <div id="streak-card" class="cs-streak-card">
          <div class="d-flex align-items-center justify-content-between gap-2">
            <div>
              <p class="text-xs fw-bold text-uppercase cs-fg-orange-600">Daily streak</p>
              <h2 class="text-lg fw-bold cs-fg-orange-600 mt-1">🔥 Chuỗi học ${streak} ngày!</h2>
              <p class="text-xs fg-3 mt-1">${xp} XP tích lũy</p>
            </div>
            <button id="btn-water-tree" type="button" class="px-4 py-2 rounded bg-primary cs-hover-bg-blue-700 fg-white text-xs fw-semibold">🌱 Tưới cây</button>
          </div>
          <div id="streak-tree" class="cs-streak-tree" title="Bấm vào cây để rung">
            ${renderStreakTree({ streak })}
          </div>
          <p class="text-xs fg-3 mt-3">Học đều mỗi ngày để cây streak lớn thêm và ra quả nhé! Cây ra quả từ ngày thứ 3.</p>
        </div>
        <div class="bg-body border border-subtle rounded-7 p-5 cs-space-y-2">
          <h3 class="fw-bold fg-body text-sm">Lối tắt</h3>
          <div class="d-flex flex-column gap-2">
            <a href="student-learning-path.html" class="text-sm fg-primary cs-hover-underline">📚 Bài giảng & lộ trình</a>
            <a href="student-code-editor.html" class="text-sm fg-primary cs-hover-underline">💻 Mở IDE làm bài</a>
            <a href="student-test-result.html" class="text-sm fg-primary cs-hover-underline">🧪 Xem kết quả test</a>
            <a href="student-game.html" class="text-sm fg-primary cs-hover-underline">🎮 Trò chơi ôn luyện</a>
          </div>
        </div>
      </aside>
    </section>
  `;
}

function openAssignment(id) {
  const assignment = db.assignments.find((item) => item.id === id);
  if (assignment) {
    saveSession({
      selectedAssignmentId: assignment.id,
      ideCode: assignment.starterCode,
      ideActiveFile: "solution",
      ideTestResults: [],
      ideOutput: `Đã tải đề bài: ${assignment.title}`,
    });
  }
  window.location.href = "student-code-editor.html";
}

function bindEvents() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.addEventListener("click", (event) => {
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

function boot() {
  renderNavbar("student", "student-today.html");
  render();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
