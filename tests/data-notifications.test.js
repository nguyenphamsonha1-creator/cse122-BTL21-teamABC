import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchNotifications } from "../src/lib/data/notifications.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const NOTIFICATIONS_FIXTURE = [
  {
    id: "nt-1",
    title: "Mở bài tập tuần 6",
    body: "...",
    audience: "all",
    author: "TS. Trần Hoàng Nam",
    createdAt: "2026-12-28T08:00:00.000Z",
  },
  {
    id: "nt-2",
    title: "Lớp KTPM-K19A nộp muộn",
    body: "...",
    audience: "KTPM-K19A",
    author: "PGS. Lê Thị Mai",
    createdAt: "2026-12-29T08:00:00.000Z",
  },
  {
    id: "nt-3",
    title: "Riêng lớp KHMT-K19A",
    body: "...",
    audience: "KHMT-K19A",
    author: "PGS. Lê Thị Mai",
    createdAt: "2026-12-30T08:00:00.000Z",
  },
];

describe("src/lib/data/notifications.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchNotifications trả toàn bộ thông báo khi không lọc", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse(NOTIFICATIONS_FIXTURE));
    const list = await fetchNotifications({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/notifications`);
    expect(list.map((n) => n.id)).toEqual(["nt-1", "nt-2", "nt-3"]);
  });

  it("fetchNotifications({audience}) giữ thông báo 'all' và đúng lớp", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse(NOTIFICATIONS_FIXTURE),
    );
    const list = await fetchNotifications({
      audience: "KTPM-K19A",
      baseUrl: BASE,
    });
    expect(list.map((n) => n.id)).toEqual(["nt-1", "nt-2"]);
  });

  it("fetchNotifications bỏ qua bản ghi đã lưu trữ", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { ...NOTIFICATIONS_FIXTURE[0] },
        { ...NOTIFICATIONS_FIXTURE[1], archived: true },
      ]),
    );
    const list = await fetchNotifications({ baseUrl: BASE });
    expect(list.map((n) => n.id)).toEqual(["nt-1"]);
  });

  it("fetchNotifications ném ApiError INVALID_RESPONSE khi payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ data: [] }));
    await expect(fetchNotifications({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("API lỗi (500) không được fallback về dữ liệu cứng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchNotifications({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });
});