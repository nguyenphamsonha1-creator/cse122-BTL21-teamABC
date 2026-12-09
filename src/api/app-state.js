// ============================================================================
// app-state.js — Application state & session management
// ============================================================================
//
// HTML files that depend on this module (via main.js):
//   All 25 HTML pages (index, login, register, forgot-password, profile,
//   settings, notifications, 403, 404, student-dashboard, student-problem-list,
//   student-code-editor, student-test-result, student-code-explain,
//   teacher-dashboard, teacher-problem-manage, teacher-test-case-build,
//   teacher-grading, teacher-analysis, admin-dashboard, admin-user-management,
//   admin-problem-config, visitor-problem-overview, visitor-problem-statements,
//   visitor-topic-feedback)
//
// JS files that depend on this module:
//   main.js, auth.js, router.js, views/*.js
//
// JS files this module depends on:
//   database.js (saveDb, loadDb)
// ============================================================================

import { saveDb } from "./db.js";

// Application state — single source of truth for UI data
export const state = {
  currentUser: null,
  activeTab: "home",
  selectedLessonId: null,
  activeDebugStep: 0,
  selectedAssignmentId: null,
  ideTheme: "dark",
  ideActiveFile: "solution",
  ideCode: "",
  ideOutput: "Sẵn sàng thực thi. Nhấn 'Chạy Code & Test' để kiểm tra.",
  ideTestResults: [],
  idePasteWarning: false,
  searchQuery: "",
  difficultyFilter: "Tất cả",
  adminUnlocked: false
};

// Session storage key
const SESSION_KEY = "codeskill_session_v1";

// Initialize state from DEFAULT_DB seed data (called by main.js after db is loaded)
export function initState(db) {
  state.selectedLessonId = db.lessons[0]?.id || "les-1";
  state.selectedAssignmentId = db.assignments[0]?.id || "ass-1";
  state.ideCode = db.assignments[0]?.starterCode || "";
}

export function setState(partial) {
  Object.assign(state, partial);
}

// --- Session persistence ---

export function saveSession() {
  try {
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        selectedLessonId: state.selectedLessonId,
        activeDebugStep: state.activeDebugStep,
        selectedAssignmentId: state.selectedAssignmentId,
        ideTheme: state.ideTheme,
        ideActiveFile: state.ideActiveFile,
        ideCode: state.ideCode,
        ideOutput: state.ideOutput,
        ideTestResults: state.ideTestResults,
        idePasteWarning: state.idePasteWarning,
        searchQuery: state.searchQuery,
        difficultyFilter: state.difficultyFilter
      })
    );
  } catch (e) {}
}

export function restoreSession(db) {
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "{}");
    Object.assign(state, saved);
    const assignment = db.assignments.find(a => a.id === state.selectedAssignmentId) || db.assignments[0];
    if (typeof state.ideCode !== "string" || !state.ideCode) {
      state.ideCode = assignment?.starterCode || "";
    }
  } catch (e) {}
}
