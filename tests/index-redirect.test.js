import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ACTIVE_ROLE_KEY } from "../src/lib/auth.js";
import { SESSION_STORAGE_KEY } from "../src/lib/session.js";

const ROOT = resolve(import.meta.dirname, "..");

function createStorageMock() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe("index.html entry redirect (#279)", () => {
  let replaceSpy;

  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("localStorage", createStorageMock());
    replaceSpy = vi.fn();
    vi.stubGlobal("window", {
      location: {
        href: "http://localhost/index.html",
        replace: replaceSpy,
      },
    });
  });

  it("index.html không còn giao diện đăng nhập hay nội dung trong body", () => {
    const html = readFileSync(resolve(ROOT, "index.html"), "utf8");
    expect(html).not.toMatch(/id=["']login-form["']/i);
    expect(html).not.toMatch(/id=["']app-root["']/i);
    expect(html).not.toMatch(/id=["']toast["']/i);
    const bodyMatch = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
    expect(bodyMatch?.[1]?.trim()).toBe("");
  });

  it("chưa đăng nhập chuyển hướng sang login.html", async () => {
    const { resolveEntryRedirect } = await import("../src/pages/index.js");
    expect(resolveEntryRedirect(null)).toBe("login.html");
    expect(replaceSpy).toHaveBeenCalledWith("login.html");
  });

  it("role không hợp lệ hoặc session lệch vai trò chuyển hướng sang login.html", async () => {
    localStorage.setItem(ACTIVE_ROLE_KEY, "admin");
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ currentUser: { id: "sv01", role: "student" } }),
    );
    const { resolveEntryRedirect } = await import("../src/pages/index.js");
    expect(resolveEntryRedirect("unknown")).toBe("login.html");
    expect(replaceSpy).toHaveBeenCalledWith("login.html");
  });

  it("điều hướng đúng dashboard theo từng role hợp lệ", async () => {
    const cases = [
      ["student", "student-today.html"],
      ["lecturer", "teacher-dashboard.html"],
      ["admin", "admin-dashboard.html"],
      ["guest", "visitor-problem-overview.html"],
    ];

    for (const [role, expected] of cases) {
      vi.resetModules();
      localStorage.clear();
      replaceSpy.mockClear();
      localStorage.setItem(ACTIVE_ROLE_KEY, role);
      if (role !== "guest") {
        localStorage.setItem(
          SESSION_STORAGE_KEY,
          JSON.stringify({ currentUser: { id: `u-${role}`, role } }),
        );
      }

      const { resolveEntryRedirect } = await import("../src/pages/index.js");
      expect(resolveEntryRedirect(role)).toBe(expected);
      expect(replaceSpy).toHaveBeenCalledWith(expected);
    }
  });
});
