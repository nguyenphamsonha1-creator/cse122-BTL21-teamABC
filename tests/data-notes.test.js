import { describe, it, expect, vi, afterEach } from "vitest";
import {
  fetchNotesByUser,
  saveUserNote,
  deleteNote,
} from "../src/lib/data/notes.js";
import { ApiError } from "../src/lib/api.js";

function jsonResponse(data, { status = 200, statusText = "OK" } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    statusText,
    headers: { "Content-Type": "application/json" },
  });
}

describe("src/lib/data/notes.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("fetches notes filtered strictly by userId", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        {
          id: "note-1",
          userId: "sv01",
          title: "Ghi chú cá nhân",
          content: "Nội dung của sv01",
          updatedAt: "2026-12-28T08:00:00.000Z",
        },
      ]),
    );

    const result = await fetchNotesByUser("sv01", { baseUrl: "http://localhost:3000" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toBe("http://localhost:3000/notes?userId=sv01");
    expect(result).toHaveLength(1);
    expect(result[0].userId).toBe("sv01");
  });

  it("returns empty array for a user with no notes without falling back", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse([]));

    const result = await fetchNotesByUser("sv02", { baseUrl: "http://localhost:3000" });
    expect(fetchSpy.mock.calls[0][0]).toBe("http://localhost:3000/notes?userId=sv02");
    expect(result).toEqual([]);
  });

  it("filters out mismatched userId records even if server returns extra rows", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { id: "note-1", userId: "sv01", content: "Riêng tư sv01" },
        { id: "note-2", userId: "sv02", content: "Riêng tư sv02" },
      ]),
    );

    const result = await fetchNotesByUser("sv02", { baseUrl: "http://localhost:3000" });
    expect(result).toEqual([{ id: "note-2", userId: "sv02", content: "Riêng tư sv02" }]);
  });

  it("throws ApiError when userId is missing", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(fetchNotesByUser("", { baseUrl: "http://localhost:3000" })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_USER",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("creates a new note via POST when existingId is not provided", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      const payload = JSON.parse(init.body);
      return Promise.resolve(jsonResponse({ id: "note-new", ...payload }, { status: 201 }));
    });

    const saved = await saveUserNote("sv02", "Ghi chú riêng sv02", {
      baseUrl: "http://localhost:3000",
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/notes");
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent.userId).toBe("sv02");
    expect(sent.content).toBe("Ghi chú riêng sv02");
    expect(typeof sent.updatedAt).toBe("string");
    expect(saved.id).toBe("note-new");
  });

  it("updates an existing note via PATCH when existingId is provided", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      const payload = JSON.parse(init.body);
      return Promise.resolve(jsonResponse({ id: "note-1", userId: "sv01", ...payload }));
    });

    const saved = await saveUserNote("sv01", "Đã cập nhật", {
      existingId: "note-1",
      baseUrl: "http://localhost:3000",
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/notes/note-1");
    expect(init.method).toBe("PATCH");
    const sent = JSON.parse(init.body);
    expect(sent.content).toBe("Đã cập nhật");
    expect(typeof sent.updatedAt).toBe("string");
    expect(saved.content).toBe("Đã cập nhật");
  });

  it("deletes a note by id via DELETE", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await deleteNote("note-1", { baseUrl: "http://localhost:3000" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toBe("http://localhost:3000/notes/note-1");
    expect(fetchSpy.mock.calls[0][1].method).toBe("DELETE");
  });

  it("throws ApiError on network failure or invalid response without falling back", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(
      fetchNotesByUser("sv01", { baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({
      name: "ApiError",
      code: "NETWORK_ERROR",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(jsonResponse({ notes: [] }));
    await expect(
      fetchNotesByUser("sv01", { baseUrl: "http://localhost:3000" }),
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
    const promise = fetchNotesByUser("sv01", {
      baseUrl: "http://localhost:3000",
      timeoutMs: 5000,
    }).then((data) => {
      settled = true;
      return data;
    });

    await vi.advanceTimersByTimeAsync(1000);
    expect(settled).toBe(false);

    resolveFetch(jsonResponse([{ id: "note-1", userId: "sv01", content: "Chậm" }]));
    const data = await promise;
    expect(settled).toBe(true);
    expect(data[0].content).toBe("Chậm");
  });
});
