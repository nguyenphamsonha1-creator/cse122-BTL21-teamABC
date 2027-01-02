import { apiGet, ApiError } from "../api.js";

const SCHEDULES_ENDPOINT = "/schedules";

/**
 * Tải lịch học từ API (/schedules).
 * Không fallback về db.js hay localStorage khi lỗi.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchSchedules(options = {}) {
  const data = await apiGet(SCHEDULES_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu lịch học từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data.filter((item) => item?.archived !== true);
}