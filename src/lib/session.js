export const SESSION_STORAGE_KEY = "codeskill_session_v1";

/**
 * Load the persisted session state object from localStorage.
 * @returns {Record<string, any>}
 */
export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

/**
 * Merge a partial patch into the persisted session state in localStorage.
 * @param {Record<string, any>} patch
 */
export function saveSession(patch) {
  try {
    const next = { ...loadSession(), ...patch };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}
