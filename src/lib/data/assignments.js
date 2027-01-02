import { apiDelete, apiGet, apiPatch, apiPost, ApiError } from "../api.js";
import { fetchLanguages } from "./languages.js";
import { deleteTestCasesByAssignment, fetchTestCases } from "./test-cases.js";
import { fetchTopics } from "./topics.js";

const ASSIGNMENTS_ENDPOINT = "/assignments";

function groupTestCasesByAssignment(testCases) {
  const map = new Map();
  for (const tc of testCases) {
    if (!tc?.assignmentId) continue;
    if (!map.has(tc.assignmentId)) {
      map.set(tc.assignmentId, []);
    }
    map.get(tc.assignmentId).push(tc);
  }
  return map;
}

function enrichAssignment(assignment, { testCasesByAssignment, topicsById, languagesById }) {
  const topicObj = assignment.topicId ? topicsById.get(assignment.topicId) : null;
  const languageObj = assignment.languageId ? languagesById.get(assignment.languageId) : null;
  const testCases = testCasesByAssignment
    ? testCasesByAssignment.get(assignment.id) || []
    : Array.isArray(assignment.testCases)
      ? assignment.testCases
      : [];

  return {
    ...assignment,
    topic: topicObj?.name || assignment.topic || assignment.topicId || "",
    language: assignment.languageId || assignment.language || "",
    languageName: languageObj?.name || assignment.languageId || assignment.language || "",
    testCases: testCases.map((tc) => ({ ...tc })),
  };
}

/**
 * Tải danh sách bài tập từ API (/assignments), ghép kèm testCases, topic và language.
 * Không fallback về db.js hay dữ liệu cứng khi lỗi hoặc rỗng.
 *
 * @param {{ includeTestCases?: boolean, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function fetchAssignments({
  includeTestCases = true,
  signal,
  timeoutMs,
  baseUrl,
} = {}) {
  const reqOpts = { signal, timeoutMs, baseUrl };
  const [assignmentsRaw, testCasesRaw, topicsRaw, languagesRaw] = await Promise.all([
    apiGet(ASSIGNMENTS_ENDPOINT, reqOpts),
    includeTestCases ? fetchTestCases(reqOpts) : Promise.resolve([]),
    fetchTopics(reqOpts),
    fetchLanguages(reqOpts),
  ]);

  if (!Array.isArray(assignmentsRaw)) {
    throw new ApiError("Dữ liệu bài tập từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data: assignmentsRaw,
    });
  }

  const testCasesByAssignment = includeTestCases
    ? groupTestCasesByAssignment(testCasesRaw)
    : null;
  const topicsById = new Map(topicsRaw.map((t) => [t.id, t]));
  const languagesById = new Map(languagesRaw.map((l) => [l.id, l]));

  return assignmentsRaw.map((a) =>
    enrichAssignment(a, { testCasesByAssignment, topicsById, languagesById }),
  );
}

/**
 * Tải một bài tập theo id kèm testCases, topic và language.
 *
 * @param {string} assignmentId
 * @param {{ includeTestCases?: boolean, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function fetchAssignmentById(
  assignmentId,
  { includeTestCases = true, signal, timeoutMs, baseUrl } = {},
) {
  const safeId = String(assignmentId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã bài tập.", {
      code: "INVALID_ASSIGNMENT_ID",
    });
  }

  const reqOpts = { signal, timeoutMs, baseUrl };
  const [assignmentRaw, testCasesRaw, topicsRaw, languagesRaw] = await Promise.all([
    apiGet(`${ASSIGNMENTS_ENDPOINT}/${encodeURIComponent(safeId)}`, reqOpts),
    includeTestCases ? fetchTestCases({ assignmentId: safeId, ...reqOpts }) : Promise.resolve([]),
    fetchTopics(reqOpts),
    fetchLanguages(reqOpts),
  ]);

  if (!assignmentRaw || typeof assignmentRaw !== "object") {
    throw new ApiError("Không tìm thấy bài tập.", {
      code: "INVALID_RESPONSE",
      data: assignmentRaw,
    });
  }

  const testCasesByAssignment = includeTestCases
    ? new Map([[assignmentRaw.id, testCasesRaw]])
    : null;
  const topicsById = new Map(topicsRaw.map((t) => [t.id, t]));
  const languagesById = new Map(languagesRaw.map((l) => [l.id, l]));

  return enrichAssignment(assignmentRaw, {
    testCasesByAssignment,
    topicsById,
    languagesById,
  });
}

/**
 * Tạo bài tập mới qua POST /assignments.
 * Không gửi `id` do json-server 1.0 beta tự sinh id.
 *
 * @param {{ title: string, topicId?: string, difficulty?: string, languageId?: string, isPublic?: boolean, description?: string, starterCode?: string, struggleRate?: number }} payload
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function createAssignment(payload, { signal, timeoutMs, baseUrl } = {}) {
  const title = String(payload?.title ?? "").trim();
  if (!title) {
    throw new ApiError("Vui lòng nhập tiêu đề bài tập.", {
      code: "INVALID_ASSIGNMENT",
    });
  }

  const body = {
    title,
    topicId: String(payload?.topicId ?? "").trim(),
    difficulty: String(payload?.difficulty ?? "Dễ").trim() || "Dễ",
    languageId: String(payload?.languageId ?? "python").trim() || "python",
    isPublic: Boolean(payload?.isPublic ?? true),
    description: String(payload?.description ?? "").trim(),
    starterCode: String(payload?.starterCode ?? ""),
    struggleRate: Number.isFinite(Number(payload?.struggleRate))
      ? Number(payload.struggleRate)
      : 0,
  };

  return apiPost(ASSIGNMENTS_ENDPOINT, body, { signal, timeoutMs, baseUrl });
}

/**
 * Cập nhật bài tập qua PATCH /assignments/:id.
 *
 * @param {string} assignmentId
 * @param {Record<string, any>} patch
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function updateAssignment(
  assignmentId,
  patch,
  { signal, timeoutMs, baseUrl } = {},
) {
  const safeId = String(assignmentId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã bài tập để cập nhật.", {
      code: "INVALID_ASSIGNMENT_ID",
    });
  }
  return apiPatch(
    `${ASSIGNMENTS_ENDPOINT}/${encodeURIComponent(safeId)}`,
    patch,
    { signal, timeoutMs, baseUrl },
  );
}

/**
 * Xóa bài tập theo id qua DELETE /assignments/:id.
 * Mặc định xóa kèm các testCase thuộc bài tập đó trước.
 *
 * @param {string} assignmentId
 * @param {{ deleteTestCases?: boolean, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 */
export async function deleteAssignment(
  assignmentId,
  { deleteTestCases = true, signal, timeoutMs, baseUrl } = {},
) {
  const safeId = String(assignmentId ?? "").trim();
  if (!safeId) {
    throw new ApiError("Thiếu mã bài tập để xóa.", {
      code: "INVALID_ASSIGNMENT_ID",
    });
  }

  if (deleteTestCases) {
    await deleteTestCasesByAssignment(safeId, { signal, timeoutMs, baseUrl });
  }

  return apiDelete(`${ASSIGNMENTS_ENDPOINT}/${encodeURIComponent(safeId)}`, {
    signal,
    timeoutMs,
    baseUrl,
  });
}
