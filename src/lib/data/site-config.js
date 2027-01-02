import { apiGet, apiPatch, ApiError } from "../api.js";

const SITE_CONFIG_ENDPOINT = "/siteConfig";

/**
 * Tải cấu hình giao diện chung của trang (heroTitle, heroSubtitle,
 * announcement, primaryColor). DB chỉ có một bản ghi `site-main`.
 * Không fallback về db.js hay dữ liệu cứng khi lỗi — trang hiển thị
 * trạng thái lỗi kèm nút thử lại.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function fetchSiteConfig(options = {}) {
  const data = await apiGet(SITE_CONFIG_ENDPOINT, options);
  if (!Array.isArray(data) || !data.length) {
    throw new ApiError("Cấu hình giao diện từ API không hợp lệ hoặc rỗng.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data[0];
}

/**
 * Cập nhật cấu hình giao diện (PATCH /siteConfig/:id). Chỉ dùng cho admin;
 * json-server không xác thực nên đây là thao tác "mô phỏng" theo ghi chú
 * trong AGENTS.md.
 *
 * @param {string} id
 * @param {Record<string, any>} updates chỉ cho phép các field cấu hình an toàn
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function updateSiteConfig(id, updates, options = {}) {
  const safeId = String(id ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã cấu hình để cập nhật.", {
      code: "INVALID_SITE_CONFIG_ID",
    });
  }
  const allowed = ["heroTitle", "heroSubtitle", "announcement", "primaryColor"];
  const body = {};
  for (const key of allowed) {
    if (updates && key in updates) body[key] = updates[key];
  }
  if (!Object.keys(body).length) {
    throw new ApiError("Không có thay đổi nào để cập nhật cấu hình.", {
      code: "NO_CHANGES",
    });
  }
  return apiPatch(
    `${SITE_CONFIG_ENDPOINT}/${encodeURIComponent(safeId)}`,
    body,
    options,
  );
}