import { apiGet, apiPatch, apiPost, ApiError } from "../api.js";

const SUBMISSIONS_ENDPOINT = "/submissions";
const SUBMISSION_RESULTS_ENDPOINT = "/submissionResults";

function requireId(value, what) {
  const id = String(value ?? "").trim();
  if (!id) {
    throw new ApiError(`Thiếu mã ${what} để thao tác bài nộp.`, {
      code: "INVALID_SUBMISSION_ID",
    });
  }
  return id;
}

/**
 * Tải toàn bộ danh sách bài nộp từ API (/submissions).
 * Lọc bỏ bản ghi đã lưu trữ (xóa mềm, `archived: true`) ở phía client.
 * Không fallback về db.js hay localStorage khi lỗi.
 *
 * Đã kiểm chứng trực tiếp trên json-server 1.0.0-beta.15: lọc theo query param
 * `?studentId=...` có hoạt động nhưng so sánh chuỗi chính xác (case-sensitive:
 * `?studentId=SV01` trả về rỗng), nên các hàm lọc theo người dùng vẫn tải danh
 * sách rồi lọc thêm phía client để không phụ thuộc hành vi server (giống users.js).
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchSubmissions(options = {}) {
  const data = await apiGet(SUBMISSIONS_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu bài nộp từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data.filter((s) => s?.archived !== true);
}

/**
 * Tìm các bài nộp của đúng một sinh viên (bản ghi chưa lưu trữ).
 *
 * @param {string} studentId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchSubmissionsByStudent(studentId, options = {}) {
  const safeId = String(studentId ?? "").trim();
  if (!safeId) return [];
  const submissions = await fetchSubmissions(options);
  return submissions.filter((s) => String(s?.studentId ?? "") === safeId);
}

/**
 * Lấy các kết quả test case thuộc về một bài nộp (/submissionResults).
 * Đã kiểm chứng query param `?submissionId=...` lọc chính xác trên json-server
 * 1.0.0-beta.15; vẫn lọc lại phía client cho an toàn.
 *
 * @param {string} submissionId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchSubmissionResults(submissionId, options = {}) {
  const safeId = requireId(submissionId, "bài nộp");
  const params = new URLSearchParams({ submissionId: safeId });
  const data = await apiGet(
    `${SUBMISSION_RESULTS_ENDPOINT}?${params.toString()}`,
    options,
  );
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu kết quả bài nộp từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data.filter((r) => String(r?.submissionId ?? "") === safeId);
}

/**
 * Lưu một bài nộp mới lên API (POST /submissions).
 * Bài nộp luôn kèm user đang đăng nhập, code, assignmentId và thời gian thật.
 * Nếu API lỗi thì ném ApiError — không ghi bù vào localStorage để tránh
 * "lưu dở dang" âm thầm (yêu cầu P4.8).
 *
 * @param {Record<string, any>} record bản ghi do `createSubmissionRecord()` dựng
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function createSubmission(record, options = {}) {
  const safeRecord = record && typeof record === "object" ? record : {};
  if (!String(safeRecord.studentId ?? "").trim()) {
    throw new ApiError("Không xác định được người đang đăng nhập để lưu bài nộp.", {
      code: "INVALID_STUDENT",
    });
  }
  if (!String(safeRecord.assignmentId ?? "").trim()) {
    throw new ApiError("Thiếu bài tập (assignmentId) để lưu bài nộp.", {
      code: "INVALID_ASSIGNMENT",
    });
  }
  const submittedAt =
    safeRecord.submittedAt instanceof Date
      ? safeRecord.submittedAt.toISOString()
      : String(safeRecord.submittedAt || new Date().toISOString());
  return apiPost(
    SUBMISSIONS_ENDPOINT,
    { ...safeRecord, submittedAt, archived: false },
    options,
  );
}

/**
 * Cập nhật trạng thái/nhận xét của một bài nộp (PATCH /submissions/:id).
 *
 * @param {string} submissionId
 * @param {{ status?: string, feedback?: string }} updates
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function updateSubmissionStatus(submissionId, updates, options = {}) {
  const safeId = requireId(submissionId, "bài nộp");
  const body = {};
  if (typeof updates?.status === "string") body.status = updates.status;
  if (typeof updates?.feedback === "string") body.feedback = updates.feedback;
  if (!Object.keys(body).length) {
    throw new ApiError("Không có thay đổi nào để cập nhật bài nộp.", {
      code: "NO_CHANGES",
    });
  }
  return apiPatch(
    `${SUBMISSIONS_ENDPOINT}/${encodeURIComponent(safeId)}`,
    body,
    options,
  );
}

/**
 * Lưu trữ một bài nộp (xóa mềm: đặt `archived: true` qua PATCH, không hard
 * delete) — phục vụ P5.1 "xóa thì lưu trữ và có xác nhận".
 *
 * @param {string} submissionId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function archiveSubmission(submissionId, options = {}) {
  const safeId = requireId(submissionId, "bài nộp");
  return apiPatch(
    `${SUBMISSIONS_ENDPOINT}/${encodeURIComponent(safeId)}`,
    { archived: true },
    options,
  );
}