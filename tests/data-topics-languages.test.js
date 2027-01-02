import { describe, it, expect, vi, afterEach } from "vitest";
import {
  fetchTopics,
  createTopic,
  deleteTopic,
} from "../src/lib/data/topics.js";
import {
  fetchLanguages,
  createLanguage,
  deleteLanguage,
} from "../src/lib/data/languages.js";
import { ApiError } from "../src/lib/api.js";

function jsonResponse(data, { status = 200, statusText = "OK" } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    statusText,
    headers: { "Content-Type": "application/json" },
  });
}

describe("src/lib/data/topics.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches topics list from /topics", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { id: "top-loop", name: "Cấu trúc lặp", description: "Vòng lặp for, while" },
      ]),
    );

    const topics = await fetchTopics({ baseUrl: "http://localhost:3000" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toBe("http://localhost:3000/topics");
    expect(topics).toEqual([
      { id: "top-loop", name: "Cấu trúc lặp", description: "Vòng lặp for, while" },
    ]);
  });

  it("returns empty array without falling back when API returns []", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse([]));
    const topics = await fetchTopics({ baseUrl: "http://localhost:3000" });
    expect(topics).toEqual([]);
  });

  it("throws ApiError when /topics returns non-array payload", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchTopics({ baseUrl: "http://localhost:3000" })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("propagates API errors without falling back to local data", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchTopics({ baseUrl: "http://localhost:3000" })).rejects.toBeInstanceOf(
      ApiError,
    );
  });

  it("creates a topic via POST /topics without forcing client id", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      const payload = JSON.parse(init.body);
      return Promise.resolve(jsonResponse({ id: "srv-topic-1", ...payload }, { status: 201 }));
    });

    const created = await createTopic(
      { name: "  Đệ quy  ", description: "  Gọi lại chính nó  " },
      { baseUrl: "http://localhost:3000" },
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/topics");
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent).toEqual({ name: "Đệ quy", description: "Gọi lại chính nó" });
    expect(sent.id).toBeUndefined();
    expect(created.id).toBe("srv-topic-1");
  });

  it("rejects creating a topic with blank name", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(
      createTopic({ name: "   " }, { baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_TOPIC",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("deletes a topic via DELETE /topics/:id", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await deleteTopic("top-loop", { baseUrl: "http://localhost:3000" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/topics/top-loop");
    expect(init.method).toBe("DELETE");
  });

  it("rejects deleting a topic with blank id", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(deleteTopic("", { baseUrl: "http://localhost:3000" })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_TOPIC_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("src/lib/data/languages.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches languages list from /languages", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      jsonResponse([
        { id: "python", name: "Python", version: "3.12", fileExtension: "py" },
        { id: "cpp", name: "C++", version: "C++20", fileExtension: "cpp" },
      ]),
    );

    const languages = await fetchLanguages({ baseUrl: "http://localhost:3000" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(fetchSpy.mock.calls[0][0]).toBe("http://localhost:3000/languages");
    expect(languages).toHaveLength(2);
    expect(languages[0].id).toBe("python");
  });

  it("returns empty array without falling back when API returns []", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse([]));
    const languages = await fetchLanguages({ baseUrl: "http://localhost:3000" });
    expect(languages).toEqual([]);
  });

  it("throws ApiError when /languages returns non-array payload", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await expect(fetchLanguages({ baseUrl: "http://localhost:3000" })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("creates a language via POST /languages normalizing fileExtension", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation((_url, init) => {
      const payload = JSON.parse(init.body);
      return Promise.resolve(jsonResponse({ id: "srv-lang-1", ...payload }, { status: 201 }));
    });

    const created = await createLanguage(
      { name: "  Rust  ", version: " 1.80 ", fileExtension: " .RS " },
      { baseUrl: "http://localhost:3000" },
    );

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/languages");
    expect(init.method).toBe("POST");
    const sent = JSON.parse(init.body);
    expect(sent).toEqual({ name: "Rust", version: "1.80", fileExtension: "rs" });
    expect(sent.id).toBeUndefined();
    expect(created.id).toBe("srv-lang-1");
  });

  it("rejects creating a language when required fields are missing", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(
      createLanguage({ name: "", version: "1.0", fileExtension: "js" }, { baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({ name: "ApiError", code: "INVALID_LANGUAGE" });
    await expect(
      createLanguage({ name: "Java", version: "", fileExtension: "java" }, { baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({ name: "ApiError", code: "INVALID_LANGUAGE" });
    await expect(
      createLanguage({ name: "Java", version: "21", fileExtension: "." }, { baseUrl: "http://localhost:3000" }),
    ).rejects.toMatchObject({ name: "ApiError", code: "INVALID_LANGUAGE" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("deletes a language via DELETE /languages/:id", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({}));
    await deleteLanguage("rust", { baseUrl: "http://localhost:3000" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("http://localhost:3000/languages/rust");
    expect(init.method).toBe("DELETE");
  });

  it("rejects deleting a language with blank id", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(deleteLanguage("  ", { baseUrl: "http://localhost:3000" })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_LANGUAGE_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
