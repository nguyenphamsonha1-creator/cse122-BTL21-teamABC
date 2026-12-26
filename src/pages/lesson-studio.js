import { db, saveDB } from "../lib/db.js";
import { lessonCourseName } from "../lib/lessons.js";
import { illustrationUrl, LESSON_SECTIONS, orderedLessonSections, readIllustration } from "../lib/lesson-media.js";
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
  const imageError = document.getElementById("lesson-image-error");
  const orderList = document.getElementById("lesson-section-order");
  const orderStatus = document.getElementById("lesson-order-status");
  const preview = document.getElementById("lesson-image-preview");
  const submit = form.querySelector('button[type="submit"]');
  const field = (name) => form.elements.namedItem(name);
  const value = (name) => field(name).value.trim();
  let order = Object.keys(LESSON_SECTIONS);
  let upload = null;
  let uploadPending = false;

  function getIllustration() {
    const source = field("imageFile").files.length ? upload : { sample: value("imageSample") };
    return source && illustrationUrl(source) ? { ...source, caption: value("imageCaption") } : null;
  }

  function renderPreview() {
    const src = illustrationUrl(getIllustration());
    preview.hidden = !src;
    if (src) preview.src = src;
    else preview.removeAttribute("src");
  }

  function activeOrder() {
    const enabled = ["theory"];
    if (field("includeImage").checked) enabled.push("image");
    if (field("includeLab").checked) enabled.push("lab");
    return orderedLessonSections(order, enabled);
  }

  function renderOrder() {
    const active = activeOrder();
    orderList.innerHTML = active.map((section, index) => {
      const name = LESSON_SECTIONS[section];
      const button = (direction, symbol, boundary) =>
        `<button type="button" data-move="${direction}" aria-label="Đưa ${name} ${direction < 0 ? "lên" : "xuống"}" class="rounded-lg border border-slate-200 bg-white px-3 py-1 hover:bg-slate-100 disabled:opacity-40" ${boundary ? "disabled" : ""}>${symbol}</button>`;
      return `<li data-section="${section}" class="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-2">
        <span><strong class="mr-2 text-blue-700">Phần ${index + 1}</strong>${name}</span>
        <span class="flex gap-1">${button(-1, "↑", index === 0)}${button(1, "↓", index === active.length - 1)}</span>
      </li>`;
    }).join("");
  }

  function syncSections() {
    for (const [section, checkbox] of [["image", "includeImage"], ["lab", "includeLab"]]) {
      const fields = document.getElementById("lesson-" + section + "-fields");
      fields.hidden = fields.disabled = !field(checkbox).checked;
    }
    submit.disabled = field("includeImage").checked && uploadPending;
    renderOrder();
  }

  document.getElementById("btn-fill-template").addEventListener("click", () => {
    field("course").value = "cpp";
    field("chapter").value = "Mảng một chiều";
    field("title").value = "Mảng một chiều và hành trình truy tìm kho báu";
    field("topic").value = "Mảng";
    field("theme").value = "rpg";
    field("theory").value = "Các rương kho báu được đánh chỉ số từ 0 đến N−1. Dùng chỉ số để đọc từng giá trị trong mảng.";
    field("code").value = "#include <iostream>\nint main() {\n    int gold[] = {10, 20, 30};\n    std::cout << gold[1];\n}";
  });

  for (const name of ["includeImage", "includeLab"]) field(name).addEventListener("change", syncSections);
  field("imageSample").addEventListener("change", () => {
    field("imageFile").value = "";
    upload = null;
    uploadPending = false;
    imageError.hidden = true;
    syncSections();
    renderPreview();
  });
  field("imageFile").addEventListener("change", async () => {
    const file = field("imageFile").files[0];
    upload = null;
    imageError.hidden = true;
    uploadPending = !!file;
    syncSections();
    renderPreview();
    if (!file) return;

    try {
      const data = await readIllustration(file);
      if (field("imageFile").files[0] === file) upload = { data };
    } catch {
      if (field("imageFile").files[0] === file) {
        imageError.textContent = "Không đọc được ảnh. Chọn JPG, PNG hoặc WebP hợp lệ, tối đa 800 KB.";
        imageError.hidden = false;
      }
    } finally {
      if (field("imageFile").files[0] === file) {
        uploadPending = false;
        syncSections();
        renderPreview();
      }
    }
  });

  orderList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-move]");
    if (!button || button.disabled) return;
    const section = button.closest("[data-section]").dataset.section;
    const active = activeOrder();
    const position = active.indexOf(section);
    const target = active[position + Number(button.dataset.move)];
    const first = order.indexOf(section);
    const second = order.indexOf(target);
    [order[first], order[second]] = [order[second], order[first]];
    renderOrder();
    const currentRow = orderList.querySelector(`[data-section="${section}"]`);
    (currentRow.querySelector(`[data-move="${button.dataset.move}"]:enabled`) || currentRow.querySelector("button:enabled"))?.focus();
    orderStatus.textContent = LESSON_SECTIONS[section] + " ở phần " + (activeOrder().indexOf(section) + 1);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const reject = (message) => {
      error.textContent = message;
      error.hidden = false;
    };
    const title = value("title");
    const chapter = value("chapter");
    const theory = value("theory");
    if (!title || !chapter || !theory) return reject("Nhập tiêu đề, chương và lý thuyết trước khi xuất bản.");

    const illustration = field("includeImage").checked ? getIllustration() : null;
    if (field("includeImage").checked && !illustration) return reject("Chọn ảnh mẫu hoặc tải ảnh hợp lệ.");
    let lab = null;
    if (field("includeLab").checked) {
      const steps = value("labSteps").split(/\r?\n/).map((step) => step.trim()).filter(Boolean);
      if (!value("labTitle") || steps.length < 2 || steps.length > 20 || new Set(steps).size !== steps.length) {
        return reject("Nhập tên mô hình và từ 2 đến 20 bước khác nhau, mỗi dòng một bước.");
      }
      lab = { title: value("labTitle"), goal: value("labGoal"), steps };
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
      sectionOrder: activeOrder(),
      illustration,
      lab,
    });
    if (!saveDB()) {
      db.lessons.pop();
      return reject("Không lưu được bài giảng. Hãy kiểm tra dung lượng lưu trữ của trình duyệt.");
    }
    error.hidden = true;
    imageError.hidden = true;
    form.reset();
    upload = null;
    uploadPending = false;
    order = Object.keys(LESSON_SECTIONS);
    syncSections();
    renderPreview();
    renderPublishedLessons();
    showToast("Đã xuất bản bài giảng.");
  });

  syncSections();
  renderPreview();
  renderPublishedLessons();
}
