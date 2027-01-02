import { apiGet, apiPost, ApiError } from "../api.js";

const QUESTIONS_ENDPOINT = "/questions";

/**
 * Tải danh sách câu hỏi thảo luận từ API (/questions).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi.
 *
 * @param {{ lesson?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchQuestions(options = {}) {
  const data = await apiGet(QUESTIONS_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu câu hỏi từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  const active = data.filter((item) => item?.archived !== true);
  const lesson = String(options.lesson ?? "").trim();
  if (!lesson) return active;
  return active.filter((item) => String(item?.lesson ?? "") === lesson);
}

/**
 * Gửi câu hỏi thảo luận mới lên API (POST /questions).
 * json-server 1.0.0-beta.15 tự sinh `id`, nên không gửi `id` từ client.
 *
 * @param {{ author?: string, lesson?: string, text: string, reply?: string }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function createQuestion(payload, options = {}) {
  const text = String(payload?.text ?? "").trim();
  if (!text) {
    throw new ApiError("Vui lòng nhập nội dung câu hỏi.", {
      code: "INVALID_QUESTION",
    });
  }
  return apiPost(
    QUESTIONS_ENDPOINT,
    {
      author: String(payload?.author ?? "").trim() || "Sinh viên",
      lesson: String(payload?.lesson ?? "").trim(),
      text,
      reply: String(payload?.reply ?? "").trim(),
    },
    options,
  );
}
