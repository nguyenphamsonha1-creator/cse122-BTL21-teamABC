import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchSiteConfig, updateSiteConfig } from "../src/lib/data/site-config.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const SITE_CONFIG_FIXTURE = [
  {
    id: "site-main",
    heroTitle: "Tiêu đề chính",
    heroSubtitle: "Phụ đề",
    announcement: "📢 Thông báo",
    primaryColor: "#2563eb",
  },
];

describe("src/lib/data/site-config.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchSiteConfig trả về bản ghi đầu tiên của /siteConfig", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse(SITE_CONFIG_FIXTURE));
    const config = await fetchSiteConfig({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/siteConfig`);
    expect(config.id).toBe("site-main");
    expect(config.heroTitle).toBe("Tiêu đề chính");
  });

  it("fetchSiteConfig ném lỗi khi API trả mảng rỗng hoặc không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse([]));
    await expect(fetchSiteConfig({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });

    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ heroTitle: "x" }));
    await expect(fetchSiteConfig({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("updateSiteConfig gửi PATCH chỉ với các field cho phép", async () => {
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(jsonResponse({ ...SITE_CONFIG_FIXTURE[0], heroTitle: "Mới" }));
    await updateSiteConfig(
      "site-main",
      { heroTitle: "Mới", hacked: true },
      { baseUrl: BASE },
    );
    const patchCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patchCall[0]).toBe(`${BASE}/siteConfig/site-main`);
    expect(JSON.parse(patchCall[1].body)).toEqual({ heroTitle: "Mới" });
  });

  it("updateSiteConfig chặn payload rỗng và id thiếu", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(
      updateSiteConfig("site-main", { fieldLạ: 1 }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "NO_CHANGES" });
    await expect(
      updateSiteConfig("", { heroTitle: "x" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_SITE_CONFIG_ID" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});