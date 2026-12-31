import { beforeEach, describe, expect, it } from "vitest";
import {
  DRAFTS_STORAGE_KEY,
  getCurrentUserDraftKey,
  loadCodeDraft,
  saveCodeDraft,
} from "../src/lib/code-drafts.js";

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

describe("IDE code drafts", () => {
  beforeEach(() => {
    globalThis.localStorage = createMemoryStorage();
  });

  it("trả về starterCode khi chưa có bản nháp", () => {
    expect(loadCodeDraft("student-a", "ass-1", "print(1)")).toBe("print(1)");
  });

  it("giữ nguyên bản nháp của từng bài khi chuyển qua lại giữa các bài", () => {
    saveCodeDraft("student-a", "ass-1", "print('bai 1')");
    saveCodeDraft("student-a", "ass-2", "print('bai 2')");

    expect(loadCodeDraft("student-a", "ass-1", "starter-1")).toBe("print('bai 1')");
    expect(loadCodeDraft("student-a", "ass-2", "starter-2")).toBe("print('bai 2')");
  });

  it("tách biệt bản nháp giữa các người dùng khác nhau trên cùng một bài", () => {
    saveCodeDraft("a@student.edu", "ass-1", "code cua A");
    saveCodeDraft("b@student.edu", "ass-1", "code cua B");

    expect(loadCodeDraft("a@student.edu", "ass-1", "starter")).toBe("code cua A");
    expect(loadCodeDraft("b@student.edu", "ass-1", "starter")).toBe("code cua B");
    expect(loadCodeDraft("c@student.edu", "ass-1", "starter")).toBe("starter");
  });

  it("giữ nguyên chuỗi rỗng nếu người dùng chủ động xóa hết code", () => {
    saveCodeDraft("student-a", "ass-1", "");
    expect(loadCodeDraft("student-a", "ass-1", "starter")).toBe("");
  });

  it("xác định khóa người dùng ưu tiên email/id trong session, sau đó mới fallback theo vai trò", () => {
    localStorage.setItem("codeskill_active_role", "student");
    expect(getCurrentUserDraftKey()).toBe("role:student");

    localStorage.setItem(
      "codeskill_session_v1",
      JSON.stringify({ activeUserEmail: "sv01@codeskill.edu" }),
    );
    expect(getCurrentUserDraftKey()).toBe("sv01@codeskill.edu");
  });

  it("lưu bền vững dưới khóa codeskill_ide_drafts_v1", () => {
    saveCodeDraft("student-a", "ass-1", "x = 42");
    const raw = JSON.parse(localStorage.getItem(DRAFTS_STORAGE_KEY));
    expect(raw["student-a"]["ass-1"]).toBe("x = 42");
  });
});
