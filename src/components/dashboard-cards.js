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
      ? "bg-purple-100 text-purple-700"
      : "bg-slate-100 text-slate-600";
  return `
    <div class="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 transition flex flex-col justify-between">
      <div>
        <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">${escapeHtml(les.topic)}</span>
          <span class="text-[11px] px-2 py-0.5 rounded-full ${themeClass}">
            Theme: ${escapeHtml(String(les.theme || "standard").toUpperCase())}
          </span>
        </div>
        <h3 class="font-bold text-slate-900 mb-1.5">${escapeHtml(les.title)}</h3>
        ${les.course ? `<p class="mb-2 text-xs font-medium text-slate-600">${escapeHtml([lessonCourseName(les.course), les.chapter].filter(Boolean).join(" · "))}</p>` : ""}
        <p class="text-xs text-slate-600 line-clamp-2 mb-4">${escapeHtml(les.summary)}</p>
      </div>
      <button type="button" data-lesson-id="${escapeHtml(les.id)}" class="w-full py-2 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-semibold transition">
        ${escapeHtml(les.actionLabel ?? "Vào học ngay →")}
      </button>
    </div>
  `;
}

export const DIFFICULTY_BADGE_CLASSES = {
  "Dễ": "bg-emerald-50 text-emerald-700",
  "Trung bình": "bg-amber-50 text-amber-700",
};

/**
 * Render an assignment row for dashboard lists.
 * @param {{ id: string, title: string, difficulty: string, language: string, description: string, actionLabel?: string }} ass
 * @returns {string}
 */
export function renderAssignmentRow(ass) {
  const diffClass =
    DIFFICULTY_BADGE_CLASSES[ass.difficulty] || "bg-rose-50 text-rose-700";
  return `
    <div class="p-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-semibold text-sm text-slate-900">${escapeHtml(ass.title)}</span>
          <span class="text-[11px] px-2 py-0.5 rounded font-medium ${diffClass}">${escapeHtml(ass.difficulty)}</span>
          <span class="text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">${escapeHtml(ass.language)}</span>
        </div>
        <p class="text-xs text-slate-500 mt-1">${escapeHtml(ass.description)}</p>
      </div>
      <button type="button" data-assignment-id="${escapeHtml(ass.id)}" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg">
        ${escapeHtml(ass.actionLabel ?? "Giải trên IDE")}
      </button>
    </div>
  `;
}

/**
 * Render a schedule item card for dashboard sidebars.
 * @param {{ title: string, date: string, room: string }} s
 * @returns {string}
 */
export function renderScheduleItem(s) {
  return `
    <div class="p-3 rounded-lg bg-slate-50 border border-slate-100">
      <div class="font-semibold text-sm text-slate-900">${escapeHtml(s.title)}</div>
      <div class="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
        <i data-lucide="calendar" class="w-3.5 h-3.5"></i> ${escapeHtml(s.date)}
      </div>
      <div class="text-xs text-slate-500 mt-1 flex items-center gap-1">
        <i data-lucide="video" class="w-3.5 h-3.5"></i> ${escapeHtml(s.room)}
      </div>
    </div>
  `;
}
