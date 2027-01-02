import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchUsers,
  findUserByEmail,
  findUserById,
  loginWithEmailPassword,
  createManagedUser,
  setUserDisabled,
} from "../src/lib/data/users.js";
import { ApiError } from "../src/lib/api.js";

const BASE = "http://localhost:3000";

function jsonResponse(data, { status = 200 } = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function clone(value) {
  return JSON.parse(JSON.stringify(value ?? null));
}

const USERS_FIXTURE = [
  {
    id: "sv01",
    name: "Nguyễn Minh Khoa",
    email: "khoa.nm24@sv.edu.vn",
    password: "CodeSkill@2026",
    role: "student",
    disabled: false,
  },
  {
    id: "sv02",
    name: "Lê Thị Lan",
    email: "lan.lt24@sv.edu.vn",
    password: "CodeSkill@2026",
    role: "student",
    disabled: true,
  },
  {
    id: "ad01",
    name: "Quản trị Hệ thống",
    email: "admin@edu.vn",
    password: "CodeSkill@2026",
    role: "admin",
    disabled: false,
  },
];

/**
 * Mock fetch theo kiểu json-server:
 * - GET /users -> toàn bộ danh sách
 * - GET /users?email=... -> lọc theo query param
 * - POST /users -> thêm mới, server tự sinh id nếu không gửi
 * - PATCH /users/:id -> cập nhật một phần
 */
function mockFetchUsers({ users = USERS_FIXTURE } = {}) {
  const store = users.map((u) => clone(u));
  return vi.spyOn(globalThis, "fetch").mockImplementation((url, init) => {
    const parsed = new URL(url);
    const method = init?.method || "GET";
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments[0] !== "users") {
      return Promise.resolve(jsonResponse({ error: "Not Found" }, { status: 404 }));
    }
    if (method === "POST") {
      const body = JSON.parse(init.body);
      const created = { id: body.id || "srv-generated-id", ...body };
      store.push(created);
      return Promise.resolve(jsonResponse(created, { status: 201 }));
    }
    if (method === "PATCH") {
      const id = segments[1];
      const body = JSON.parse(init.body);
      const target = store.find((u) => String(u.id) === id);
      if (!target) {
        return Promise.resolve(jsonResponse({ error: "Not Found" }, { status: 404 }));
      }
      Object.assign(target, body);
      return Promise.resolve(jsonResponse(clone(target)));
    }
    const email = parsed.searchParams.get("email");
    const list = email ? store.filter((u) => u.email === email) : store;
    return Promise.resolve(jsonResponse(clone(list)));
  });
}

describe("src/lib/data/users.js", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetchUsers trả về danh sách từ GET /users", async () => {
    const fetchSpy = mockFetchUsers();
    const users = await fetchUsers({ baseUrl: BASE });
    expect(fetchSpy.mock.calls[0][0]).toBe(`${BASE}/users`);
    expect(users).toHaveLength(3);
  });

  it("fetchUsers ném ApiError khi API trả payload không phải mảng", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(jsonResponse({ items: [] }));
    await expect(fetchUsers({ baseUrl: BASE })).rejects.toMatchObject({
      name: "ApiError",
      code: "INVALID_RESPONSE",
    });
  });

  it("fetchUsers lan truyền lỗi mạng, không fallback dữ liệu cũ", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(fetchUsers({ baseUrl: BASE })).rejects.toBeInstanceOf(ApiError);
  });

  it("findUserByEmail so sánh email không phân biệt hoa thường", async () => {
    mockFetchUsers();
    const user = await findUserByEmail("  KHOA.NM24@SV.EDU.VN ", { baseUrl: BASE });
    expect(user?.id).toBe("sv01");
    expect(await findUserByEmail("unknown@sv.edu.vn", { baseUrl: BASE })).toBeNull();
    expect(await findUserByEmail("", { baseUrl: BASE })).toBeNull();
  });

  it("findUserById tìm đúng user, id rỗng trả về null không gọi fetch", async () => {
    const fetchSpy = mockFetchUsers();
    expect((await findUserById("sv02", { baseUrl: BASE }))?.email).toBe("lan.lt24@sv.edu.vn");
    expect(await findUserById("  ", { baseUrl: BASE })).toBeNull();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("loginWithEmailPassword: đúng thông tin thì ok, sai mật khẩu hoặc tài khoản khóa thì bị chặn", async () => {
    mockFetchUsers();
    const ok = await loginWithEmailPassword("khoa.nm24@sv.edu.vn", "CodeSkill@2026", {
      baseUrl: BASE,
    });
    expect(ok.ok).toBe(true);
    expect(ok.user.role).toBe("student");

    const wrongPassword = await loginWithEmailPassword(
      "khoa.nm24@sv.edu.vn",
      "sai-mat-khau",
      { baseUrl: BASE },
    );
    expect(wrongPassword.ok).toBe(false);

    const disabled = await loginWithEmailPassword("lan.lt24@sv.edu.vn", "CodeSkill@2026", {
      baseUrl: BASE,
    });
    expect(disabled.ok).toBe(false);
    expect(disabled.error).toMatch(/khóa/i);

    const wrongDomain = await loginWithEmailPassword("user@gmail.com", "x", {
      baseUrl: BASE,
    });
    expect(wrongDomain.ok).toBe(false);
  });

  it("createManagedUser: gửi POST không kèm id, vai trò suy ra từ domain", async () => {
    const fetchSpy = mockFetchUsers();
    const created = await createManagedUser(
      { name: "Nov SV", email: "  NEW.SV@SV.EDU.VN  ", password: "Abc@1234" },
      { baseUrl: BASE },
    );
    const postCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "POST");
    expect(postCall[0]).toBe(`${BASE}/users`);
    const sent = JSON.parse(postCall[1].body);
    expect(sent).toEqual({
      name: "Nov SV",
      email: "new.sv@sv.edu.vn",
      password: "Abc@1234",
      role: "student",
      disabled: false,
    });
    expect(sent.id).toBeUndefined();
    expect(created.id).toBe("srv-generated-id");
  });

  it("createManagedUser chặn email trùng ngay ở client (json-server vẫn 201 khi trùng)", async () => {
    const fetchSpy = mockFetchUsers();
    await expect(
      createManagedUser({ name: "Dup", email: "khoa.nm24@sv.edu.vn", password: "x" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "DUPLICATE_EMAIL" });
    expect(fetchSpy.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(0);
  });

  it("createManagedUser chặn email ngoài domain trường và thiếu thông tin", async () => {
    const fetchSpy = mockFetchUsers();
    await expect(
      createManagedUser({ name: "X", email: "x@gmail.com", password: "x" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_USER_EMAIL" });
    await expect(
      createManagedUser({ name: "  ", email: "y@sv.edu.vn", password: "x" }, { baseUrl: BASE }),
    ).rejects.toMatchObject({ code: "INVALID_USER" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("setUserDisabled gửi PATCH /users/:id với đúng disabled", async () => {
    const fetchSpy = mockFetchUsers();
    const updated = await setUserDisabled("sv01", true, { baseUrl: BASE });
    const patchCall = fetchSpy.mock.calls.find(([, init]) => init?.method === "PATCH");
    expect(patchCall[0]).toBe(`${BASE}/users/sv01`);
    expect(JSON.parse(patchCall[1].body)).toEqual({ disabled: true });
    expect(updated.disabled).toBe(true);
  });

  it("setUserDisabled ném lỗi khi thiếu id", async () => {
    const fetchSpy = mockFetchUsers();
    await expect(setUserDisabled("  ", true, { baseUrl: BASE })).rejects.toMatchObject({
      code: "INVALID_USER_ID",
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
