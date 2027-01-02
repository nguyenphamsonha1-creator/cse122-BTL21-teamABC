import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchSchedules } from "../src/lib/data/schedules.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const SCHEDULES_FIXTURE = [
  { id: "sch-1", title: "Lab 03", date: "Thứ 4", room: "B204" },
  { id: "sch-2", title: "Lab 04", date: "Thứ 6", room: "B204" },
];

describe("src/lib/data/schedules.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchSchedules trả về danh sách lịch học từ GET /schedules", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse(SCHEDULES_FIXTURE));
    const list = await fetchSchedules({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/schedules`);
    expect(list.map((s) => s.id)).toEqual(["sch-1", "sch-2"]);
  });

  it("fetchSchedules bỏ qua bản ghi đã lưu trữ", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([{ ...SCHEDULES_FIXTURE[0] }, { ...SCHEDULES_FIXTURE[1], archived: true }]),
    );
    const list = await fetchSchedules({ baseUrl: BASE });
    expect(list.map((s) => s.id)).toEqual(["sch-1"]);
  });

  it("fetchSchedules ném ApiError INVALID_RESPONSE khi payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchSchedules({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("API lỗi (500) không được fallback về dữ liệu cứng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchSchedules({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });
});