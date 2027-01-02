import { apiDelete, apiGet, apiPost, ApiError } from "../api.js";

const LANGUAGES_ENDPOINT = "/languages";

/**
 * Tải danh sách ngôn ngữ lập trình từ API (/languages).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi hoặc rỗng.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<{ id: string, name: string, version: string, fileExtension: string }>>}
 */
export async function fetchLanguages({ signal, timeoutMs, baseUrl } = {}) {
  const data = await apiGet(LANGUAGES_ENDPOINT, { signal, timeoutMs, baseUrl });
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu ngôn ngữ từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data;
}

/**
 * Tạo ngôn ngữ mới qua POST /languages.
 * Không gửi `id` do json-server 1.0 beta tự sinh id.
 *
 * @param {{ name: string, version: string, fileExtension: string }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<{ id: string, name: string, version: string, fileExtension: string }>}
 */
export async function createLanguage(payload, { signal, timeoutMs, baseUrl } = {}) {
  const name = String(payload?.name ?? "").trim();
  const version = String(payload?.version ?? "").trim();
  const fileExtension = String(payload?.fileExtension ?? "")
    .trim()
    .replace(/^\.+/, "")
    .toLowerCase();

  if (!name) {
    throw new ApiError("Vui lòng nhập tên ngôn ngữ.", {
      code: "INVALID_LANGUAGE",
    });
  }
  if (!version) {
    throw new ApiError("Vui lòng nhập phiên bản ngôn ngữ.", {
      code: "INVALID_LANGUAGE",
    });
  }
  if (!fileExtension) {
    throw new ApiError("Vui lòng nhập phần mở rộng tệp (ví dụ: py, cpp, rs).", {
      code: "INVALID_LANGUAGE",
    });
  }

  return apiPost(
    LANGUAGES_ENDPOINT,
    { name, version, fileExtension },
    { signal, timeoutMs, baseUrl },
  );
}

/**
 * Xóa một ngôn ngữ theo id qua DELETE /languages/:id.
 *
 * @param {string} languageId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function deleteLanguage(languageId, { signal, timeoutMs, baseUrl } = {}) {
  const safeId = String(languageId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã ngôn ngữ để xóa.", {
      code: "INVALID_LANGUAGE_ID",
    });
  }
  return apiDelete(`${LANGUAGES_ENDPOINT}/${encodeURIComponent(safeId)}`, {
    signal,
    timeoutMs,
    baseUrl,
  });
}
