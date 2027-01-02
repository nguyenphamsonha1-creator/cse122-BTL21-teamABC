import DEFAULT_DB from "../../db.json" with { type: "json" };

export const DB_STORAGE_KEY = "codeskill_db_v2";

function cloneData(value) {
  return JSON.parse(JSON.stringify(value));
}

/**
 * Hydrate normalized db.json entities into the legacy shape expected by pages
 * (embedded assignment testCases, topic/language strings, submission display
 * fields/results, and string notes for profile.js / student-code-editor.js).
 */
export function hydrateDB(raw) {
  const data = cloneData(raw || DEFAULT_DB);
  const usersById = new Map((data.users || []).map((u) => [u.id, u]));
  const topicsById = new Map((data.topics || []).map((t) => [t.id, t]));
  const languagesById = new Map((data.languages || []).map((l) => [l.id, l]));

  const testCasesByAssignment = new Map();
  for (const tc of data.testCases || []) {
    if (!testCasesByAssignment.has(tc.assignmentId)) {
      testCasesByAssignment.set(tc.assignmentId, []);
    }
    testCasesByAssignment.get(tc.assignmentId).push(tc);
  }
  for (const list of testCasesByAssignment.values()) {
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  const resultsBySubmission = new Map();
  for (const res of data.submissionResults || []) {
    if (!resultsBySubmission.has(res.submissionId)) {
      resultsBySubmission.set(res.submissionId, []);
    }
    resultsBySubmission.get(res.submissionId).push(res);
  }

  data.assignments = (data.assignments || []).map((a) => {
    const embeddedCases = Array.isArray(a.testCases)
      ? a.testCases
      : testCasesByAssignment.get(a.id) || [];
    const topicName = a.topic || topicsById.get(a.topicId)?.name || "";
    const languageId = a.language || languagesById.get(a.languageId)?.id || a.languageId || "";
    return {
      ...a,
      topic: topicName,
      language: languageId,
      testCases: embeddedCases.map((tc) => ({ ...tc })),
    };
  });

  const assignmentsById = new Map(data.assignments.map((a) => [a.id, a]));

  data.submissions = (data.submissions || []).map((s) => {
    const student = usersById.get(s.studentId);
    const assignment = assignmentsById.get(s.assignmentId);
    const results = Array.isArray(s.results)
      ? s.results
      : resultsBySubmission.get(s.id) || [];
    return {
      ...s,
      studentName: s.studentName || student?.name || "",
      studentEmail: s.studentEmail || student?.email || "",
      assignmentTitle: s.assignmentTitle || assignment?.title || "",
      results: results.map((r) => ({ ...r })),
    };
  });

  if (Array.isArray(data.notes)) {
    data.notes = data.notes
      .map((n) => (typeof n === "string" ? n : n?.content || ""))
      .filter(Boolean)
      .join("\n\n");
  } else if (typeof data.notes !== "string") {
    data.notes = "";
  }

  return data;
}

let db;
try {
  const saved = localStorage.getItem(DB_STORAGE_KEY);
  const parsed = saved ? JSON.parse(saved) : null;
  if (parsed && Array.isArray(parsed.lessons) && Array.isArray(parsed.assignments)) {
    db = hydrateDB(parsed);
  } else {
    db = hydrateDB(DEFAULT_DB);
  }
} catch {
  db = hydrateDB(DEFAULT_DB);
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
