import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchFeedbacks, createFeedback } from "../src/lib/data/feedbacks.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const FIXTURE = [
  {
    id: "fb-1",
    author: "Nguyễn Minh Khoa",
    topic: "Xử lý chuỗi",
    detail: "Thêm bài tập",
    status: "Đã lên kế hoạch",
    createdAt: "2026-12-20T08:00:00.000Z",
  },
  {
    id: "fb-2",
    author: "Khách tham quan",
    topic: "Đệ quy",
    detail: "Thêm sơ đồ",
    status: "Đang chờ",
    createdAt: "2026-12-22T09:30:00.000Z",
  },
];

describe("src/lib/data/feedbacks.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchFeedbacks trả danh sách mới nhất trước và bỏ bản ghi lưu trữ", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        jsonResponse([...FIXTURE, { ...FIXTURE[0], id: "fb-3", archived: true }]),
      );
    const list = await fetchFeedbacks({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/feedbacks`);
    expect(list.map((f) => f.id)).toEqual(["fb-2", "fb-1"]);
  });

  it("fetchFeedbacks ném INVALID_RESPONSE khi payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ data: [] }));
    await expect(fetchFeedbacks({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("fetchFeedbacks không fallback khi API lỗi 500", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchFeedbacks({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });

  it("createFeedback gửi POST không kèm id và kiểm tra topic rỗng", async () => {
    await expect(
      createFeedback({ topic: "   " }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_FEEDBACK" });

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        jsonResponse({ id: "gen-1", topic: "Con trỏ" }, { status: 201 }),
      );
    const created = await createFeedback(
      { topic: "Con trỏ", detail: "C++ nâng cao" },
      { baseUrl: BASE },
    );
    expect(created.id).toBe("gen-1");
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/feedbacks`);
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent.id).toBeUndefined();
    expect(sent.author).toBe("Khách tham quan");
    expect(sent.status).toBe("Đang chờ");
  });
});
