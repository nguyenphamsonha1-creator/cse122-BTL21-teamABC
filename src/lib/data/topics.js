import { apiDelete, apiGet, apiPost, ApiError } from "../api.js";

const TOPICS_ENDPOINT = "/topics";

/**
 * Tải danh sách chủ đề từ API (/topics).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi hoặc rỗng.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<{ id: string, name: string, description?: string }>>}
 */
export async function fetchTopics({ signal, timeoutMs, baseUrl } = {}) {
  const data = await apiGet(TOPICS_ENDPOINT, { signal, timeoutMs, baseUrl });
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu chủ đề từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data;
}

/**
 * Tạo chủ đề mới qua POST /topics.
 * Không gửi `id` do json-server 1.0 beta tự sinh id.
 *
 * @param {{ name: string, description?: string }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<{ id: string, name: string, description: string }>}
 */
export async function createTopic(payload, { signal, timeoutMs, baseUrl } = {}) {
  const name = String(payload?.name ?? "").trim();
  const description = String(payload?.description ?? "").trim();

  if (!name) {
    throw new ApiError("Vui lòng nhập tên chủ đề.", {
      code: "INVALID_TOPIC",
    });
  }

  return apiPost(
    TOPICS_ENDPOINT,
    { name, description },
    { signal, timeoutMs, baseUrl },
  );
}

/**
 * Xóa một chủ đề theo id qua DELETE /topics/:id.
 *
 * @param {string} topicId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function deleteTopic(topicId, { signal, timeoutMs, baseUrl } = {}) {
  const safeId = String(topicId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã chủ đề để xóa.", {
      code: "INVALID_TOPIC_ID",
    });
  }
  return apiDelete(`${TOPICS_ENDPOINT}/${encodeURIComponent(safeId)}`, {
    signal,
    timeoutMs,
    baseUrl,
  });
}
