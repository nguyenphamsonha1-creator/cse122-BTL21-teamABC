import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import {
  STUDENT_MENU,
  STUDENT_MENU_END,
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

  it("ensures all student menu links point to existing HTML files", () => {
    const allLinks = [
      ...STUDENT_MENU.flatMap((item) => [item.href, ...(item.also || [])]),
      ...STUDENT_MORE_MENU.map((item) => item.href),
      ...STUDENT_MENU_END.map((item) => item.href),
    ];
    for (const href of allLinks) {
      expect(existsSync(resolve(href)), `missing file for link ${href}`).toBe(true);
    }
  });

  it("converts student topbar into a collapsible sidebar drawer on narrow viewports", () => {
    const css = readFileSync(resolve("src/styles/style.css"), "utf8");
    const navbarJs = readFileSync(resolve("src/components/navbar.js"), "utf8");
    expect(css).toContain("max-width: calc(100vw - 2rem)");
    expect(css).toMatch(/@media\s*\(max-width:\s*1199px\)[\s\S]*position:\s*fixed[\s\S]*flex-direction:\s*column[\s\S]*transform:\s*translateX\(-100%\)/);
    expect(css).toContain(".cs-topbar.is-sidebar-open .cs-top-nav");
    expect(css).toMatch(/@media\s*\(max-width:\s*1199px\)[\s\S]*\.cs-topbar\s*\{[^}]*backdrop-filter:\s*none/);
    expect(css).toContain("height: 100dvh;");
    expect(navbarJs).toContain('id="student-sidebar-toggle"');
    expect(navbarJs).toContain('aria-controls="student-sidebar"');
    expect(navbarJs).toContain('id="student-sidebar-backdrop"');
    expect(navbarJs).toContain('<span class="cs-nav-section-label">Học tập</span>');
    expect(navbarJs).toContain('<span class="cs-nav-section-label">Khác</span>');
    expect(css).toMatch(/@media\s*\(max-width:\s*1199px\)[\s\S]*\.cs-more\s*>\s*summary\s*\{\s*display:\s*none;/);
  });
});
