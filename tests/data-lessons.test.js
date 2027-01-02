import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchLessons,
  fetchPublicLessons,
  createLesson,
  updateLesson,
  archiveLesson,
} from "../src/lib/data/lessons.js";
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

const LESSONS_FIXTURE = [
  {
    id: "lesson-1",
    title: "Hello World",
    topic: "intro",
    theme: "light",
    isPublic: true,
    courseId: "course-1",
    chapterId: "chap-1",
    chapter: "Introduction",
    order: 1,
    summary: "Learn hello world",
    theory: "...",
    exampleCode: "print('hello')",
    exampleOutput: "hello",
    lineByLine: [],
    quiz: {},
  },
  {
    id: "lesson-2",
    title: "Private Lesson",
    topic: "intro",
    theme: "dark",
    isPublic: false,
    courseId: "course-1",
    chapterId: "chap-1",
    chapter: "Introduction",
    order: 2,
    summary: "...",
    theory: "...",
    exampleCode: "...",
    exampleOutput: "...",
    lineByLine: [],
    quiz: {},
  },
];

function mockFetchJsonServer({
  lessons = LESSONS_FIXTURE,
} = {}) {
  const lessonStore = lessons.map((l) => clone(l));
  return vi.spyOn(globalThis, "fetch").mockImplementation((url, init) => {
    const parsed = new URL(url);
    const method = init?.method || "GET";
    const segments = parsed.pathname.split("/").filter(Boolean);
    const resource = segments[0];
    if (resource === "lessons") {
      if (method === "POST") {
        const body = JSON.parse(init.body);
        const created = { id: body.id || `srv-lesson-${lessonStore.length + 1}`, ...body };
        lessonStore.push(created);
        return Promise.resolve(jsonResponse(clone(created), { status: 201 }));
      }
      if (method === "PATCH") {
        const id = decodeURIComponent(segments[1] || "");
        const target = lessonStore.find((l) => String(l.id) === id);
        if (!target) {
          return Promise.resolve(jsonResponse({ error: "Not Found" }, { status: 404 }));
        }
        Object.assign(target, JSON.parse(init.body));
        return Promise.resolve(jsonResponse(clone(target)));
      }
      return Promise.resolve(jsonResponse(clone(lessonStore)));
    }
    return Promise.resolve(jsonResponse({ error: "Not Found" }, { status: 404 }));
  });
}

describe("src/lib/data/lessons.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchLessons trả về toàn bộ danh sách bài học", async () => {
    const fetchSpy = mockFetchJsonServer();
    const list = await fetchLessons({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/lessons`);
    expect(list.map((l) => l.id)).toEqual(["lesson-1", "lesson-2"]);
  });

  it("fetchPublicLessons trả về các bài học có isPublic: true", async () => {
    const fetchSpy = mockFetchJsonServer();
    const list = await fetchPublicLessons({ baseUrl: BASE });
    expect(list.map((l) => l.id)).toEqual(["lesson-1"]);
  });

  it("fetchLessons ném ApiError khi API trả payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchLessons({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("createLesson gửi POST với dữ liệu bài học", async () => {
    const fetchSpy = mockFetchJsonServer();
    const payload = {
      id: "lesson-new",
      title: "New Lesson",
      topic: "new",
      theme: "light",
      isPublic: true,
      courseId: "course-1",
      chapterId: "chap-1",
      chapter: "Intro",
      order: 3,
      summary: "...",
      theory: "...",
      exampleCode: "...",
      exampleOutput: "...",
      lineByLine: [],
      quiz: {},
    };
    const created = await createLesson(payload, { baseUrl: BASE });
    const postCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "POST");
    expect(postCall[0]).toBe(`${BASE}/lessons`);
    expect(JSON.parse(postCall[1].body)).toEqual(payload);
    expect(created.id).toBe("lesson-new");
  });

  it("archiveLesson gửi PATCH với archived:true", async () => {
    const fetchSpy = mockFetchJsonServer();
    const archived = await archiveLesson("lesson-1", { baseUrl: BASE });
    const patchCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patchCall[0]).toBe(`${BASE}/lessons/lesson-1`);
    expect(JSON.parse(patchCall[1].body)).toEqual({ archived: true });
    expect(archived.archived).toBe(true);
  });

  it("fetchLessons bỏ qua bản ghi đã lưu trữ (xóa mềm)", async () => {
    mockFetchJsonServer({
      lessons: [
        { ...LESSONS_FIXTURE[0] },
        { ...LESSONS_FIXTURE[1], archived: true },
      ],
    });
    const list = await fetchLessons({ baseUrl: BASE });
    expect(list.map((l) => l.id)).toEqual(["lesson-1"]);
  });

  it("createLesson ném ApiError khi payload thiếu tiêu đề", async () => {
    const fetchSpy = mockFetchJsonServer();
    await expect(
      createLesson({ title: "   ", topic: "x" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ name: "ApiError" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("updateLesson ném ApiError khi không có thay đổi nào", async () => {
    const fetchSpy = mockFetchJsonServer();
    await expect(
      updateLesson("lesson-1", { fieldKhôngĐượcPhép: 1 }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ name: "ApiError", code: "NO_CHANGES" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("API lỗi (500) không được fallback về dữ liệu cứng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchPublicLessons({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });
});
