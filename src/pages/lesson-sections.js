import { illustrationUrl, orderedLessonSections } from "../lib/lesson-media.js";
import { escapeHtml } from "../lib/ui.js";

function shuffledSteps(length) {
  const order = Array.from({ length }, (_, index) => index);
  for (let i = length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((step, index) => step === index)) order.push(order.shift());
  return order;
}

export function initLessonSections() {
  const container = document.getElementById("lesson-content-sections");
  const sections = Object.fromEntries(
    Array.from(container.children, (element) => [element.dataset.lessonSection, element]),
  );
  const picture = document.getElementById("lesson-illustration");
  const caption = document.getElementById("lesson-illustration-caption");
  const title = document.getElementById("lesson-lab-title");
  const goal = document.getElementById("lesson-lab-goal");
  const list = document.getElementById("lesson-lab-steps");
  const result = document.getElementById("lesson-lab-result");
  let steps = [];
  let order = [];
  let draggedIndex = null;

  function renderSteps() {
    list.innerHTML = order.map((step, index) => `
      <li draggable="true" data-index="${index}" class="d-flex cs-cursor-grab align-items-center justify-content-between gap-3 rounded border border-subtle cs-bg-gray-050 p-3 text-sm">
        <span><strong class="me-3 fg-emphasis-primary">${index + 1}.</strong>${escapeHtml(steps[step])}</span>
        <span class="d-flex gap-2">
          <button type="button" data-shift="-1" aria-label="Đưa bước ${index + 1} lên" class="rounded border bg-body px-3 py-2 cs-disabled-opacity" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" data-shift="1" aria-label="Đưa bước ${index + 1} xuống" class="rounded border bg-body px-3 py-2 cs-disabled-opacity" ${index === order.length - 1 ? "disabled" : ""}>↓</button>
        </span>
      </li>
    `).join("");
  }

  function moveStep(from, to) {
    if (from === to || from < 0 || from >= order.length || to < 0 || to >= order.length) return;
    const [step] = order.splice(from, 1);
    order.splice(to, 0, step);
    renderSteps();
    result.textContent = "Đã chuyển bước sang vị trí " + (to + 1) + ".";
  }

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-shift]");
    if (!button || button.disabled) return;
    const from = Number(button.closest("li").dataset.index);
    const to = from + Number(button.dataset.shift);
    moveStep(from, to);
    const row = list.children[to];
    (row.querySelector(`[data-shift="${button.dataset.shift}"]:enabled`) || row.querySelector("button:enabled"))?.focus();
  });
  list.addEventListener("dragstart", (event) => {
    const row = event.target.closest("li");
    if (!row) return;
    draggedIndex = Number(row.dataset.index);
    event.dataTransfer.setData("text/plain", row.textContent.trim());
    event.dataTransfer.effectAllowed = "move";
  });
  list.addEventListener("dragover", (event) => {
    if (draggedIndex !== null && event.target.closest("li")) event.preventDefault();
  });
  list.addEventListener("drop", (event) => {
    const row = event.target.closest("li");
    if (draggedIndex === null || !row) return;
    event.preventDefault();
    moveStep(draggedIndex, Number(row.dataset.index));
    draggedIndex = null;
  });
  list.addEventListener("dragend", () => {
    draggedIndex = null;
  });
  document.getElementById("lesson-lab-check").addEventListener("click", () => {
    result.textContent = order.every((step, index) => step === index)
      ? "Đúng thứ tự!"
      : "Thứ tự chưa đúng. Hãy thử lại.";
  });

  return (lesson) => {
    const active = ["theory"];
    const src = illustrationUrl(lesson.illustration);
    if (src) {
      active.push("image");
      picture.src = src;
      caption.textContent = lesson.illustration.caption || "";
      picture.alt = caption.textContent || "Ảnh minh họa bài giảng";
    } else {
      picture.removeAttribute("src");
    }

    steps = Array.isArray(lesson.lab?.steps) ? lesson.lab.steps : [];
    if (steps.length >= 2) {
      active.push("lab");
      title.textContent = lesson.lab.title;
      goal.textContent = lesson.lab.goal || "";
      order = shuffledSteps(steps.length);
      renderSteps();
    }
    draggedIndex = null;
    result.textContent = "";

    for (const [key, section] of Object.entries(sections)) section.hidden = !active.includes(key);
    for (const key of orderedLessonSections(lesson.sectionOrder, active)) container.append(sections[key]);
  };
}
