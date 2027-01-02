import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "../api.js";

const TEST_CASES_ENDPOINT = "/testCases";

function sortByOrder(list) {
  return [...list].sort((a, b) => {
    const orderA = Number.isFinite(Number(a?.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
    const orderB = Number.isFinite(Number(b?.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
    return orderA - orderB;
  });
}

/**
 * Tải danh sách test case từ API (/testCases hoặc /testCases?assignmentId=...).
 * Không fallback về db.js hay dữ liệu cứng khi lỗi hoặc rỗng.
 *
 * @param {{ assignmentId?: string, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<{ id: string, assignmentId: string, input: string, stdin: string, expected: string, order: number }>>}
 */
export async function fetchTestCases({ assignmentId, signal, timeoutMs, baseUrl } = {}) {
  const safeAssignmentId = String(assignmentId ?? "").trim();
  const path = safeAssignmentId
    ? `${TEST_CASES_ENDPOINT}?assignmentId=${encodeURIComponent(safeAssignmentId)}`
    : TEST_CASES_ENDPOINT;
  const data = await apiGet(path, { signal, timeoutMs, baseUrl });
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu test case từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  return sortByOrder(data);
}

/**
 * Tạo test case mới qua POST /testCases.
 * Không gửi `id` do json-server 1.0 beta tự sinh id.
 *
 * @param {{ assignmentId: string, input?: string, stdin?: string, expected: string, order?: number }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function createTestCase(payload, { signal, timeoutMs, baseUrl } = {}) {
  const assignmentId = String(payload?.assignmentId ?? "").trim();
  const input = String(payload?.input ?? "");
  const stdin = payload?.stdin !== undefined ? String(payload.stdin) : input;
  const expected = String(payload?.expected ?? "");
  const order = Number.isFinite(Number(payload?.order)) ? Number(payload.order) : 1;

  if (!assignmentId) {
    throw new ApiError("Thiếu mã bài tập cho test case.", {
      code: "INVALID_TEST_CASE",
    });
  }
  if (!expected.trim()) {
    throw new ApiError("Vui lòng nhập kết quả mong đợi cho test case.", {
      code: "INVALID_TEST_CASE",
    });
  }

  return apiPost(
    TEST_CASES_ENDPOINT,
    { assignmentId, input, stdin, expected, order },
    { signal, timeoutMs, baseUrl },
  );
}

/**
 * Cập nhật một test case qua PATCH /testCases/:id.
 *
 * @param {string} testCaseId
 * @param {Partial<{ input: string, stdin: string, expected: string, order: number }>} patch
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function updateTestCase(testCaseId, patch, { signal, timeoutMs, baseUrl } = {}) {
  const safeId = String(testCaseId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã test case để cập nhật.", {
      code: "INVALID_TEST_CASE_ID",
    });
  }
  return apiPatch(`${TEST_CASES_ENDPOINT}/${encodeURIComponent(safeId)}`, patch, {
    signal,
    timeoutMs,
    baseUrl,
  });
}

/**
 * Xóa một test case theo id qua DELETE /testCases/:id.
 *
 * @param {string} testCaseId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function deleteTestCase(testCaseId, { signal, timeoutMs, baseUrl } = {}) {
  const safeId = String(testCaseId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã test case để xóa.", {
      code: "INVALID_TEST_CASE_ID",
    });
  }
  return apiDelete(`${TEST_CASES_ENDPOINT}/${encodeURIComponent(safeId)}`, {
    signal,
    timeoutMs,
    baseUrl,
  });
}

/**
 * Xóa toàn bộ test case thuộc một bài tập.
 *
 * @param {string} assignmentId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<number>} số lượng test case đã xóa
 */
export async function deleteTestCasesByAssignment(
  assignmentId,
  { signal, timeoutMs, baseUrl } = {},
) {
  const safeId = String(assignmentId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã bài tập để xóa test case.", {
      code: "INVALID_ASSIGNMENT_ID",
    });
  }
  const cases = await fetchTestCases({
    assignmentId: safeId,
    signal,
    timeoutMs,
    baseUrl,
  });
  await Promise.all(
    cases.map((tc) => deleteTestCase(tc.id, { signal, timeoutMs, baseUrl })),
  );
  return cases.length;
}
