import { db, saveDB } from "../../static/js/new/main.js";

const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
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

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function renderAssignmentsTable() {
  const tbody = document.getElementById("manage-assignments-body");
  if (!tbody) return;
  tbody.innerHTML = db.assignments
    .map(
      (a) => `
        <tr>
          <td class="p-3 font-semibold">${escapeHtml(a.title)}</td>
          <td class="p-3">${escapeHtml(a.topic)}</td>
          <td class="p-3">${escapeHtml(a.difficulty)}</td>
          <td class="p-3">
            <button type="button" data-toggle-public="${escapeHtml(a.id)}" class="px-2 py-0.5 rounded font-semibold ${a.isPublic ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}">
              ${a.isPublic ? "Public" : "Riêng tư"}
            </button>
          </td>
          <td class="p-3 text-right">
            <button type="button" data-delete-ass="${escapeHtml(a.id)}" class="text-rose-600 hover:underline font-medium">Xóa</button>
          </td>
        </tr>
      `,
    )
    .join("");
}

function fillLessonTemplate() {
  const titleEl = document.getElementById("lec-les-title");
  const topicEl = document.getElementById("lec-les-topic");
  const themeEl = document.getElementById("lec-les-theme");
  const theoryEl = document.getElementById("lec-les-theory");
  if (titleEl) {
    titleEl.value = "Bài 3: Mảng 1 chiều & Hành trình Truy tìm Kho báu";
  }
  if (topicEl) topicEl.value = "Mảng 1 chiều";
  if (themeEl) themeEl.value = "rpg";
  if (theoryEl) {
    theoryEl.value =
      "Mỗi rương kho báu được đánh chỉ số từ 0 đến N-1. Dùng vòng lặp để mở từng rương và tìm vật phẩm mạnh nhất!";
  }
}

function createNewLesson(e) {
  e.preventDefault();
  const title = document.getElementById("lec-les-title").value;
  const topic = document.getElementById("lec-les-topic").value;
  const theme = document.getElementById("lec-les-theme").value;
  const theory = document.getElementById("lec-les-theory").value;
  const code = document.getElementById("lec-les-code").value;
  const isPublic = document.getElementById("lec-les-public").checked;

  db.lessons.push({
    id: "les-" + Date.now(),
    title,
    topic,
    theme,
    isPublic,
    summary: theory.slice(0, 90) + "...",
    theory,
    exampleCode: code,
    exampleOutput: "20",
    lineByLine: [
      {
        line: 1,
        code: code.split("\n")[0] || "Khởi tạo",
        explain: "Khai báo dữ liệu đầu vào cho chương trình.",
        state: "Init OK",
      },
    ],
    quiz: {
      question:
        "Chỉ số phần tử đầu tiên của mảng trong C++/Python bắt đầu từ số mấy?",
      options: ["0", "1", "-1", "Tùy ý"],
      answerIndex: 0,
    },
  });
  saveDB();
  showToast("Đã xuất bản bài giảng mới!");
  e.target.reset();
}

function createNewAssignment(e) {
  e.preventDefault();
  const title = document.getElementById("lec-ass-title").value;
  const topic = document.getElementById("lec-ass-topic").value;
  const difficulty = document.getElementById("lec-ass-diff").value;
  const language = document.getElementById("lec-ass-lang").value;
  const description = document.getElementById("lec-ass-desc").value;
  const tcIn = document.getElementById("lec-tc-in").value;
  const tcOut = document.getElementById("lec-tc-out").value;
  const isPublic = document.getElementById("lec-ass-public").checked;

  db.assignments.push({
    id: "ass-" + Date.now(),
    title,
    topic,
    difficulty,
    language,
    isPublic,
    description,
    starterCode:
      language === "python"
        ? "def solve():\n    # Code tại đây\n    pass"
        : "#include <iostream>\nusing namespace std;\nint main() {\n    return 0;\n}",
    testCases: [{ input: tcIn, expected: tcOut, rule: "custom" }],
    struggleRate: 15,
  });
  saveDB();
  showToast("Đã thêm bài tập và bộ Test Case!");
  e.target.reset();
  renderAssignmentsTable();
}

function toggleAssignmentPublic(id) {
  const a = db.assignments.find((x) => x.id === id);
  if (a) a.isPublic = !a.isPublic;
  saveDB();
  renderAssignmentsTable();
}

function deleteAssignment(id) {
  db.assignments = db.assignments.filter((x) => x.id !== id);
  saveDB();
  showToast("Đã xóa bài tập.");
  renderAssignmentsTable();
}

function bindEvents() {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = "lecturer";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  const fillBtn = document.getElementById("btn-fill-template");
  if (fillBtn) fillBtn.addEventListener("click", fillLessonTemplate);

  const lessonForm = document.getElementById("create-lesson-form");
  if (lessonForm) lessonForm.addEventListener("submit", createNewLesson);

  const assForm = document.getElementById("create-assignment-form");
  if (assForm) assForm.addEventListener("submit", createNewAssignment);

  const tbody = document.getElementById("manage-assignments-body");
  if (tbody) {
    tbody.addEventListener("click", (e) => {
      const toggleBtn = e.target.closest("[data-toggle-public]");
      if (toggleBtn) {
        toggleAssignmentPublic(toggleBtn.dataset.togglePublic);
        return;
      }
      const delBtn = e.target.closest("[data-delete-ass]");
      if (delBtn) deleteAssignment(delBtn.dataset.deleteAss);
    });
  }
}

function boot() {
  renderAssignmentsTable();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
