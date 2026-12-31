import { db, DEFAULT_DB, saveDB } from "./db.js";

const FALLBACK_SESSIONS = [
  {
    id: "att-demo",
    title: "Thực hành Lab 03: Vòng lặp & Mảng",
    code: "A7K2Q9",
    open: true,
    createdAt: "2026-12-28T08:00:00.000Z",
    durationMinutes: 30,
  },
];

function fallbackList(key, defaultValue) {
  if (Array.isArray(db[key]) && db[key].length) return db[key];
  if (Array.isArray(DEFAULT_DB[key])) return DEFAULT_DB[key];
  return defaultValue;
}

function sessionEndsAt(session, now) {
  if (session.endedAt) return new Date(session.endedAt).getTime();
  const created = new Date(session.createdAt).getTime();
  const minutes = Number(session.durationMinutes) || 30;
  if (session.open) {
    return Math.max(now + 20 * 60000, created + minutes * 60000);
  }
  return created + minutes * 60000;
}

/**
 * All attendance sessions with computed start/end timestamps.
 */
export function getAttendanceSessions(now = Date.now()) {
  return fallbackList("attendanceSessions", FALLBACK_SESSIONS)
    .map((session) => {
      const endsAt = sessionEndsAt(session, now);
      return {
        ...session,
        startsAt: new Date(session.createdAt).getTime(),
        endsAt,
        ended: endsAt <= now,
      };
    })
    .sort((a, b) => b.startsAt - a.startsAt);
}

/**
 * Sessions that are currently open for check-in.
 */
export function getActiveSessions(now = Date.now()) {
  return getAttendanceSessions(now).filter(
    (session) => session.open && !session.ended,
  );
}

export function getStudent() {
  const users = Array.isArray(db.users) ? db.users : [];
  return users.find((user) => user.role === "student") || users[0] || null;
}

export function getAttendanceRecords() {
  return fallbackList("attendanceRecords", []);
}

/**
 * Check if a student attended a session.
 */
export function hasAttended(sessionId, studentId) {
  return getAttendanceRecords().some(
    (record) =>
      record.sessionId === sessionId &&
      (!studentId || record.studentId === studentId),
  );
}

/**
 * Attendance history for one student.
 */
export function getAttendanceHistory(studentId, now = Date.now()) {
  return getAttendanceSessions(now).map((session) => ({
    ...session,
    attended: hasAttended(session.id, studentId),
  }));
}

/**
 * Verify an attendance code and record the check-in.
 * @param {string} code
 * @param {string} [studentId]
 * @returns {{ ok: boolean, message: string, session?: Record<string, any> }}
 */
export function checkIn(code, studentId, now = Date.now()) {
  const normalized = String(code || "").trim().toUpperCase();
  if (normalized.length !== 6) {
    return { ok: false, message: "Mã điểm danh phải có đúng 6 ký tự." };
  }
  const session = getActiveSessions(now).find(
    (item) => String(item.code || "").toUpperCase() === normalized,
  );
  if (!session) {
    return {
      ok: false,
      message: "Mã điểm danh không đúng hoặc phiên đã kết thúc.",
    };
  }
  const student = studentId || getStudent()?.id || "sv01";
  if (hasAttended(session.id, student)) {
    return { ok: false, session, message: "Bạn đã điểm danh phiên này rồi." };
  }
  if (!Array.isArray(db.attendanceRecords)) {
    db.attendanceRecords = fallbackList("attendanceRecords", []).slice();
  }
  db.attendanceRecords.push({
    sessionId: session.id,
    studentId: student,
    method: "code",
    at: new Date(now).toISOString(),
  });
  saveDB();
  return { ok: true, session, message: "✅ Điểm danh thành công!" };
}

/**
 * Count attended sessions for a student.
 */
export function getAttendanceStats(studentId, now = Date.now()) {
  const history = getAttendanceHistory(studentId, now);
  return {
    total: history.length,
    attended: history.filter((item) => item.attended).length,
    history,
  };
}
