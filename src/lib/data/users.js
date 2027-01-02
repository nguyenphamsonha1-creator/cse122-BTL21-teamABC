import { apiGet, apiPatch, apiPost, ApiError } from "../api.js";
import { roleFromEmailDomain } from "../auth.js";

const USERS_ENDPOINT = "/users";

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

/**
 * Tải toàn bộ danh sách người dùng từ API (/users).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi.
 *
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchUsers({ signal, timeoutMs, baseUrl } = {}) {
  const data = await apiGet(USERS_ENDPOINT, { signal, timeoutMs, baseUrl });
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu người dùng từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return data;
}

/**
 * Tìm người dùng theo email (so sánh chính xác, không phân biệt hoa thường).
 *
 * Đã kiểm chứng trực tiếp trên json-server 1.0.0-beta.15: query param
 * `?email=...` lọc chính xác nhưng case-sensitive, nên tải danh sách rồi
 * lọc/snormalize email phía client để không phụ thuộc hành vi server.
 *
 * @param {string} email
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>|null>}
 */
export async function findUserByEmail(email, options) {
  const normalized = normalizeEmail(email);
  if (!normalized) return null;
  const users = await fetchUsers(options);
  return users.find((u) => normalizeEmail(u?.email) === normalized) || null;
}

/**
 * Tìm người dùng theo id.
 *
 * @param {string} userId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>|null>}
 */
export async function findUserById(userId, options) {
  const safeId = String(userId || "").trim();
  if (!safeId) return null;
  const users = await fetchUsers(options);
  return users.find((u) => String(u?.id ?? "") === safeId) || null;
}

/**
 * Xác thực đăng nhập trên dữ liệu người dùng lấy từ API.
 * Dùng lại `authenticateUser()` thuần trong `auth.js` để giữ một luồng kiểm tra duy nhất.
 *
 * @param {string} email
 * @param {string} password
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<{ ok: true, user: Record<string, any> } | { ok: false, error: string }>}
 */
export async function loginWithEmailPassword(email, password, options) {
  const users = await fetchUsers(options);
  const { authenticateUser } = await import("../auth.js");
  return authenticateUser(users, email, password);
}

/**
 * Tạo tài khoản mới bằng email trường (chỉ admin).
 * Chặn email trùng ở client vì json-server vẫn trả 201 khi gửi trùng `id`
 * hoặc trùng email (đã kiểm chứng).
 *
 * @param {{ name: string, email: string, password: string }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function createManagedUser(payload, options) {
  const email = normalizeEmail(payload?.email);
  const name = String(payload?.name ?? "").trim();
  const password = String(payload?.password ?? "");
  if (!name || !password) {
    throw new ApiError("Vui lòng nhập đầy đủ họ tên và mật khẩu.", {
      code: "INVALID_USER",
    });
  }
  if (!roleFromEmailDomain(email)) {
    throw new ApiError(
      "Email phải thuộc domain trường (@sv.edu.vn, @gv.edu.vn) hoặc admin@edu.vn.",
      { code: "INVALID_USER_EMAIL" },
    );
  }

  const existing = await fetchUsers(options);
  if (existing.some((u) => normalizeEmail(u?.email) === email)) {
    throw new ApiError("Email đã tồn tại trong hệ thống.", {
      code: "DUPLICATE_EMAIL",
    });
  }

  const role = roleFromEmailDomain(email);
  return apiPost(
    USERS_ENDPOINT,
    { name, email, password, role, disabled: false },
    options,
  );
}

/**
 * Bật/tắt trạng thái hoạt động của tài khoản qua PATCH /users/:id.
 *
 * @param {string} userId
 * @param {boolean} disabled
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function setUserDisabled(userId, disabled, options) {
  const safeId = String(userId || "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã người dùng để cập nhật.", {
      code: "INVALID_USER_ID",
    });
  }
  return apiPatch(
    `${USERS_ENDPOINT}/${encodeURIComponent(safeId)}`,
    { disabled: Boolean(disabled) },
    options,
  );
}
