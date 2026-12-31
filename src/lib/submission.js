/**
 * Resolve the currently logged-in user from session state, falling back to role.
 * Ready for P2.1 real mock authentication while preserving current demo behavior.
 * @param {Array<Record<string, any>>} users
 * @param {Record<string, any>} session
 * @param {string} role
 * @returns {Record<string, any>|null}
 */
export function resolveActiveUser(users = [], session = {}, role = "student") {
  const list = Array.isArray(users) ? users : [];
  if (session?.currentUser && typeof session.currentUser === "object") {
    const matched = list.find(
      (u) =>
        (session.currentUser.id && u.id === session.currentUser.id) ||
        (session.currentUser.email && u.email === session.currentUser.email),
    );
    return matched || session.currentUser;
  }
  if (session?.activeUserId) {
    const byId = list.find((u) => u.id === session.activeUserId);
    if (byId) return byId;
  }
  if (session?.activeUserEmail) {
    const byEmail = list.find((u) => u.email === session.activeUserEmail);
    if (byEmail) return byEmail;
  }
  return list.find((u) => u.role === role) || list[0] || null;
}

/**
 * Format a real timestamp in Vietnamese locale.
 * @param {Date} now
 * @returns {string}
 */
export function formatSubmissionTime(now = new Date()) {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      dateStyle: "short",
      timeStyle: "medium",
    }).format(now);
  } catch {
    return now.toISOString();
  }
}

/**
 * Build a complete submission record including user identity, code, assignmentId, and real timestamp.
 * @param {object} params
 * @returns {Record<string, any>}
 */
export function createSubmissionRecord({
  assignment,
  code = "",
  results = [],
  passed = 0,
  total = 0,
  pasteAlert = false,
  users = [],
  session = {},
  role = "student",
  now = new Date(),
}) {
  const user = resolveActiveUser(users, session, role);
  const timestamp = now instanceof Date ? now : new Date(now);
  return {
    id: `sub-${timestamp.getTime()}`,
    studentId: user?.id || "",
    studentName: user?.name || "Sinh viên",
    studentEmail: user?.email || session?.activeUserEmail || "",
    assignmentId: assignment?.id || "",
    assignmentTitle: assignment?.title || "",
    language: assignment?.language || "",
    code: typeof code === "string" ? code : "",
    status: `${passed === total ? "PASS" : "FAIL"} (${passed}/${total})`,
    score: total ? Math.round((passed / total) * 100) : 0,
    passed,
    total,
    submittedAt: timestamp.toISOString(),
    time: formatSubmissionTime(timestamp),
    pasteAlert: Boolean(pasteAlert),
    feedback: "",
    results,
  };
}
