import { describe, it, expect, vi, afterEach } from "vitest";
import {
  fetchAssignments,
  fetchAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment,
} from "../src/lib/data/assignments.js";
import {
  fetchTestCases,
  createTestCase,
  updateTestCase,
  deleteTestCase,
  deleteTestCasesByAssignment,
} from "../src/lib/data/test-cases.js";
import { ApiError } from "../src/lib/api.js";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}

const TOPICS_FIXTURE = [
  { id: "top-loop", name: "Cấu trúc lặp" },
  { id: "top-recursion", name: "Đệ quy" },
];

const LANGUAGES_FIXTURE = [
  { id: "python", name: "Python" },
  { id: "cpp", name: "C++" },
];

const ASSIGNMENTS_FIXTURE = [
  {
    id: "ass-1",
    title: "Tính tổng",
    topicId: "top-loop",
    languageId: "python",
    difficulty: "Dễ",
    isPublic: true,
  },
  {
    id: "ass-2",
    title: "Đệ quy",
    topicId: "top-recursion",
    languageId: "cpp",
    difficulty: "Khó",
    isPublic: false,
  },
];

const TEST_CASES_FIXTURE = [
  { id: "tc-2", assignmentId: "ass-1", input: "10", expected: "30", order: 2 },
  { id: "tc-1", assignmentId: "ass-1", input: "5", expected: "6", order: 1 },
  { id: "tc-3", assignmentId: "ass-2", input: "6", expected: "12", order: 1 },
  { id: "tc-4", assignmentId: "ass-2", input: "7", expected: "42", order: 3 },
];

/**
 * Mock fetch theo bảng route đơn giản cho cả /assignments, /testCases,
 * /topics và /languages.
 */
function mockFetchRoutes({
  assignments = ASSIGNMENTS_FIXTURE,
  testCases = TEST_CASES_FIXTURE,
  topics = TOPICS_FIXTURE,
  languages = LANGUAGES_FIXTURE,
} = {}) {
  const assignmentStore = assignments.map((a) => clone(a));
  const testCaseStore = testCases.map((tc) => clone(tc));
  return vi.spyOn(globalThis, "fetch").mockImplementation((url, init) => {
    const method = init?.method || "GET";
    const parsed = new URL(url);
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (parsed.pathname === "/topics") return Promise.resolve(jsonResponse(topics));
    if (parsed.pathname === "/languages") return Promise.resolve(jsonResponse(languages));
    if (parsed.pathname === "/testCases" || segments[0] === "testCases") {
      const id = segments[1];
      if (method === "POST") {
        const body = JSON.parse(init.body);
        testCaseStore.push({ id: "srv-tc-1", ...body });
        return Promise.resolve(jsonResponse({ id: "srv-tc-1", ...body }, { status: 201 }));
      }
      if (method === "DELETE") {
        const idx = testCaseStore.findIndex((tc) => tc.id === id);
        if (idx >= 0) testCaseStore.splice(idx, 1);
        return Promise.resolve(jsonResponse({}));
      }
      if (method === "PATCH") {
        const body = JSON.parse(init.body);
        const target = testCaseStore.find((tc) => tc.id === id);
        if (target) Object.assign(target, body);
        return Promise.resolve(jsonResponse(target ? clone(target) : body));
      }
      const assignmentId = parsed.searchParams.get("assignmentId");
      const list = assignmentId
        ? testCaseStore.filter((tc) => tc.assignmentId === assignmentId)
        : testCaseStore;
      return Promise.resolve(jsonResponse(clone(list)));
    }
    if (segments[0] === "assignments") {
      if (method === "POST") {
        const body = JSON.parse(init.body);
        return Promise.resolve(jsonResponse({ id: "srv-ass-1", ...body }, { status: 201 }));
      }
      if (segments.length === 2) {
        const id = segments[1];
        if (method === "DELETE") {
          const idx = assignmentStore.findIndex((a) => a.id === id);
          if (idx >= 0) assignmentStore.splice(idx, 1);
          return Promise.resolve(jsonResponse({}));
        }
        if (method === "PATCH") {
          const body = JSON.parse(init.body);
          const target = assignmentStore.find((a) => a.id === id);
          if (target) Object.assign(target, body);
          return Promise.resolve(jsonResponse(target || body));
        }
        const found = assignmentStore.find((a) => a.id === id);
        return Promise.resolve(jsonResponse(found || { message: "Not found" }, { status: found ? 200 : 404 }));
      }
      return Promise.resolve(jsonResponse(clone(assignmentStore)));
    }
    return Promise.resolve(jsonResponse({ message: "Not found" }, { status: 404 }));
  });
}

const BASE = "http://localhost:3000";

describe("src/lib/data/test-cases.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches test cases filtered by assignmentId and sorts by order", async () => {
    const fetchSpy = mockFetchRoutes();
    const cases = await fetchTestCases({ assignmentId: "ass-1", baseUrl: BASE });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/testCases?assignmentId=ass-1`);
    expect(cases.map((tc) => tc.order)).toEqual([1, 2]);
  });

  it("sorts test cases by order when fetching the full list", async () => {
    const fetchSpy = mockFetchRoutes();
    const all = await fetchTestCases({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/testCases`);
    // tc-1, tc-2 thuộc ass-1 (order 1,2 xen kẽ trong dữ liệu gốc);
    // sau sắp xếp theo order, hai bản ghi order 1 phải đứng trước order 2.
    const orders = all.map((tc) => tc.order);
    expect(orders.slice(0, 2)).toEqual([1, 1]);
    expect(orders).toEqual([...orders].sort((a, b) => a - b));
    expect(all.map((tc) => tc.id)).toEqual(["tc-1", "tc-3", "tc-2", "tc-4"]);
  });

  it("does not fall back when the API returns a non-array payload", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchTestCases({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("propagates network errors without falling back", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchTestCases({ baseUrl: BASE })).rejects.toBeInstanceOf(ApiError);
  });

  it("creates a test case via POST /testCases without sending id", async () => {
    const fetchSpy = mockFetchRoutes();
    const created = await createTestCase(
      { assignmentId: "ass-1", input: " 7 ", expected: " 42 ", order: 3 },
      { baseUrl: BASE },
    );
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/testCases`);
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent).toEqual({
      assignmentId: "ass-1",
      input: " 7 ",
      stdin: " 7 ",
      expected: " 42 ",
      order: 3,
    });
    expect(sent.id).toBeUndefined();
    expect(created.id).toBe("srv-tc-1");
  });

  it("rejects creating a test case without assignmentId or expected", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(createTestCase({ expected: "1" }, { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_TEST_CASE",
    });
    await expect(
      createTestCase({ assignmentId: "ass-1", expected: "   " }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_TEST_CASE" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("updates a test case via PATCH /testCases/:id", async () => {
    const fetchSpy = mockFetchRoutes();
    await updateTestCase("tc-1", { expected: "6" }, { baseUrl: BASE });
    const patchCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patchCall[0]).toBe(`${BASE}/testCases/tc-1`);
    expect(JSON.parse(patchCall[1].body)).toEqual({ expected: "6" });
  });

  it("deletes a test case via DELETE /testCases/:id", async () => {
    const fetchSpy = mockFetchRoutes();
    await deleteTestCase("tc-1", { baseUrl: BASE });
    const deleteCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "DELETE");
    expect(deleteCall[0]).toBe(`${BASE}/testCases/tc-1`);
  });

  it("rejects blank ids", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(updateTestCase("", {}, { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_TEST_CASE_ID",
    });
    await expect(deleteTestCase("  ", { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_TEST_CASE_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("deletes all test cases of an assignment", async () => {
    const fetchSpy = mockFetchRoutes();
    const removed = await deleteTestCasesByAssignment("ass-1", { baseUrl: BASE });
    expect(removed).toBe(2);
    const deletes = fetchSpy.mock.calls.filter(
      ([, init]) => init?.method === "DELETE",
    );
    expect(deletes.map(([url]) => url).sort()).toEqual([
      `${BASE}/testCases/tc-1`,
      `${BASE}/testCases/tc-2`,
    ]);
  });

  it("rejects deleting test cases of a blank assignment id", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(
      deleteTestCasesByAssignment("", { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_ASSIGNMENT_ID" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("src/lib/data/assignments.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches assignments and joins test cases, topic and language", async () => {
    mockFetchRoutes();
    const assignments = await fetchAssignments({ baseUrl: BASE });
    expect(assignments).toHaveLength(2);
    const ass1 = assignments.find((a) => a.id === "ass-1");
    expect(ass1.topic).toBe("Cấu trúc lặp");
    expect(ass1.language).toBe("python");
    expect(ass1.languageName).toBe("Python");
    expect(ass1.testCases.map((tc) => tc.order)).toEqual([1, 2]);
    const ass2 = assignments.find((a) => a.id === "ass-2");
    expect(ass2.topic).toBe("Đệ quy");
    expect(ass2.languageName).toBe("C++");
  });

  it("returns an empty list without falling back when the API is empty", async () => {
    mockFetchRoutes({ assignments: [], testCases: [] });
    const assignments = await fetchAssignments({ baseUrl: BASE });
    expect(assignments).toEqual([]);
  });

  it("throws ApiError when /assignments returns a non-array payload", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation((url, init) => {
      const parsed = new URL(url);
      if (parsed.pathname === "/assignments") {
        return Promise.resolve(jsonResponse({ items: [] }));
      }
      return mockFetchRoutes()(url, init);
    });
    await expect(fetchAssignments({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("propagates network errors without falling back", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchAssignments({ baseUrl: BASE })).rejects.toBeInstanceOf(ApiError);
  });

  it("can skip loading test cases", async () => {
    const fetchSpy = mockFetchRoutes();
    const assignments = await fetchAssignments({
      includeTestCases: false,
      baseUrl: BASE,
    });
    expect(assignments).toHaveLength(2);
    const testCaseCalls = fetchSpy.mock.calls.filter(
      ([url]) => String(url).includes("/testCases"),
    );
    expect(testCaseCalls).toHaveLength(0);
  });

  it("fetches a single assignment with its test cases", async () => {
    mockFetchRoutes();
    const ass = await fetchAssignmentById("ass-1", { baseUrl: BASE });
    expect(ass.id).toBe("ass-1");
    expect(ass.topic).toBe("Cấu trúc lặp");
    expect(ass.testCases).toHaveLength(2);
  });

  it("rejects blank assignment ids for fetch/update/delete", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(fetchAssignmentById("", { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_ASSIGNMENT_ID",
    });
    await expect(updateAssignment("", {}, { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_ASSIGNMENT_ID",
    });
    await expect(deleteAssignment("", { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_ASSIGNMENT_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("creates an assignment via POST /assignments without sending id", async () => {
    const fetchSpy = mockFetchRoutes();
    const created = await createAssignment(
      { title: "  Bài mới  ", topicId: "top-loop", difficulty: "Trung bình" },
      { baseUrl: BASE },
    );
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/assignments`);
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent.title).toBe("Bài mới");
    expect(sent.id).toBeUndefined();
    expect(created.id).toBe("srv-ass-1");
  });

  it("rejects creating an assignment with a blank title", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(
      createAssignment({ title: "   " }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_ASSIGNMENT" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("updates an assignment via PATCH /assignments/:id", async () => {
    const fetchSpy = mockFetchRoutes();
    await updateAssignment("ass-1", { title: "Đổi tên" }, { baseUrl: BASE });
    const patchCall = fetchSpy.mock.calls.find(
      ([, init]) => init?.method === "PATCH",
    );
    expect(patchCall[0]).toBe(`${BASE}/assignments/ass-1`);
    expect(JSON.parse(patchCall[1].body)).toEqual({ title: "Đổi tên" });
  });

  it("deletes an assignment together with its test cases by default", async () => {
    const fetchSpy = mockFetchRoutes();
    await deleteAssignment("ass-1", { baseUrl: BASE });
    const deletes = fetchSpy.mock.calls.filter(
      ([, init]) => init?.method === "DELETE",
    );
    expect(deletes.map(([url]) => url).sort()).toEqual([
      `${BASE}/assignments/ass-1`,
      `${BASE}/testCases/tc-1`,
      `${BASE}/testCases/tc-2`,
    ]);
  });

  it("deletes only the assignment when deleteTestCases is false", async () => {
    const fetchSpy = mockFetchRoutes();
    await deleteAssignment("ass-1", {
      deleteTestCases: false,
      baseUrl: BASE,
    });
    const deletes = fetchSpy.mock.calls.filter(
      ([, init]) => init?.method === "DELETE",
    );
    expect(deletes).toHaveLength(1);
    expect(deletes[0][0]).toBe(`${BASE}/assignments/ass-1`);
  });
});