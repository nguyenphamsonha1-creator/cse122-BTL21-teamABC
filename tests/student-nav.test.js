import { describe, it, expect } from "vitest";
import {
  STUDENT_MENU,
  STUDENT_MORE_MENU,
  buildStudentNav,
  buildStudentMoreMenu,
} from "../src/components/navbar.js";

describe("Student top-bar navigation", () => {
  it("has the main links in the reference order", () => {
    const html = buildStudentNav("student-today.html");
    for (const [href, label] of [
      ["student-today.html", "Hôm nay"],
      ["student-learning-path.html", "Giáo trình"],
      ["student-problem-list.html", "Bài tập"],
      ["student-code-editor.html", "IDE"],
      ["student-test-result.html", "Điểm"],
    ]) {
      expect(html, `missing ${label}`).toContain(`href="${href}"`);
      expect(html, `missing label ${label}`).toContain(label);
    }
    expect(html).toMatch(/<a href="student-today\.html" class="cs-top-link is-active"/);
  });

  it("highlights the right main link for sub pages", () => {
    expect(buildStudentNav("student-lesson.html")).toMatch(
      /<a href="student-learning-path\.html" class="cs-top-link is-active"/,
    );
    expect(buildStudentNav("student-code-editor.html")).toMatch(
      /<a href="student-code-editor\.html" class="cs-top-link is-active"/,
    );
    expect(buildStudentNav("student-test-result.html")).toMatch(
      /<a href="student-test-result\.html" class="cs-top-link is-active"/,
    );
  });

  it("lists only existing pages in the Khác dropdown", () => {
    const html = buildStudentMoreMenu("student-quiz.html", 2);
    for (const [href, label] of [
      ["student-courses.html", "Chọn lớp"],
      ["student-quiz.html", "Trắc nghiệm"],
      ["student-game.html", "Trò chơi ôn luyện"],
      ["student-attendance.html", "Điểm danh"],
      ["student-notifications.html", "Thông báo"],
      ["help.html", "Hướng dẫn sử dụng"],
    ]) {
      expect(html, `missing ${label}`).toContain(`href="${href}"`);
      expect(html, `missing label ${label}`).toContain(label);
    }
    expect(html).toMatch(/<a href="student-quiz\.html" class="cs-more-item is-active"/);
    expect(html).toContain('<span class="cs-badge">2</span>');
    expect(STUDENT_MORE_MENU.some((item) => item.label === "Khảo sát")).toBe(false);
    expect(STUDENT_MENU.map((item) => item.href)).toEqual([
      "student-today.html",
      "student-learning-path.html",
      "student-problem-list.html",
      "student-code-editor.html",
      "student-test-result.html",
    ]);
  });
});
