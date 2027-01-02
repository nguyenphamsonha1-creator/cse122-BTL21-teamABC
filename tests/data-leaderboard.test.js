import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchLeaderboard } from "../src/lib/data/leaderboard.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("src/lib/data/leaderboard.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchLeaderboard trả danh sách active", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { id: "lb-1", name: "Nguyễn Minh Khoa", xp: 1450 },
        { id: "lb-2", name: "Đã lưu trữ", xp: 100, archived: true },
      ]),
    );
    const list = await fetchLeaderboard({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/leaderboard`);
    expect(list.map((r) => r.id)).toEqual(["lb-1"]);
  });

  it("fetchLeaderboard ném INVALID_RESPONSE và không fallback khi lỗi 500", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ data: [] }));
    await expect(fetchLeaderboard({ baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, { status: 500 }),
    );
    await expect(fetchLeaderboard({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });
});
