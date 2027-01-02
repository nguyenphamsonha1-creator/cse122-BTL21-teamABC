import { apiGet, apiPost, ApiError } from "../api.js";

const SESSIONS_ENDPOINT = "/attendanceSessions";
const RECORDS_ENDPOINT = "/attendanceRecords";

/**
 * Tải danh sách phiên điểm danh từ API (/attendanceSessions).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchAttendanceSessions(options = {}) {
  const data = await apiGet(SESSIONS_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu phiên điểm danh từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data.filter((item) => item?.archived !== true);
}

/**
 * Tải danh sách bản ghi điểm danh từ API (/attendanceRecords).
 * Đã kiểm chứng trên json-server 1.0.0-beta.15: query `?studentId=...`
 * lọc chính xác, và ta vẫn lọc bổ sung phía client khi có `studentId`.
 *
 * @param {{ studentId?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchAttendanceRecords(options = {}) {
  const studentId = String(options.studentId ?? "").trim();
  const path = studentId
    ? `${RECORDS_ENDPOINT}?studentId=${encodeURIComponent(studentId)}`
    : RECORDS_ENDPOINT;
  const data = await apiGet(path, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu bản ghi điểm danh từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  const active = data.filter((item) => item?.archived !== true);
  if (!studentId) return active;
  return active.filter((item) => String(item?.studentId ?? "") === studentId);
}

/**
 * Ghi nhận một lượt điểm danh mới lên API (POST /attendanceRecords).
 * json-server 1.0.0-beta.15 tự sinh `id`, nên không gửi `id` từ client.
 *
 * @param {{ sessionId: string, studentId: string, method?: string, at?: string }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function createAttendanceRecord(payload, options = {}) {
  const sessionId = String(payload?.sessionId ?? "").trim();
  const studentId = String(payload?.studentId ?? "").trim();
  if (!sessionId || !studentId) {
    throw new ApiError("Thiếu mã phiên hoặc mã sinh viên khi điểm danh.", {
      code: "INVALID_ATTENDANCE",
    });
  }
  return apiPost(
    RECORDS_ENDPOINT,
    {
      sessionId,
      studentId,
      method: String(payload?.method || "code"),
      at: payload?.at || new Date().toISOString(),
    },
    options,
  );
}
