import { describe, it, expect, vi, afterEach } from "vitest";
import { fetchQuizQuestions, fetchQuizChapters } from "../src/lib/data/quiz.js";
import { ApiError } from "../src/lib/api.js";

const SAMPLE_QUESTIONS = [
  {
    id: "q-1",
    courseId: "py-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Hàm & Module",
    question: "Từ khóa khai báo hàm Python?",
    options: ["func", "def", "fn", "lambda"],
    correctAnswer: 1,
    explanation: "def khai báo hàm.",
  },
  {
    id: "q-2",
    courseId: "py-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Hàm & Module",
    question: "Từ khóa trả về giá trị?",
    options: ["break", "return", "yield", "pass"],
    correctAnswer: 1,
    explanation: "return trả về giá trị.",
  },
  {
    id: "q-3",
    courseId: "cpp-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Cấu trúc điều khiển",
    question: "Lệnh in ra màn hình trong C++?",
    options: ["cout <<", "cin >>", "print()", "echo"],
    correctAnswer: 0,
    explanation: "cout << xuất dữ liệu.",
  },
];

function jsonResponse(data, { status = 200, statusText = "OK" } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    statusText,
    headers: { "Content-Type": "application/json" },
  });
}

describe("src/lib/data/quiz.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("fetches quiz questions with courseId and chapterId filters", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse(SAMPLE_QUESTIONS.slice(0, 2)));

    const result = await fetchQuizQuestions({
      courseId: "py-basic",
      chapterId: "chuong-1",
      baseUrl: "http://localhost:3000",
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/quizQuestions?courseId=py-basic&chapterId=chuong-1");
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("q-1");
  });

  it("groups fetched questions into chapters", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse(SAMPLE_QUESTIONS));
    const chapters = await fetchQuizChapters({ baseUrl: "http://localhost:3000" });
    expect(chapters).toHaveLength(2);
    expect(chapters.find((c) => c.courseId === "py-basic")?.count).toBe(2);
    expect(chapters.find((c) => c.courseId === "cpp-basic")?.count).toBe(1);
  });

  it("returns empty array when API returns [] without falling back", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(() => Promise.resolve(jsonResponse([])));
    const questions = await fetchQuizQuestions({ baseUrl: "http://localhost:3000" });
    expect(questions).toEqual([]);

    const chapters = await fetchQuizChapters({ baseUrl: "http://localhost:3000" });
    expect(chapters).toEqual([]);
  });

  it("throws ApiError when API is offline / unreachable without falling back", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(
      fetchQuizQuestions({ baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({
      name: "ApiError",
      code: "NETWORK_ERROR",
    });
  });

  it("throws ApiError on HTTP 500 or non-array response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      jsonResponse({ message: "Server lỗi" }, { status: 500, statusText: "Internal Server Error" }),
    );
    await expect(
      fetchQuizQuestions({ baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({
      name: "ApiError",
      code: "HTTP_ERROR",
      status: 500,
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(jsonResponse({ items: [] }));
    await expect(
      fetchQuizQuestions({ baseUrl: "http://localhost:3000" }),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it("stays pending on slow response and resolves once data arrives", async () => {
    vi.useFakeTimers();
    let resolveFetch;
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        }),
    );

    let settled = false;
    const promise = fetchQuizQuestions({
      baseUrl: "http://localhost:3000",
      timeoutMs: 5000,
    }).then((data) => {
      settled = true;
      return data;
    });

    await vi.advanceTimersByTimeAsync(1500);
    expect(settled).toBe(false);

    resolveFetch(jsonResponse(SAMPLE_QUESTIONS));
    const data = await promise;
    expect(settled).toBe(true);
    expect(data).toHaveLength(3);
  });

  it("throws TIMEOUT ApiError when slow response exceeds timeoutMs", async () => {
    vi.useFakeTimers();
    vi.spyOn(globalThis, "fetch").mockImplementation(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener("abort", () => {
            reject(new DOMException("The operation was aborted.", "AbortError"));
          });
        }),
    );

    const promise = fetchQuizQuestions({
      baseUrl: "http://localhost:3000",
      timeoutMs: 200,
    });
    const assertion = expect(promise).rejects.toMatchObject({
      name: "ApiError",
      code: "TIMEOUT",
    });
    await vi.advanceTimersByTimeAsync(250);
    await assertion;
  });
});
