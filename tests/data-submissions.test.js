import { afterEach, describe, expect, it, vi } from "vitest";
import {
  archiveSubmission,
  createSubmission,
  fetchSubmissionResults,
  fetchSubmissions,
  fetchSubmissionsByStudent,
  updateSubmissionStatus,
} from "../src/lib/data/submissions.js";
import { ApiError } from "../src/lib/api.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}

const SUBMISSIONS_FIXTURE = [
  {
    id: "sub-1",
    studentId: "sv01",
    assignmentId: "ass-1",
    status: "PASS (3/3)",
    submittedAt: "2026-12-28T09:50:00.000Z",
    archived: false,
  },
  {
    id: "sub-2",
    studentId: "sv02",
    assignmentId: "ass-1",
    status: "FAIL (1/3)",
    submittedAt: "2026-12-29T09:50:00.000Z",
    archived: false,
  },
  {
    id: "sub-3",
    studentId: "sv01",
    assignmentId: "ass-2",
    status: "PASS (2/2)",
    submittedAt: "2026-12-30T09:50:00.000Z",
    archived: true,
  },
];

const RESULTS_FIXTURE = [
  { id: "sr-1", submissionId: "sub-1", testCaseId: "tc-1", passed: true, actualOutput: "30", error: null },
  { id: "sr-2", submissionId: "sub-1", testCaseId: "tc-2", passed: false, actualOutput: "31", error: null },
  { id: "sr-3", submissionId: "sub-2", testCaseId: "tc-1", passed: false, actualOutput: "0", error: "timeout" },
];

/**
 * Mock fetch theo kiểu json-server:
 * - GET /submissions -> toàn bộ danh sách
 * - GET /submissionResults?submissionId=... -> lọc theo query param
 * - POST /submissions -> tạo mới, server giữ id nếu client gửi kèm
 * - PATCH /submissions/:id -> cập nhật một phần
 */
function mockFetchJsonServer({
  submissions = SUBMISSIONS_FIXTURE,
  results = RESULTS_FIXTURE,
} = {}) {
  const submissionStore = submissions.map((s) => clone(s));
  const resultStore = results.map((r) => clone(r));
  return vi.spyOn(globalThis, "fetch").mockImplementation((url, init) => {
    const parsed = new URL(url);
    const method = init?.method || "GET";
    const segments = parsed.pathname.split("/").filter(Boolean);
    const resource = segments[0];
    if (resource === "submissions") {
      if (method === "POST") {
        const body = JSON.parse(init.body);
        const created = { id: body.id || `srv-${submissionStore.length + 1}`, ...body };
        submissionStore.push(created);
        return Promise.resolve(jsonResponse(clone(created), { status: 201 }));
      }
      if (method === "PATCH") {
        const id = decodeURIComponent(segments[1] || "");
        const target = submissionStore.find((s) => String(s.id) === id);
        if (!target) {
          return Promise.resolve(jsonResponse({ error: "Not Found" }, { status: 404 }));
        }
        Object.assign(target, JSON.parse(init.body));
        return Promise.resolve(jsonResponse(clone(target)));
      }
      return Promise.resolve(jsonResponse(clone(submissionStore)));
    }
    if (resource === "submissionResults") {
      const submissionId = parsed.searchParams.get("submissionId");
      const list = submissionId
        ? resultStore.filter((r) => String(r.submissionId) === submissionId)
        : resultStore;
      return Promise.resolve(jsonResponse(clone(list)));
    }
    return Promise.resolve(jsonResponse({ error: "Not Found" }, { status: 404 }));
  });
}

describe("src/lib/data/submissions.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchSubmissions trả về danh sách từ GET /submissions và lọc bản ghi đã archived", async () => {
    const fetchSpy = mockFetchJsonServer();
    const list = await fetchSubmissions({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/submissions`);
    // sub-3 đã archived -> bị loại, chỉ còn 2 bản ghi active
    expect(list.map((s) => s.id)).toEqual(["sub-1", "sub-2"]);
  });

  it("fetchSubmissions ném ApiError khi API trả payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchSubmissions({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("fetchSubmissions lan truyền lỗi mạng, không fallback dữ liệu cũ", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchSubmissions({ baseUrl: BASE })).rejects.toBeInstanceOf(ApiError);
  });

  it("fetchSubmissionsByStudent lọc đúng theo người đăng nhập, id rỗng trả về rỗng", async () => {
    mockFetchJsonServer();
    const own = await fetchSubmissionsByStudent("sv01", { baseUrl: BASE });
    expect(own.map((s) => s.id)).toEqual(["sub-1"]);
    const other = await fetchSubmissionsByStudent("sv02", { baseUrl: BASE });
    expect(other.map((s) => s.id)).toEqual(["sub-2"]);
    expect(await fetchSubmissionsByStudent("  ", { baseUrl: BASE })).toEqual([]);
  });

  it("fetchSubmissionResults chỉ trả kết quả của đúng bài nộp", async () => {
    mockFetchJsonServer();
    const results = await fetchSubmissionResults("sub-1", { baseUrl: BASE });
    expect(results.map((r) => r.id)).toEqual(["sr-1", "sr-2"]);
  });

  it("fetchSubmissionResults ném lỗi khi thiếu mã bài nộp", async () => {
    const fetchSpy = mockFetchJsonServer();
    await expect(fetchSubmissionResults("  ", { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_SUBMISSION_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("createSubmission gửi POST với archived:false và submittedAt ISO thật", async () => {
    const fetchSpy = mockFetchJsonServer();
    const record = {
      id: "sub-local-1",
      studentId: "sv01",
      assignmentId: "ass-1",
      code: "print(1)",
      status: "PASS (1/1)",
      submittedAt: "2026-12-31T10:00:00.000Z",
    };
    const created = await createSubmission(record, { baseUrl: BASE });
    const postCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "POST");
    expect(postCall[0]).toBe(`${BASE}/submissions`);
    const sent = JSON.parse(postCall[1].body);
    expect(sent.archived).toBe(false);
    expect(sent.submittedAt).toBe("2026-12-31T10:00:00.000Z");
    expect(sent.studentId).toBe("sv01");
    expect(created.id).toBe("sub-local-1");
  });

  it("createSubmission chặn thiếu người nộp hoặc thiếu bài tập ngay ở client", async () => {
    const fetchSpy = mockFetchJsonServer();
    await expect(
      createSubmission({ assignmentId: "ass-1" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_STUDENT" });
    await expect(
      createSubmission({ studentId: "sv01" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_ASSIGNMENT" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("createSubmission ném ApiError khi API lỗi, không ghi bù localStorage", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(
      createSubmission(
        { studentId: "sv01", assignmentId: "ass-1", code: "x" },
        { baseUrl: BASE },
      ),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it("updateSubmissionStatus gửi PATCH /submissions/:id với đúng status và feedback", async () => {
    const fetchSpy = mockFetchJsonServer();
    const updated = await updateSubmissionStatus(
      "sub-1",
      { status: "PASS (đã duyệt)", feedback: "Tốt" },
      { baseUrl: BASE },
    );
    const patchCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patchCall[0]).toBe(`${BASE}/submissions/sub-1`);
    expect(JSON.parse(patchCall[1].body)).toEqual({
      status: "PASS (đã duyệt)",
      feedback: "Tốt",
    });
    expect(updated.status).toBe("PASS (đã duyệt)");
  });

  it("updateSubmissionStatus ném lỗi khi thiếu id hoặc không có thay đổi", async () => {
    const fetchSpy = mockFetchJsonServer();
    await expect(
      updateSubmissionStatus("  ", { status: "PASS" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_SUBMISSION_ID" });
    await expect(
      updateSubmissionStatus("sub-1", {}, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "NO_CHANGES" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("archiveSubmission lưu trữ mềm (PATCH archived:true), không hard delete", async () => {
    const fetchSpy = mockFetchJsonServer();
    const archived = await archiveSubmission("sub-1", { baseUrl: BASE });
    const patchCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patchCall[0]).toBe(`${BASE}/submissions/sub-1`);
    expect(JSON.parse(patchCall[1].body)).toEqual({ archived: true });
    expect(archived.archived).toBe(true);
    // Bản ghi đã lưu trữ không còn xuất hiện trong danh sách active
    const active = await fetchSubmissions({ baseUrl: BASE });
    expect(active.map((s) => s.id)).not.toContain("sub-1");
    expect(fetchSpy.mock.calls.filter(([, init]) => init?.method === "DELETE")).toHaveLength(0);
  });

  it("archiveSubmission ném lỗi khi thiếu id và không gọi fetch", async () => {
    const fetchSpy = mockFetchJsonServer();
    await expect(archiveSubmission("", { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_SUBMISSION_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});