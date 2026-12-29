import { describe, it, expect } from "vitest";
import { STUDENT_MENU, buildStudentSubnav } from "../src/components/navbar.js";

describe("Student pill sub-navigation", () => {
  it("contains the demo-like student buttons and links", () => {
    const html = buildStudentSubnav("student-today.html");
    for (const [href, label] of [
      ["student-courses.html", "Chọn môn"],
      ["student-today.html", "Hôm nay"],
      ["student-learning-path.html", "Bài giảng"],
      ["student-problem-list.html", "Danh sách bài tập"],
      ["student-code-editor.html", "IDE"],
      ["student-test-result.html", "Kết quả test"],
      ["student-quiz.html", "Trắc nghiệm"],
      ["student-game.html", "Trò chơi ôn luyện"],
      ["student-attendance.html", "Điểm danh"],
      ["student-notifications.html", "Thông báo"],
      ["help.html", "Hướng dẫn"],
      ["profile.html", "Hồ sơ"],
      ["settings.html", "Cài đặt"],
    ]) {
      expect(html, `missing ${label}`).toContain(`href="${href}"`);
      expect(html, `missing label ${label}`).toContain(label);
    }
  });

  it("highlights the active page and opens the Luyện tập group", () => {
    const today = buildStudentSubnav("student-today.html");
    expect(today).toMatch(/cs-subnav-pill is-active" href="student-today\.html"/);

    const editor = buildStudentSubnav("student-code-editor.html");
    expect(editor).toContain("cs-subnav-group\" open");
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
