import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchQuestions, createQuestion } from "../src/lib/data/questions.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const FIXTURE = [
  { id: "q-1", author: "Minh Khoa", lesson: "Bài 1", text: "Câu hỏi 1", reply: "" },
  { id: "q-2", author: "Thu Hà", lesson: "Bài 2", text: "Câu hỏi 2", reply: "Trả lời" },
];

describe("src/lib/data/questions.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchQuestions trả danh sách và lọc theo lesson", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async () =>
      jsonResponse([...FIXTURE, { id: "q-3", lesson: "Bài 1", archived: true }]),
    );
    const all = await fetchQuestions({ baseUrl: BASE });
    expect(all.map((q) => q.id)).toEqual(["q-1", "q-2"]);

    const byLesson = await fetchQuestions({ lesson: "Bài 2", baseUrl: BASE });
    expect(byLesson.map((q) => q.id)).toEqual(["q-2"]);
  });

  it("fetchQuestions ném INVALID_RESPONSE và không fallback khi 500", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await expect(fetchQuestions({ baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchQuestions({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });

  it("createQuestion gửi POST không kèm id và kiểm tra text rỗng", async () => {
    await expect(
      createQuestion({ text: "" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_QUESTION" });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ id: "q-new", text: "Hỏi" }, { status: 201 }),
    );
    await createQuestion({ text: "Hỏi", lesson: "Bài 1" }, { baseUrl: BASE });
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/questions`);
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent.id).toBeUndefined();
    expect(sent.author).toBe("Sinh viên");
  });
});
