import { apiGet, ApiError } from "../api.js";

const NOTIFICATIONS_ENDPOINT = "/notifications";

/**
 * Tải danh sách thông báo từ API (/notifications).
 * Đã kiểm chứng trên json-server 1.0.0-beta.15: query param lọc được nhưng
 * case-sensitive và `audience` có nhiều giá trị ("all", tên lớp), nên lọc
 * theo đối tượng phía client an toàn hơn. Trạng thái đã đọc vẫn lưu ở
 * localStorage như navbar.js hiện tại — KHÔNG gửi lên server.
 * Không fallback về db.js hay dữ liệu cứng khi lỗi.
 *
 * @param {{ audience?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchNotifications(options = {}) {
  const data = await apiGet(NOTIFICATIONS_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu thông báo từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  const active = data.filter((item) => item?.archived !== true);
  const audience = String(options.audience ?? "").trim();
  if (!audience) return active;
  return active.filter(
    (item) =>
      !item.audience ||
      item.audience === "all" ||
      String(item.audience) === audience,
  );
}