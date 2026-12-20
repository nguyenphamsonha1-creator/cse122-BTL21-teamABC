import { escapeHtml } from "../lib/ui.js";

/**
 * Render a lesson card for dashboard grids.
 * @param {{ id: string, topic: string, theme?: string, title: string, summary: string }} les
 * @returns {string}
 */
export function renderLessonCard(les) {
  const isRpg = les.theme === "rpg";
  return `
    <article class="card card-sm" style="box-shadow:none;background:var(--card-2)">
      <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:8px;flex-wrap:wrap">
        <span class="pill brand">${escapeHtml(les.topic)}</span>
        <span class="pill ${isRpg ? "rpg" : ""}">${isRpg ? "⚔️ RPG Quest" : "📘 Chuẩn"}</span>
      </div>
      <h3>${escapeHtml(les.title)}</h3>
      <p class="small muted" style="margin:0 0 12px">${escapeHtml(les.summary)}</p>
      <button type="button" class="btn btn-primary btn-sm" data-lesson-id="${escapeHtml(les.id)}">Vào học &amp; giải thích từng dòng →</button>
    </article>
  `;
}

export const DIFFICULTY_BADGE_CLASSES = {
  "Dễ": "ok",
  "Trung bình": "warn",
};

/**
 * Render an assignment row for dashboard lists.
 * @param {{ id: string, title: string, difficulty: string, language: string, statement?: string, description?: string }} ass
 * @returns {string}
 */
export function renderAssignmentRow(ass) {
  const diffClass = DIFFICULTY_BADGE_CLASSES[ass.difficulty] || "bad";
  const description = ass.statement || ass.description || "";
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px;border:1px solid var(--line);border-radius:11px;flex-wrap:wrap">
      <div style="min-width:220px;flex:1">
        <div class="btn-row" style="margin-bottom:4px">
          <strong>${escapeHtml(ass.title)}</strong>
          <span class="pill ${diffClass}">${escapeHtml(ass.difficulty)}</span>
          <span class="pill brand mono">Python 3</span>
        </div>
        <div class="small muted">${escapeHtml(description)}</div>
      </div>
      <button type="button" class="btn btn-primary btn-sm" data-assignment-id="${escapeHtml(ass.id)}">Giải trên IDE</button>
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
    <div style="padding:11px;border-radius:10px;background:var(--card-2);border:1px solid var(--line)">
      <strong>${escapeHtml(s.title)}</strong>
      <div class="small" style="color:var(--brand);margin-top:3px">📅 ${escapeHtml(s.date)}</div>
      <div class="xs dim" style="margin-top:2px">🎥 ${escapeHtml(s.room)}</div>
    </div>
  `;
}
