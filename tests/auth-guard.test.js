import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ACTIVE_ROLE_KEY,
  getCurrentRole,
  isRealLogin,
  requireRole,
} from "../src/lib/auth.js";
import { SESSION_STORAGE_KEY } from "../src/lib/session.js";

function createStorageMock() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe("role guard (P2.2)", () => {
  let replaceSpy;

  beforeEach(() => {
    vi.stubGlobal("localStorage", createStorageMock());
    replaceSpy = vi.fn();
    vi.stubGlobal("window", {
      location: {
        href: "http://localhost/admin-dashboard.html",
        replace: replaceSpy,
      },
    });
  });

  it("getCurrentRole trả về null khi chưa đăng nhập", () => {
    expect(getCurrentRole()).toBeNull();
  });

  it("getCurrentRole từ chối khi vai trò localStorage lệch với session.currentUser.role", () => {
    localStorage.setItem(ACTIVE_ROLE_KEY, "admin");
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ currentUser: { id: "sv01", role: "student" } }),
    );
    expect(getCurrentRole()).toBeNull();
  });

  it("requireRole cho qua khi vai trò hợp lệ", () => {
    localStorage.setItem(ACTIVE_ROLE_KEY, "lecturer");
    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ currentUser: { id: "gv01", role: "lecturer" } }),
    );
    expect(requireRole(["lecturer"])).toBe("lecturer");
    expect(replaceSpy).not.toHaveBeenCalled();
  });

  it("requireRole chuyển hướng về 403.html khi chưa đăng nhập hoặc sai vai trò", () => {
    expect(requireRole(["admin"])).toBeNull();
    expect(replaceSpy).toHaveBeenCalledWith("403.html");

    replaceSpy.mockClear();
    localStorage.setItem(ACTIVE_ROLE_KEY, "student");
    expect(requireRole(["admin"])).toBeNull();
    expect(replaceSpy).toHaveBeenCalledWith("403.html");
  });

  it("isRealLogin chỉ trả true khi có session.currentUser.id và role", () => {
    expect(isRealLogin()).toBe(false);

    localStorage.setItem(ACTIVE_ROLE_KEY, "student");
    expect(isRealLogin()).toBe(false);

    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ currentUser: null }),
    );
    expect(isRealLogin()).toBe(false);

    localStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ currentUser: { id: "sv01", role: "student" } }),
    );
    expect(isRealLogin()).toBe(true);
  });

  it("navbar ẩn dropdown role-switcher khi đăng nhập thật hoặc xem khách và giữ badge tĩnh", () => {
    const source = readFileSync(resolve("src/components/navbar.js"), "utf8");
    expect(source).toContain('isRealLogin() || role === "guest"');
    expect(source).toContain('id="role-badge"');
  });

  it("initLecturerNavigation không còn tự gán ACTIVE_ROLE_KEY = 'lecturer'", () => {
    const source = readFileSync(resolve("src/components/navbar.js"), "utf8");
    expect(source).not.toContain('localStorage.setItem(ACTIVE_ROLE_KEY, "lecturer")');
    expect(source).toContain('requireRole(["lecturer"])');
  });

  it("mọi trang cần quyền đều gọi requireRole hoặc initLecturerNavigation", () => {
    const checks = [
      ["admin-dashboard.js", 'requireRole(["admin"])'],
      ["admin-problem-config.js", 'requireRole(["admin"])'],
      ["admin-user-management.js", 'requireRole(["admin"])'],
      ["teacher-dashboard.js", "initLecturerNavigation("],
      ["teacher-problem-manage.js", "initLecturerNavigation("],
      ["teacher-test-case-build.js", "initLecturerNavigation("],
      ["teacher-grading.js", "initLecturerNavigation("],
      ["teacher-analysis.js", "initLecturerNavigation("],
      ["student-attendance.js", 'requireRole(["student"])'],
      ["student-code-editor.js", 'requireRole(["student"])'],
      ["student-code-explain.js", 'requireRole(["student", "guest"])'],
      ["student-courses.js", 'requireRole(["student"])'],
      ["student-dashboard.js", 'requireRole(["student"])'],
      ["student-game.js", 'requireRole(["student"])'],
      ["student-learning-path.js", 'requireRole(["student"])'],
      ["student-lesson.js", 'requireRole(["student"])'],
      ["student-notifications.js", 'requireRole(["student"])'],
      ["student-problem-list.js", 'requireRole(["student"])'],
      ["student-quiz.js", 'requireRole(["student"])'],
      ["student-test-result.js", 'requireRole(["student"])'],
      ["student-today.js", 'requireRole(["student"])'],
      ["help.js", 'requireRole(["student"])'],
      ["profile.js", 'requireRole(["student", "lecturer", "admin"])'],
      ["settings.js", 'requireRole(["student", "lecturer", "admin"])'],
      ["notifications.js", 'requireRole(["student", "lecturer", "admin"])'],
    ];

    for (const [file, expected] of checks) {
      const source = readFileSync(resolve("src/pages", file), "utf8");
      expect(source, file).toContain(expected);
    }
  });
});
