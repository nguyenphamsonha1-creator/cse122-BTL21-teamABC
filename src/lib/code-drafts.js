import { ACTIVE_ROLE_KEY } from "./auth.js";
import { loadSession } from "./session.js";

export const DRAFTS_STORAGE_KEY = "codeskill_ide_drafts_v1";

function readAllDrafts() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DRAFTS_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllDrafts(drafts) {
  try {
    localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
  } catch {
    // Ignore storage quota errors in restricted browsers.
  }
}

/**
 * Identify the active user namespace for IDE drafts.
 * Prefers explicit user email/id in session (ready for P2.1 auth), falling back to role.
 * @returns {string}
 */
export function getCurrentUserDraftKey() {
  const session = loadSession();
  const explicitUser =
    session.activeUserEmail ||
    session.activeUserId ||
    session.currentUser?.email ||
    session.currentUser?.id;
  if (typeof explicitUser === "string" && explicitUser.trim()) {
    return explicitUser.trim();
  }
  let role = "student";
  try {
    role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  } catch {
    role = "student";
  }
  return `role:${role}`;
}

/**
 * Load a saved draft for a (userKey, assignmentId) pair, or return fallbackCode if none exists.
 * @param {string} userKey
 * @param {string} assignmentId
 * @param {string} [fallbackCode=""]
 * @returns {string}
 */
export function loadCodeDraft(userKey, assignmentId, fallbackCode = "") {
  if (!userKey || !assignmentId) return fallbackCode;
  const drafts = readAllDrafts();
  const userDrafts = drafts[userKey];
  if (userDrafts && typeof userDrafts[assignmentId] === "string") {
    return userDrafts[assignmentId];
  }
  return fallbackCode;
}

/**
 * Persist a code draft for a (userKey, assignmentId) pair.
 * @param {string} userKey
 * @param {string} assignmentId
 * @param {string} code
 */
export function saveCodeDraft(userKey, assignmentId, code) {
  if (!userKey || !assignmentId || typeof code !== "string") return;
  const drafts = readAllDrafts();
  const userDrafts =
    drafts[userKey] && typeof drafts[userKey] === "object" ? drafts[userKey] : {};
  drafts[userKey] = {
    ...userDrafts,
    [assignmentId]: code,
  };
  writeAllDrafts(drafts);
}
