export function evaluateTestRule(rule, code) {
  if (rule === "even_sum")
    return code.includes("return") && !code.includes("return 0") ? "30" : "0";
  if (rule === "even_sum_5")
    return code.includes("return") && !code.includes("return 0") ? "6" : "0";
  if (rule === "zero") return "0";
  if (rule === "prime_17")
    return code.includes("n % i == 0") ? "true" : "false";
  if (rule === "prime_1") return code.includes("n < 2") ? "false" : "true";
  if (rule === "prime_9")
    return code.includes("i * i <= n") || code.includes("i <= n/2")
      ? "false"
      : "true";
  if (rule === "second_max") return code.includes("return -1") ? "-1" : "7";
  if (rule === "all_same") return "-1";
  return "OK";
}

// --- LocalStorage persistence ---

const DB_STORAGE_KEY = "codeskill_db_v1";

export function loadDb() {
  try {
    const saved = localStorage.getItem(DB_STORAGE_KEY);
    let db = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_DB));
    if (!db || !Array.isArray(db.lessons) || !Array.isArray(db.assignments)) {
      db = JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    return db;
  } catch (e) {
    return JSON.parse(JSON.stringify(DEFAULT_DB));
  }
}

export function saveDb(db) {
  try {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch (e) {}
}

export function resetDemoData() {
  try {
    localStorage.removeItem(DB_STORAGE_KEY);
  } catch (e) {}
  return JSON.parse(JSON.stringify(DEFAULT_DB));
}
