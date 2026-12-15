function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Render a lesson card for dashboard grids.
 * @param {{ id: string, topic: string, theme?: string, title: string, summary: string }} les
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
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">${escapeHtml(les.topic)}</span>
          <span class="text-[11px] px-2 py-0.5 rounded-full ${themeClass}">
            Theme: ${escapeHtml(String(les.theme || "standard").toUpperCase())}
          </span>
        </div>
        <h3 class="font-bold text-slate-900 mb-1.5">${escapeHtml(les.title)}</h3>
        <p class="text-xs text-slate-600 line-clamp-2 mb-4">${escapeHtml(les.summary)}</p>
      </div>
      <button type="button" data-lesson-id="${escapeHtml(les.id)}" class="w-full py-2 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-semibold transition">
        Vào học ngay &rarr;
      </button>
    </div>
  `;
}
