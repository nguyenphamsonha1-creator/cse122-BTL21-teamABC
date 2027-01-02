import { apiGet, apiPost, ApiError } from "../api.js";

const FEEDBACKS_ENDPOINT = "/feedbacks";

/**
 * Tải danh sách góp ý chủ đề từ API (/feedbacks).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchFeedbacks(options = {}) {
  const data = await apiGet(FEEDBACKS_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu góp ý từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data
    .filter((item) => item?.archived !== true)
    .slice()
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
}

/**
 * Gửi góp ý chủ đề mới lên API (POST /feedbacks).
 * json-server 1.0.0-beta.15 tự sinh `id`, nên không gửi `id` từ client.
 *
 * @param {{ author?: string, topic: string, detail?: string }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function createFeedback(payload, options = {}) {
  const topic = String(payload?.topic ?? "").trim();
  if (!topic) {
    throw new ApiError("Vui lòng nhập chủ đề góp ý.", {
      code: "INVALID_FEEDBACK",
    });
  }
  const body = {
    author: String(payload?.author ?? "").trim() || "Khách tham quan",
    topic,
    detail: String(payload?.detail ?? "").trim(),
    status: "Đang chờ",
    createdAt: new Date().toISOString(),
  };
  return apiPost(FEEDBACKS_ENDPOINT, body, options);
}
