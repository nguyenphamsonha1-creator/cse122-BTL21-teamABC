import { lessonCourseName } from "../lib/lessons.js";
import { escapeHtml } from "../lib/ui.js";

/**
 * Render a lesson card for dashboard grids.
 * @param {{ id: string, topic: string, theme?: string, title: string, summary: string, actionLabel?: string, course?: string, chapter?: string }} les
 * @returns {string}
 */
export function renderLessonCard(les) {
  const themeClass =
    les.theme === "rpg"
      ? "cs-bg-purple-100 cs-fg-purple-700"
      : "cs-bg-gray-100 fg-3";
  return `
    <div class="bg-body rounded-7 border border-subtle p-6 cs-hover-border-blue-400 cs-transition d-flex flex-column justify-content-between">
      <div>
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <span class="text-xs fw-semibold px-3 py-1 rounded-3 bg-subtle-primary fg-emphasis-primary">${escapeHtml(les.topic)}</span>
          <span class="cs-fs-11 px-3 py-1 rounded-pill ${themeClass}">
            Theme: ${escapeHtml(String(les.theme || "standard").toUpperCase())}
          </span>
        </div>
        <h3 class="fw-bold fg-body mb-2">${escapeHtml(les.title)}</h3>
        ${les.course ? `<p class="mb-3 text-xs fw-medium fg-3">${escapeHtml([lessonCourseName(les.course), les.chapter].filter(Boolean).join(" · "))}</p>` : ""}
        <p class="text-xs fg-3 cs-line-clamp-2 mb-5">${escapeHtml(les.summary)}</p>
      </div>
      <button type="button" data-lesson-id="${escapeHtml(les.id)}" class="w-100 py-3 rounded cs-bg-gray-100 cs-hover-bg-blue-600 cs-hover-fg-white fg-1 text-xs fw-semibold cs-transition">
        ${escapeHtml(les.actionLabel ?? "Vào học ngay →")}
      </button>
    </div>
  `;
}

export const DIFFICULTY_BADGE_CLASSES = {
  "Dễ": "bg-subtle-success fg-emphasis-success",
  "Trung bình": "bg-subtle-warning fg-emphasis-warning",
};

/**
 * Render an assignment row for dashboard lists.
 * @param {{ id: string, title: string, difficulty: string, language: string, description: string, actionLabel?: string }} ass
 * @returns {string}
 */
export function renderAssignmentRow(ass) {
  const diffClass =
    DIFFICULTY_BADGE_CLASSES[ass.difficulty] || "bg-subtle-danger fg-emphasis-danger";
  return `
    <div class="p-5 d-flex flex-wrap align-items-center justify-content-between gap-4">
      <div>
        <div class="d-flex flex-wrap align-items-center gap-3">
          <span class="fw-semibold text-sm fg-body">${escapeHtml(ass.title)}</span>
          <span class="cs-fs-11 px-3 py-1 rounded-3 fw-medium ${diffClass}">${escapeHtml(ass.difficulty)}</span>
          <span class="cs-fs-11 text-uppercase px-2 py-1 rounded-3 cs-bg-gray-100 fg-3 font-monospace">${escapeHtml(ass.language)}</span>
        </div>
        <p class="text-xs fg-4 mt-1">${escapeHtml(ass.description)}</p>
      </div>
      <button type="button" data-assignment-id="${escapeHtml(ass.id)}" class="px-5 py-3 bg-primary cs-hover-bg-blue-700 fg-white text-xs fw-semibold rounded">
        ${escapeHtml(ass.actionLabel ?? "Giải trên IDE")}
      </button>
    </div>
  `;
}

export const CLASS_THEME_BADGE_CLASSES = {
  rpg: "cs-bg-purple-100 cs-fg-purple-700",
  minimal: "bg-subtle-success fg-emphasis-success",
  standard: "cs-bg-gray-100 fg-3",
};

/**
 * Render a class card for the lecturer dashboard.
 * @param {{ id: string, name: string, topic: string, description?: string, code?: string, theme?: string, isPublic?: boolean, studentCount?: number }} cls
 * @param {{ lessonCount?: number, assignmentCount?: number, scheduleLabel?: string }} [meta]
 * @returns {string}
 */
export function renderClassCard(cls, meta = {}) {
  const themeKey = String(cls.theme || "standard").toLowerCase();
  const themeClass = CLASS_THEME_BADGE_CLASSES[themeKey] || CLASS_THEME_BADGE_CLASSES.standard;
  const visibilityClass = cls.isPublic
    ? "bg-subtle-success fg-emphasis-success"
    : "cs-bg-gray-100 fg-3";
  const visibilityLabel = cls.isPublic ? "Công khai" : "Riêng tư";
  const studentCount = Number.isFinite(Number(cls.studentCount)) ? Number(cls.studentCount) : 0;
  const lessonCount = meta.lessonCount ?? 0;
  const assignmentCount = meta.assignmentCount ?? 0;
  const scheduleLabel = meta.scheduleLabel || "";

  return `
    <article data-class-id="${escapeHtml(cls.id)}" class="bg-body rounded-7 border border-subtle p-6 d-flex flex-column justify-content-between cs-space-y-4">
      <div class="cs-space-y-3">
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2">
          <span class="text-xs fw-semibold px-3 py-1 rounded-3 bg-subtle-primary fg-emphasis-primary">${escapeHtml(cls.topic || "Chưa có chủ đề")}</span>
          <div class="d-flex flex-wrap align-items-center gap-2">
            <span class="cs-fs-11 px-3 py-1 rounded-pill ${themeClass}">Theme: ${escapeHtml(themeKey.toUpperCase())}</span>
            <span class="cs-fs-11 px-3 py-1 rounded-pill ${visibilityClass}">${visibilityLabel}</span>
          </div>
        </div>
        <div>
          <h3 class="fw-bold fg-body mb-1">${escapeHtml(cls.name)}</h3>
          ${cls.code ? `<span class="text-xs font-monospace fg-4">Mã lớp: ${escapeHtml(cls.code)}</span>` : ""}
        </div>
        ${scheduleLabel ? `<div class="text-xs fg-primary fw-medium d-flex align-items-center gap-1"><i data-lucide="calendar" class="cs-w-3-5 cs-h-3-5"></i> ${escapeHtml(scheduleLabel)}</div>` : ""}
        <p class="text-xs fg-3 cs-line-clamp-2 mb-0">${escapeHtml(cls.description || "Chưa có mô tả cho lớp học này.")}</p>
      </div>
      <div class="pt-4 border-top border-subtle d-flex flex-wrap align-items-center gap-4 text-xs fg-3">
        <span class="d-inline-flex align-items-center gap-2 fw-medium fg-body">
          <i data-lucide="users" class="cs-w-3-5 cs-h-3-5"></i> ${studentCount} học sinh
        </span>
        <span class="d-inline-flex align-items-center gap-2">
          <i data-lucide="book-open" class="cs-w-3-5 cs-h-3-5"></i> ${lessonCount} bài giảng
        </span>
        <span class="d-inline-flex align-items-center gap-2">
          <i data-lucide="file-code-2" class="cs-w-3-5 cs-h-3-5"></i> ${assignmentCount} bài tập
        </span>
      </div>
    </article>
  `;
}

/**
 * Render a schedule item card for dashboard sidebars.
 * @param {{ title: string, date: string, room: string }} s
 * @returns {string}
 */
export function renderScheduleItem(s) {
  return `
    <div class="p-4 rounded cs-bg-gray-050 border border-subtle">
      <div class="fw-semibold text-sm fg-body">${escapeHtml(s.title)}</div>
      <div class="text-xs fg-primary fw-medium mt-1 d-flex align-items-center gap-1">
        <i data-lucide="calendar" class="cs-w-3-5 cs-h-3-5"></i> ${escapeHtml(s.date)}
      </div>
      <div class="text-xs fg-4 mt-1 d-flex align-items-center gap-1">
        <i data-lucide="video" class="cs-w-3-5 cs-h-3-5"></i> ${escapeHtml(s.room)}
      </div>
    </div>
  `;
}
