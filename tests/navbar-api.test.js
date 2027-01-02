import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

function storageMock() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

function fakeNavbar() {
  return {
    isConnected: true,
    className: "",
    innerHTML: "",
    dataset: {},
    classList: { toggle: () => {}, contains: () => false },
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
  };
}

async function flushAsyncTurns(turns = 10) {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve();
  }
  await new Promise((resolve) => setTimeout(resolve, 20));
}

describe("renderNavbar API fetch behavior (no infinite loop)", () => {
  let navbar;
  let mobileListeners;

  beforeEach(() => {
    vi.resetModules();
    globalThis.localStorage = storageMock();
    navbar = fakeNavbar();
    mobileListeners = [];
    vi.stubGlobal("window", {
      location: { replace: () => {} },
      matchMedia: () => ({
        matches: false,
        addEventListener: (_type, fn) => mobileListeners.push(fn),
        removeEventListener: (_type, fn) => {
          const idx = mobileListeners.indexOf(fn);
          if (idx >= 0) mobileListeners.splice(idx, 1);
        },
      }),
    });
    vi.stubGlobal("document", {
      getElementById: (id) => (id === "navbar" ? navbar : null),
      addEventListener: () => {},
      querySelectorAll: () => [],
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("chỉ gọi GET /users và GET /notifications đúng 1 lần khi API thành công và cập nhật tên + badge", async () => {
    const calls = { users: 0, notifications: 0 };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        const u = String(url);
        if (u.includes("/users")) {
          calls.users += 1;
          if (calls.users > 5) navbar.isConnected = false;
          return new Response(
            JSON.stringify([
              {
                id: "sv01",
                name: "Nguyễn Minh Khoa",
                role: "student",
                majorClass: "CNTT-01",
                streak: 5,
              },
            ]),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        if (u.includes("/notifications")) {
          calls.notifications += 1;
          if (calls.notifications > 5) navbar.isConnected = false;
          return new Response(
            JSON.stringify([
              { id: "n1", title: "TB 1", audience: "all", createdAt: "2027-01-01" },
              { id: "n2", title: "TB 2", audience: "CNTT-01", createdAt: "2027-01-02" },
              { id: "n3", title: "TB 3", audience: "CNTT-99", createdAt: "2027-01-02" },
            ]),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response("[]", { status: 200 });
      }),
    );

    localStorage.setItem(
      "codeskill_session_v1",
      JSON.stringify({ currentUser: { id: "sv01", role: "student" } }),
    );

    const { renderNavbar } = await import("../src/components/navbar.js");
    renderNavbar("student", "student-today.html");
    await flushAsyncTurns();

    expect(calls.users).toBe(1);
    expect(calls.notifications).toBe(1);
    expect(navbar.innerHTML).toContain("Nguyễn Minh Khoa");
    expect(navbar.innerHTML).toContain('<span class="cs-badge">2</span>');
  });

  it("gọi lại lucide createIcons sau khi re-render navbar từ API để không mất icon", async () => {
    const createIconsMock = vi.fn();
    vi.doMock("lucide", () => ({
      createIcons: createIconsMock,
      icons: {},
    }));
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        if (String(url).includes("/users")) {
          return new Response(
            JSON.stringify([{ id: "gv01", name: "Thầy An", role: "lecturer" }]),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response("[]", { status: 200 });
      }),
    );

    const { renderNavbar } = await import("../src/components/navbar.js");
    renderNavbar("lecturer", "teacher-dashboard.html");
    await flushAsyncTurns();

    expect(navbar.innerHTML).toContain("Thầy An");
    expect(createIconsMock).toHaveBeenCalledTimes(1);
    vi.doUnmock("lucide");
  });

  it("chỉ gọi API đúng 1 lần khi API lỗi và giữ nhãn fallback mà không lặp", async () => {
    const calls = { users: 0, notifications: 0 };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        const u = String(url);
        if (u.includes("/users")) {
          calls.users += 1;
          if (calls.users > 5) navbar.isConnected = false;
        }
        if (u.includes("/notifications")) {
          calls.notifications += 1;
          if (calls.notifications > 5) navbar.isConnected = false;
        }
        return new Response("Server error", { status: 500 });
      }),
    );

    const { renderNavbar } = await import("../src/components/navbar.js");
    renderNavbar("student", "student-today.html");
    await flushAsyncTurns();

    expect(calls.users).toBe(1);
    expect(calls.notifications).toBe(1);
    expect(navbar.innerHTML).toContain('<span class="cs-user-name">Sinh viên</span>');
    expect(navbar.innerHTML).not.toContain("cs-badge");
  });

  it("không gắn trùng listener mobileQuery khi renderNavbar cập nhật từ API", async () => {
    let calls = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url) => {
        if (String(url).includes("/users")) {
          calls += 1;
          if (calls > 5) navbar.isConnected = false;
          return new Response(
            JSON.stringify([{ id: "gv01", name: "Thầy An", role: "lecturer" }]),
            { status: 200, headers: { "Content-Type": "application/json" } },
          );
        }
        return new Response("[]", { status: 200 });
      }),
    );

    const { renderNavbar } = await import("../src/components/navbar.js");
    renderNavbar("lecturer", "teacher-dashboard.html");
    await flushAsyncTurns();

    expect(navbar.innerHTML).toContain("Thầy An");
    expect(mobileListeners.length).toBeLessThanOrEqual(1);
  });
});
