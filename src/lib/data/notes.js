import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "../api.js";

const NOTES_ENDPOINT = "/notes";

function normalizeUserId(userId) {
  const id = String(userId || "").trim();
  if (!id) {
    throw new ApiError("Thiếu thông tin người dùng để truy cập ghi chú.", {
      code: "INVALID_USER",
    });
  }
  return id;
}

/**
 * Xây dựng đường dẫn truy vấn cho json-server 1.0 beta.
 * Đã kiểm chứng trực tiếp: lọc theo query param `?userId=...`.
 */
function buildNotesPath(userId) {
  const params = new URLSearchParams({ userId });
  return `${NOTES_ENDPOINT}?${params.toString()}`;
}

/**
 * Tải danh sách ghi chú của đúng một người dùng từ API.
 * Không fallback về db.js hay dữ liệu cứng khi lỗi hoặc rỗng.
 *
 * @param {string} userId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchNotesByUser(userId, { signal, timeoutMs, baseUrl } = {}) {
  const safeUserId = normalizeUserId(userId);
  const data = await apiGet(buildNotesPath(safeUserId), { signal, timeoutMs, baseUrl });
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu ghi chú từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data.filter((note) => note && note.userId === safeUserId);
}

/**
 * Lưu ghi chú cá nhân cho một người dùng:
 * - Có `existingId`: cập nhật qua PATCH /notes/:id
 * - Chưa có `existingId`: tạo mới qua POST /notes
 *
 * @param {string} userId
 * @param {string} content
 * @param {{ existingId?: string, title?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function saveUserNote(
  userId,
  content,
  {
    existingId = "",
    title = "Ghi chú cá nhân",
    signal,
    timeoutMs,
    baseUrl,
  } = {},
) {
  const safeUserId = normalizeUserId(userId);
  const updatedAt = new Date().toISOString();
  const safeContent = typeof content === "string" ? content : String(content ?? "");

  if (existingId) {
    return apiPatch(
      `${NOTES_ENDPOINT}/${encodeURIComponent(existingId)}`,
      { content: safeContent, updatedAt },
      { signal, timeoutMs, baseUrl },
    );
  }

  return apiPost(
    NOTES_ENDPOINT,
    {
      userId: safeUserId,
      title,
      content: safeContent,
      updatedAt,
    },
    { signal, timeoutMs, baseUrl },
  );
}

/**
 * Xóa một ghi chú theo id qua DELETE /notes/:id.
 *
 * @param {string} noteId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function deleteNote(noteId, { signal, timeoutMs, baseUrl } = {}) {
  const safeId = String(noteId || "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã ghi chú để xóa.", { code: "INVALID_NOTE_ID" });
  }
  return apiDelete(`${NOTES_ENDPOINT}/${encodeURIComponent(safeId)}`, {
    signal,
    timeoutMs,
    baseUrl,
  });
}
