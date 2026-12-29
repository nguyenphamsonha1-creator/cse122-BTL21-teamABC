import { describe, it, expect } from "vitest";
import { STUDENT_MENU, buildStudentSubnav } from "../src/components/navbar.js";

describe("Student pill sub-navigation", () => {
  it("contains the demo-like student buttons and links", () => {
    const html = buildStudentSubnav("student-today.html");
    for (const [href, label] of [
      ["student-courses.html", "Chọn môn"],
      ["student-today.html", "Hôm nay"],
      ["student-learning-path.html", "Bài giảng"],
      ["student-problem-list.html", "Luyện tập"],
      ["student-game.html", "Trò chơi ôn luyện"],
      ["student-attendance.html", "Điểm danh"],
      ["help.html", "Hướng dẫn"],
      ["profile.html", "Hồ sơ"],
      ["settings.html", "Cài đặt"],
    ]) {
      expect(html, `missing ${label}`).toContain(`href="${href}"`);
      expect(html, `missing label ${label}`).toContain(label);
    }
    expect(html).toContain('<span class="cs-subnav-label">Sinh viên:</span>');
  });

  it("highlights the active page and opens the practice sub-bar", () => {
    const today = buildStudentSubnav("student-today.html");
    expect(today).toMatch(/cs-subnav-pill is-active" href="student-today\.html"/);

    const quiz = buildStudentSubnav("student-quiz.html");
    expect(quiz).toMatch(/cs-subnav-pill is-active" href="student-learning-path\.html"/);

    const editor = buildStudentSubnav("student-code-editor.html");
    expect(editor).toMatch(/cs-subnav-pill is-active" href="student-problem-list\.html"/);
    expect(editor).toContain("cs-subnav-inner cs-subnav-secondary");
    expect(editor).toMatch(/cs-subnav-pill cs-subnav-pill-sm is-active" href="student-code-editor\.html"/);
  });

  it("keeps the practice group children in the menu data", () => {
    const practice = STUDENT_MENU.find((item) => item.label === "Luyện tập");
    expect(practice).toBeTruthy();
    expect(practice.children.map((item) => item.href)).toEqual([
      "student-problem-list.html",
      "student-code-editor.html",
      "student-test-result.html",
    ]);
  });
});
