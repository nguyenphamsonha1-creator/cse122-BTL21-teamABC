import { apiGet, ApiError } from "../api.js";
import { groupQuizChapters } from "../quiz-bank.js";

const QUIZ_ENDPOINT = "/quizQuestions";

/**
 * Xây dựng đường dẫn truy vấn cho json-server 1.0 beta.
 * Đã kiểm chứng trực tiếp: lọc theo query param `?courseId=...&chapterId=...`.
 */
function buildQuizPath({ courseId, chapterId } = {}) {
  const params = new URLSearchParams();
  if (courseId) params.set("courseId", courseId);
  if (chapterId) params.set("chapterId", chapterId);
  const query = params.toString();
  return query ? `${QUIZ_ENDPOINT}?${query}` : QUIZ_ENDPOINT;
}

/**
 * Tải danh sách câu hỏi trắc nghiệm từ API.
 * Không fallback về db.js hay dữ liệu cứng khi lỗi hoặc rỗng.
 *
 * @param {{ courseId?: string, chapterId?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchQuizQuestions({
  courseId = "",
  chapterId = "",
  signal,
  timeoutMs,
  baseUrl,
} = {}) {
  const path = buildQuizPath({ courseId, chapterId });
  const data = await apiGet(path, { signal, timeoutMs, baseUrl });
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu câu hỏi trắc nghiệm từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data;
}

/**
 * Tải và nhóm các chương trắc nghiệm từ API.
 *
 * @param {{ courseId?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<{ key: string, courseId: string, chapterId: string, chapter: string, count: number }>>}
 */
export async function fetchQuizChapters(options = {}) {
  const questions = await fetchQuizQuestions(options);
  return groupQuizChapters(questions);
}
