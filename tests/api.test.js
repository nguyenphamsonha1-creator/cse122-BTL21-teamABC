import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import {
  ApiError,
  DEFAULT_API_BASE_URL,
  getApiBaseUrl,
  apiRequest,
  apiGet,
  apiPost,
  apiPatch,
  apiDelete,
} from "../src/lib/api.js";

const ROOT = resolve(import.meta.dirname, "..");

function collectJsFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      results.push(...collectJsFiles(fullPath));
    } else if (entry.endsWith(".js") || entry.endsWith(".mjs")) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("getApiBaseUrl", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("trả về /api khi không cấu hình VITE_API_URL", () => {
    vi.stubEnv("VITE_API_URL", "");
    expect(getApiBaseUrl()).toBe(DEFAULT_API_BASE_URL);
    expect(getApiBaseUrl()).toBe("/api");
  });

  it("trả về giá trị VITE_API_URL và bỏ dấu / cuối", () => {
    vi.stubEnv("VITE_API_URL", "http://localhost:3000///");
    expect(getApiBaseUrl()).toBe("http://localhost:3000");
  });

  it("ưu tiên biến env truyền vào để dễ kiểm thử", () => {
    expect(getApiBaseUrl("https://example.test/v1/")).toBe("https://example.test/v1");
    expect(getApiBaseUrl("   ")).toBe("/api");
  });
});

describe("apiRequest và các helper HTTP", () => {
  beforeEach(() => {
    vi.stubEnv("VITE_API_URL", "http://localhost:3000");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("apiGet ghép URL đúng và parse JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify([{ id: "l1" }]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiGet("lessons");
    expect(data).toEqual([{ id: "l1" }]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3000/lessons");
    expect(options.method).toBe("GET");
  });

  it("apiPost gửi JSON body và Content-Type", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "l2", title: "Biến" }), {
        status: 201,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiPost("/lessons", { title: "Biến" });
    expect(data).toEqual({ id: "l2", title: "Biến" });
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe("http://localhost:3000/lessons");
    expect(options.method).toBe("POST");
    expect(options.body).toBe(JSON.stringify({ title: "Biến" }));
    expect(new Headers(options.headers).get("content-type")).toBe("application/json");
  });

  it("apiPatch gửi phương thức PATCH với body JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: "l2", title: "Hàm" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiPatch("/lessons/l2", { title: "Hàm" });
    expect(data).toEqual({ id: "l2", title: "Hàm" });
    expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
  });

  it("apiDelete hỗ trợ response 204 không có nội dung", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const data = await apiDelete("/lessons/l2");
    expect(data).toBeNull();
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("hỗ trợ response 200 body rỗng trả về null", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    expect(await apiGet("/empty")).toBeNull();
  });

  it("ném ApiError khi HTTP status lỗi (kèm status và dữ liệu lỗi)", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ message: "Không tìm thấy" }), {
        status: 404,
        statusText: "Not Found",
        headers: { "Content-Type": "application/json" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiGet("/lessons/missing")).rejects.toMatchObject({
      name: "ApiError",
      code: "HTTP_ERROR",
      status: 404,
      data: { message: "Không tìm thấy" },
    });
  });

  it("ném ApiError khi gặp lỗi mạng", async () => {
    const networkErr = new TypeError("Failed to fetch");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(networkErr));

    let caught;
    try {
      await apiGet("/lessons");
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(ApiError);
    expect(caught.code).toBe("NETWORK_ERROR");
    expect(caught.status).toBeNull();
    expect(caught.cause).toBe(networkErr);
  });

  it("ném ApiError khi request bị timeout", async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            const abortErr = new Error("Aborted");
            abortErr.name = "AbortError";
            reject(abortErr);
          });
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const promise = apiRequest("/slow", { timeoutMs: 50 });
    vi.advanceTimersByTime(60);

    await expect(promise).rejects.toMatchObject({
      name: "ApiError",
      code: "TIMEOUT",
      status: null,
    });
  });

  it("ném ApiError khi response không phải JSON hợp lệ", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("<html>Bad Gateway</html>", {
        status: 200,
        headers: { "Content-Type": "text/html" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiGet("/lessons")).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_JSON",
      status: 200,
    });
  });

  it("áp dụng timeout cả lúc đang đọc body và chỉ clearTimeout sau khi đọc xong", async () => {
    vi.useFakeTimers();
    const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

    const fetchMock = vi.fn().mockImplementation((_url, { signal }) =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "OK",
        text: () =>
          new Promise((_resolve, reject) => {
            signal.addEventListener("abort", () => {
              const abortErr = new Error("Aborted during body");
              abortErr.name = "AbortError";
              reject(abortErr);
            });
          }),
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const promise = apiRequest("/slow-body", { timeoutMs: 50 });
    await Promise.resolve();
    await Promise.resolve();
    expect(clearTimeoutSpy).not.toHaveBeenCalled();

    vi.advanceTimersByTime(60);

    await expect(promise).rejects.toMatchObject({
      name: "ApiError",
      code: "TIMEOUT",
      status: null,
    });
    expect(clearTimeoutSpy).toHaveBeenCalledTimes(1);
    clearTimeoutSpy.mockRestore();
  });

  it("ném ApiError code NETWORK_ERROR khi lỗi đọc body", async () => {
    const readErr = new TypeError("stream terminated");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: "OK",
      text: () => Promise.reject(readErr),
    });
    vi.stubGlobal("fetch", fetchMock);

    let caught;
    try {
      await apiGet("/broken-body");
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(ApiError);
    expect(caught.code).toBe("NETWORK_ERROR");
    expect(caught.status).toBeNull();
    expect(caught.cause).toBe(readErr);
  });

  it("ném ApiError code ABORTED khi người gọi tự hủy qua signal", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn(
      (_url, { signal }) =>
        new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            const abortErr = new Error("User aborted");
            abortErr.name = "AbortError";
            reject(abortErr);
          });
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const promise = apiRequest("/cancel-me", { signal: controller.signal });
    controller.abort();

    await expect(promise).rejects.toMatchObject({
      name: "ApiError",
      code: "ABORTED",
      status: null,
    });
  });

  it("ném ApiError code ABORTED khi người gọi tự hủy trong lúc đọc body", async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockImplementation((_url, { signal }) =>
      Promise.resolve({
        ok: true,
        status: 200,
        statusText: "OK",
        text: () =>
          new Promise((_resolve, reject) => {
            signal.addEventListener("abort", () => {
              const abortErr = new Error("User aborted body");
              abortErr.name = "AbortError";
              reject(abortErr);
            });
          }),
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const promise = apiRequest("/cancel-body", { signal: controller.signal });
    await Promise.resolve();
    await Promise.resolve();
    controller.abort();

    await expect(promise).rejects.toMatchObject({
      name: "ApiError",
      code: "ABORTED",
      status: null,
    });
  });
});

describe("quy ước tập trung gọi API", () => {
  it("chỉ src/lib/api.js gọi fetch() cho dữ liệu (trừ worker tải WASI nội bộ)", () => {
    const srcFiles = collectJsFiles(join(ROOT, "src"));
    const allowed = new Set([
      "src/lib/api.js",
      "src/lib/code-sandbox.worker.js",
    ]);

    const offenders = [];
    for (const file of srcFiles) {
      const rel = relative(ROOT, file).replace(/\\/g, "/");
      if (allowed.has(rel)) continue;
      const content = readFileSync(file, "utf8");
      if (/\bfetch\s*\(/.test(content)) {
        offenders.push(rel);
      }
    }

    expect(offenders).toEqual([]);
  });
});
