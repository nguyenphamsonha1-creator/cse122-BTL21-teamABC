import DEFAULT_DB from "../../db.json" with { type: "json" };

export const DB_STORAGE_KEY = "codeskill_db_v1";

let db;
try {
  const saved = localStorage.getItem(DB_STORAGE_KEY);
  db = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_DB));
  if (!db || !Array.isArray(db.lessons) || !Array.isArray(db.assignments)) {
    db = JSON.parse(JSON.stringify(DEFAULT_DB));
  }
  if (!Array.isArray(db.classes)) {
    db.classes = JSON.parse(JSON.stringify(DEFAULT_DB.classes || []));
  }
} catch (e) {
  db = JSON.parse(JSON.stringify(DEFAULT_DB));
}

/**
 * Persist the current in-memory mock database to localStorage.
 */
export function saveDB() {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
    return true;
  } catch {
    return false;
  }
}

export { DEFAULT_DB, db };
