import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchCourseById, fetchCourses } from "../src/lib/data/courses.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const COURSES_FIXTURE = [
  {
    id: "py-basic",
    title: "Python cơ bản",
    language: "python",
    level: "BEGINNER",
    status: "PUBLISHED",
    icon: "🐍",
    description: "...",
    instructorEmail: "nam.th@gv.edu.vn",
  },
  {
    id: "cpp-basic",
    title: "C++ cơ bản",
    language: "cpp",
    level: "BEGINNER",
    status: "DRAFT",
    icon: "⚙️",
    description: "...",
    instructorEmail: "nam.th@gv.edu.vn",
  },
];

describe("src/lib/data/courses.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchCourses trả về toàn bộ danh sách khóa học từ GET /courses", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse(COURSES_FIXTURE));
    const list = await fetchCourses({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/courses`);
    expect(list.map((c) => c.id)).toEqual(["py-basic", "cpp-basic"]);
  });

  it("fetchCourses({onlyPublished}) chỉ trả về khóa PUBLISHED", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse(COURSES_FIXTURE),
    );
    const list = await fetchCourses({ onlyPublished: true, baseUrl: BASE });
    expect(list.map((c) => c.id)).toEqual(["py-basic"]);
  });

  it("fetchCourseById tìm đúng khóa theo id, trả null khi không có", async () => {
    const make = () => vi.spyOn(globalThis, "fetch").mockImplementation(() => Promise.resolve(jsonResponse(COURSES_FIXTURE)));
    make();
    const course = await fetchCourseById("cpp-basic", { baseUrl: BASE });
    expect(course?.title).toBe("C++ cơ bản");
    vi.restoreAllMocks();
    make();
    const missing = await fetchCourseById("nope", { baseUrl: BASE });
    expect(missing).toBeNull();
  });

  it("fetchCourses ném ApiError INVALID_RESPONSE khi payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ data: [] }));
    await expect(fetchCourses({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("API lỗi (500) không được fallback về dữ liệu cứng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchCourses({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });
});