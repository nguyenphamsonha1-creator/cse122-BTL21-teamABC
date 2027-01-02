import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * P4.9: các trang sau KHÔNG còn được đọc dữ liệu lessons/schedules/courses/
 * notifications/siteConfig từ db.js — phải đi qua module src/lib/data/*.js.
 * db.users vẫn được phép dùng tạm (P4.7 đã chuyển đăng nhập qua API; dọn
 * phần còn lại của db.js thuộc P4.10).
 */
describe("P4.9: trang không đọc bảng phụ từ db.js nữa", () => {
  const pages = [
    "visitor-dashboard.js",
    "visitor-problem-overview.js",
    "admin-dashboard.js",
    "teacher-dashboard.js",
    "student-dashboard.js",
    "student-courses.js",
    "student-lesson.js",
    "student-today.js",
    "student-code-explain.js",
    "lesson-studio.js",
    "login.js",
    "notifications.js",
  ];

  const BANNED = /db\.(lessons|schedules|courses|notifications|siteConfig)\b/;

  for (const file of pages) {
    it(`${file} không đọc bảng phụ qua db.js`, () => {
      const src = readFileSync(resolve(`src/pages/${file}`), "utf8");
      expect(src).not.toMatch(BANNED);
    });
  }

  it("navbar.js chỉ còn đọc db.users (còn dùng ở P4.10), không đọc notifications/siteConfig/lessons", () => {
    const src = readFileSync(resolve("src/components/navbar.js"), "utf8");
    expect(src).not.toMatch(/db\.notifications/);
    expect(src).not.toMatch(/db\.siteConfig/);
    expect(src).not.toMatch(/db\.lessons/);
    expect(src).not.toMatch(/db\.schedules/);
    expect(src).not.toMatch(/db\.courses/);
  });

  it("course-store.js không còn đọc bảng courses/lessons/assignments từ db.js", () => {
    const src = readFileSync(resolve("src/lib/course-store.js"), "utf8");
    expect(src).not.toMatch(/db\.courses/);
    expect(src).not.toMatch(/db\.lessons/);
    expect(src).not.toMatch(/db\.assignments/);
  });
});
