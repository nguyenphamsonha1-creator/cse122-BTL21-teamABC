/**
 * Hàm thuần xử lý phiên và bản ghi điểm danh đã tải từ API.
 * Không đọc localStorage/db.js và không chứa dữ liệu fallback cứng.
 */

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
 * Chuẩn hóa danh sách phiên điểm danh với mốc bắt đầu/kết thúc.
 *
 * @param {Array<Record<string, any>>} sessions
 * @param {number} [now]
 */
export function getAttendanceSessions(sessions = [], now = Date.now()) {
  if (!Array.isArray(sessions)) return [];
  return sessions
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
 * Các phiên điểm danh đang mở.
 *
 * @param {Array<Record<string, any>>} sessions
 * @param {number} [now]
 */
export function getActiveSessions(sessions = [], now = Date.now()) {
  return getAttendanceSessions(sessions, now).filter(
    (session) => session.open && !session.ended,
  );
}

/**
 * Kiểm tra sinh viên đã điểm danh phiên hay chưa.
 *
 * @param {Array<Record<string, any>>} records
 * @param {string} sessionId
 * @param {string} [studentId]
 */
export function hasAttended(records = [], sessionId, studentId) {
  if (!Array.isArray(records)) return false;
  return records.some(
    (record) =>
      record.sessionId === sessionId &&
      (!studentId || record.studentId === studentId),
  );
}

/**
 * Lịch sử điểm danh của một sinh viên.
 *
 * @param {Array<Record<string, any>>} sessions
 * @param {Array<Record<string, any>>} records
 * @param {string} studentId
 * @param {number} [now]
 */
export function getAttendanceHistory(
  sessions = [],
  records = [],
  studentId,
  now = Date.now(),
) {
  return getAttendanceSessions(sessions, now).map((session) => ({
    ...session,
    attended: hasAttended(records, session.id, studentId),
  }));
}

/**
 * Kiểm tra mã điểm danh trên dữ liệu đã tải từ API (chưa gọi API ghi).
 *
 * @param {{ code: string, studentId?: string, sessions?: Array<Record<string, any>>, records?: Array<Record<string, any>>, now?: number }} params
 * @returns {{ ok: boolean, message: string, session?: Record<string, any>, record?: Record<string, any> }}
 */
export function validateCheckIn({
  code,
  studentId,
  sessions = [],
  records = [],
  now = Date.now(),
} = {}) {
  const normalized = String(code || "").trim().toUpperCase();
  if (normalized.length !== 6) {
    return { ok: false, message: "Mã điểm danh phải có đúng 6 ký tự." };
  }
  const session = getActiveSessions(sessions, now).find(
    (item) => String(item.code || "").toUpperCase() === normalized,
  );
  if (!session) {
    return {
      ok: false,
      message: "Mã điểm danh không đúng hoặc phiên đã kết thúc.",
    };
  }
  const student = String(studentId || "").trim();
  if (student && hasAttended(records, session.id, student)) {
    return { ok: false, session, message: "Bạn đã điểm danh phiên này rồi." };
  }
  return {
    ok: true,
    session,
    record: {
      sessionId: session.id,
      studentId: student,
      method: "code",
      at: new Date(now).toISOString(),
    },
    message: "✅ Điểm danh thành công!",
  };
}

/**
 * Thống kê số buổi đã điểm danh của một sinh viên.
 *
 * @param {Array<Record<string, any>>} sessions
 * @param {Array<Record<string, any>>} records
 * @param {string} studentId
 * @param {number} [now]
 */
export function getAttendanceStats(
  sessions = [],
  records = [],
  studentId,
  now = Date.now(),
) {
  const history = getAttendanceHistory(sessions, records, studentId, now);
  return {
    total: history.length,
    attended: history.filter((item) => item.attended).length,
    history,
  };
}
