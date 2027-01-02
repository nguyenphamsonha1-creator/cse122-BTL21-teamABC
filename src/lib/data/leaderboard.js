import { apiGet, ApiError } from "../api.js";

const LEADERBOARD_ENDPOINT = "/leaderboard";

/**
 * Tải bảng xếp hạng từ API (/leaderboard).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchLeaderboard(options = {}) {
  const data = await apiGet(LEADERBOARD_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu bảng xếp hạng từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data.filter((item) => item?.archived !== true);
}
