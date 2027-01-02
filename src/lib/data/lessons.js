import { apiGet, apiPatch, apiPost, ApiError } from "../api.js";

const LESSONS_ENDPOINT = "/lessons";

function requireId(value, what = "bài giảng") {
  const id = String(value ?? "").trim();
  if (!id) {
    throw new ApiError(`Thiếu mã ${what} để thao tác.`, {
      code: "INVALID_LESSON_ID",
    });
  }
  return id;
}

/**
 * Tải toàn bộ danh sách bài giảng từ API (/lessons).
 * Lọc bỏ bản ghi đã lưu trữ (xóa mềm, `archived: true`) ở phía client,
 * nhất quán với fetchSubmissions() trong submissions.js.
 * Không fallback về db.js hay localStorage khi lỗi.
 *
 * @param {{ onlyPublic?: boolean, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchLessons(options = {}) {
  const data = await apiGet(LESSONS_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu bài giảng từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  const active = data.filter((lesson) => lesson?.archived !== true);
  return options.onlyPublic
    ? active.filter((lesson) => lesson?.isPublic === true)
    : active;
}

/**
 * Tải các bài giảng công khai (isPublic === true).
 * Đã kiểm chứng trên json-server 1.0.0-beta.15: query param `?isPublic=true`
 * lọc được nhưng phụ thuộc cách server so sánh chuỗi; ở đây lọc phía client
 * cho an toàn và nhất quán.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchPublicLessons(options = {}) {
  return fetchLessons({ ...options, onlyPublic: true });
}

/**
 * Thêm một bài giảng mới (POST /lessons).
 *
 * @param {Record<string, any>} record phải có title và topic
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function createLesson(record, options = {}) {
  const safeRecord = record && typeof record === "object" ? record : {};
  if (!String(safeRecord.title ?? "").trim()) {
    throw new ApiError("Thiếu tiêu đề bài giảng để tạo mới.", {
      code: "INVALID_LESSON_TITLE",
    });
  }
  if (!String(safeRecord.topic ?? "").trim()) {
    throw new ApiError("Thiếu chủ đề (topic) của bài giảng.", {
      code: "INVALID_LESSON_TOPIC",
    });
  }
  return apiPost(LESSONS_ENDPOINT, safeRecord, options);
}

/**
 * Cập nhật một phần nội dung bài giảng (PATCH /lessons/:id).
 * Chỉ cho phép các trường nội dung thường dùng, chặn field lạ.
 *
 * @param {string} lessonId
 * @param {Record<string, any>} updates
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function updateLesson(lessonId, updates, options = {}) {
  const safeId = requireId(lessonId);
  const allowed = ["title", "topic", "theme", "summary", "theory", "exampleCode", "exampleOutput", "isPublic", "courseId", "chapterId", "chapter", "order"];
  const body = {};
  for (const key of allowed) {
    if (updates && key in updates) body[key] = updates[key];
  }
  if (!Object.keys(body).length) {
    throw new ApiError("Không có thay đổi nào để cập nhật bài giảng.", {
      code: "NO_CHANGES",
    });
  }
  return apiPatch(
    `${LESSONS_ENDPOINT}/${encodeURIComponent(safeId)}`,
    body,
    options,
  );
}

/**
 * Lưu trữ một bài giảng (xóa mềm: đặt `archived: true` qua PATCH, không hard
 * delete) — nhất quán với archiveSubmission() phục vụ P5.1.
 *
 * @param {string} lessonId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function archiveLesson(lessonId, options = {}) {
  const safeId = requireId(lessonId);
  return apiPatch(
    `${LESSONS_ENDPOINT}/${encodeURIComponent(safeId)}`,
    { archived: true },
    options,
  );
}