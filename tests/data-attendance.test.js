import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchAttendanceSessions,
  fetchAttendanceRecords,
  createAttendanceRecord,
} from "../src/lib/data/attendance.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("src/lib/data/attendance.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchAttendanceSessions lọc bản ghi lưu trữ và báo lỗi khi 500", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { id: "att-1", title: "Lab 01" },
        { id: "att-2", title: "Lab 02", archived: true },
      ]),
    );
    const list = await fetchAttendanceSessions({ baseUrl: BASE });
    expect(list.map((s) => s.id)).toEqual(["att-1"]);

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ error: "fail" }, { status: 500 }),
    );
    await expect(fetchAttendanceSessions({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
    });
  });

  it("fetchAttendanceRecords hỗ trợ lọc studentId và ném INVALID_RESPONSE", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { id: "atr-1", sessionId: "att-1", studentId: "sv01" },
        { id: "atr-2", sessionId: "att-1", studentId: "sv02" },
      ]),
    );
    const filtered = await fetchAttendanceRecords({
      studentId: "sv01",
      baseUrl: BASE,
    });
    expect(fetchSpy.mock.calls[0][0]).toBe(
      `${BASE}/attendanceRecords?studentId=sv01`,
    );
    expect(filtered.map((r) => r.id)).toEqual(["atr-1"]);

    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await expect(fetchAttendanceRecords({ baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("createAttendanceRecord gửi POST không kèm id và chặn thiếu dữ liệu", async () => {
    await expect(
      createAttendanceRecord({ sessionId: "", studentId: "sv01" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_ATTENDANCE" });

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse({ id: "atr-new", sessionId: "att-1", studentId: "sv01" }, { status: 201 }),
    );
    await createAttendanceRecord(
      { sessionId: "att-1", studentId: "sv01" },
      { baseUrl: BASE },
    );
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe(`${BASE}/attendanceRecords`);
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent.id).toBeUndefined();
    expect(sent.method).toBe("code");
  });
});
