import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { authenticateUser, roleFromEmailDomain } from "../src/lib/auth.js";

const USERS = [
  {
    id: "sv01",
    name: "Nguyễn Minh Khoa",
    email: "khoa.nm24@sv.edu.vn",
    role: "student",
    password: "CodeSkill@2026",
  },
  {
    id: "gv01",
    name: "TS. Trần Hoàng Nam",
    email: "nam.th@gv.edu.vn",
    role: "lecturer",
    password: "CodeSkill@2026",
  },
  {
    id: "ad01",
    name: "Quản trị Hệ thống",
    email: "admin@edu.vn",
    role: "admin",
    password: "CodeSkill@2026",
  },
];

describe("mock email/password authentication", () => {
  it("phân vai trò theo đúng domain email, không dùng substring", () => {
    expect(roleFromEmailDomain("khoa.nm24@sv.edu.vn")).toBe("student");
    expect(roleFromEmailDomain("nam.th@gv.edu.vn")).toBe("lecturer");
    expect(roleFromEmailDomain("admin@edu.vn")).toBe("admin");

    expect(roleFromEmailDomain("myadmin@gmail.com")).toBeNull();
    expect(roleFromEmailDomain("ngv01@sv.edu.vn")).toBe("student");
    expect(roleFromEmailDomain("fake@evil-gv.edu.vn")).toBeNull();
    expect(roleFromEmailDomain("user@gmail.com")).toBeNull();
    expect(roleFromEmailDomain("")).toBeNull();
  });

  it("chấp nhận đúng email và mật khẩu", () => {
    const res = authenticateUser(USERS, "khoa.nm24@sv.edu.vn", "CodeSkill@2026");
    expect(res.ok).toBe(true);
    expect(res.user.id).toBe("sv01");
    expect(res.user.role).toBe("student");
  });

  it("từ chối khi sai mật khẩu, thiếu mật khẩu hoặc tài khoản không tồn tại", () => {
    expect(authenticateUser(USERS, "khoa.nm24@sv.edu.vn", "").ok).toBe(false);
    expect(authenticateUser(USERS, "khoa.nm24@sv.edu.vn", "sai-mat-khau").ok).toBe(false);
    expect(authenticateUser(USERS, "unknown@sv.edu.vn", "CodeSkill@2026").ok).toBe(false);
    expect(authenticateUser(USERS, "myadmin@gmail.com", "CodeSkill@2026").ok).toBe(false);
  });

  it("login.js không còn leo quyền bằng includes('admin') hoặc includes('gv')", () => {
    const source = readFileSync(resolve("src/pages/login.js"), "utf8");
    expect(source).not.toContain('.includes("admin")');
    expect(source).not.toContain('.includes("gv")');
  });
});
