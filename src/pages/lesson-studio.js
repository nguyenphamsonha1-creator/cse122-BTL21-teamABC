import { db, saveDB } from "../lib/db.js";
import { lessonCourseName } from "../lib/lessons.js";
import { showToast } from "../components/toast.js";
import { escapeHtml } from "../lib/ui.js";

function renderPublishedLessons() {
  const list = document.getElementById("published-lessons");
  list.innerHTML = db.lessons.slice().reverse().map((lesson) => `
    <li class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div>
        <p class="font-semibold text-slate-900">${escapeHtml(lesson.title)}</p>
        <p class="mt-1 text-xs text-slate-600">${escapeHtml([lessonCourseName(lesson.course), lesson.chapter || lesson.topic].filter(Boolean).join(" · "))}</p>
      </div>
      <span class="text-xs font-medium text-slate-600">${lesson.isPublic ? "Khách xem được" : "Chỉ trong lớp"}</span>
    </li>
  `).join("") || '<li class="text-sm text-slate-600">Chưa có bài giảng.</li>';
}

export function initLessonStudio() {
  const form = document.getElementById("create-lesson-form");
  const error = document.getElementById("lesson-form-error");
  const field = (name) => form.elements.namedItem(name);

  document.getElementById("btn-fill-template").addEventListener("click", () => {
    field("course").value = "cpp";
    field("chapter").value = "Mảng một chiều";
    field("title").value = "Mảng một chiều và hành trình truy tìm kho báu";
    field("topic").value = "Mảng";
    field("theme").value = "rpg";
    field("theory").value = "Các rương kho báu được đánh chỉ số từ 0 đến N−1. Dùng chỉ số để đọc từng giá trị trong mảng.";
    field("code").value = "#include <iostream>\nint main() {\n    int gold[] = {10, 20, 30};\n    std::cout << gold[1];\n}";
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = (name) => field(name).value.trim();
    const title = value("title");
    const chapter = value("chapter");
    const theory = value("theory");
    if (!title || !chapter || !theory) {
      error.textContent = "Nhập tiêu đề, chương và lý thuyết trước khi xuất bản.";
      error.hidden = false;
      return;
    }
    db.lessons.push({
      id: "les-" + crypto.randomUUID(),
      course: value("course"),
      chapter,
      title,
      topic: value("topic"),
      theory,
      theme: value("theme"),
      isPublic: field("public").checked,
      summary: theory.length > 150 ? theory.slice(0, 147) + "…" : theory,
      exampleCode: value("code"),
    });
    if (!saveDB()) {
      db.lessons.pop();
      error.textContent = "Không lưu được bài giảng. Hãy kiểm tra dung lượng lưu trữ của trình duyệt.";
      error.hidden = false;
      return;
    }
    error.hidden = true;
    form.reset();
    renderPublishedLessons();
    showToast("Đã xuất bản bài giảng.");
  });

  renderPublishedLessons();
}
