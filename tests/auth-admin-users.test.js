import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { authenticateUser, createAccountByAdmin } from "../src/lib/auth.js";

const ROOT = resolve(import.meta.dirname, "..");

const USERS = [
  {
    id: "sv01",
    name: "Nguyễn Minh Khoa",
    email: "khoa.nm24@sv.edu.vn",
    role: "student",
    password: "CodeSkill@2026",
    disabled: false,
  },
  {
    id: "sv02",
    name: "Lê Thị Lan",
    email: "lan.lt24@sv.edu.vn",
    role: "student",
    password: "CodeSkill@2026",
    disabled: true,
  },
  {
    id: "gv01",
    name: "TS. Trần Hoàng Nam",
    email: "nam.th@gv.edu.vn",
    role: "lecturer",
    password: "CodeSkill@2026",
    disabled: false,
  },
  {
    id: "ad01",
    name: "Quản trị Hệ thống",
    email: "admin@edu.vn",
    role: "admin",
    password: "CodeSkill@2026",
    disabled: false,
  },
];

describe("admin account creation & disabled login block (P2.3)", () => {
  it("đã gỡ trang register.html và src/pages/register.js", () => {
    expect(existsSync(resolve(ROOT, "register.html"))).toBe(false);
    expect(existsSync(resolve(ROOT, "src/pages/register.js"))).toBe(false);
  });

  it("từ chối đăng nhập khi tài khoản bị vô hiệu hóa (disabled: true)", () => {
    const res = authenticateUser(USERS, "lan.lt24@sv.edu.vn", "CodeSkill@2026");
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/khóa/i);
  });

  it("cho phép admin tạo tài khoản hợp lệ bằng email trường khớp vai trò", () => {
    const res = createAccountByAdmin(USERS, {
      name: "Phạm Văn An",
      email: "  AN.PV25@SV.EDU.VN ",
      password: "Password@123",
      role: "student",
    });
    expect(res.ok).toBe(true);
    expect(res.user.name).toBe("Phạm Văn An");
    expect(res.user.email).toBe("an.pv25@sv.edu.vn");
    expect(res.user.role).toBe("student");
    expect(res.user.password).toBe("Password@123");
    expect(res.user.disabled).toBe(false);

    const loginRes = authenticateUser(
      [...USERS, res.user],
      "an.pv25@sv.edu.vn",
      "Password@123",
    );
    expect(loginRes.ok).toBe(true);
  });

  it("từ chối tạo tài khoản với email ngoài domain trường hoặc sai vai trò", () => {
    expect(
      createAccountByAdmin(USERS, {
        name: "Người ngoài",
        email: "user@gmail.com",
        password: "Password@123",
        role: "student",
      }).ok,
    ).toBe(false);

    expect(
      createAccountByAdmin(USERS, {
        name: "Giả giảng viên",
        email: "fake@sv.edu.vn",
        password: "Password@123",
        role: "lecturer",
      }).ok,
    ).toBe(false);

    expect(
      createAccountByAdmin(USERS, {
        name: "Trùng email",
        email: "khoa.nm24@sv.edu.vn",
        password: "Password@123",
        role: "student",
      }).ok,
    ).toBe(false);

    expect(
      createAccountByAdmin(USERS, {
        name: "Thiếu mật khẩu",
        email: "new.sv@sv.edu.vn",
        password: "   ",
        role: "student",
      }).ok,
    ).toBe(false);

    expect(
      createAccountByAdmin(USERS, {
        name: "   ",
        email: "new.sv@sv.edu.vn",
        password: "Password@123",
        role: "student",
      }).ok,
    ).toBe(false);
  });
});
