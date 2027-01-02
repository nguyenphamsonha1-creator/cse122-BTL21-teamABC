import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect, beforeEach, vi } from "vitest";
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
      ["notifications.html", "Thông báo"],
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

describe("Shared topbar layout across roles", () => {
  function storageMock() {
    const store = new Map();
    return {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    };
  }

  function fakeNavbar() {
    return {
      className: "",
      innerHTML: "",
      dataset: {},
      classList: { toggle: () => {}, contains: () => false },
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
    };
  }

  let navbar;
  beforeEach(() => {
    vi.resetModules();
    globalThis.localStorage = storageMock();
    navbar = fakeNavbar();
    vi.stubGlobal("window", { location: { replace: () => {} } });
    vi.stubGlobal("document", {
      getElementById: (id) => (id === "navbar" ? navbar : null),
      addEventListener: () => {},
    });
  });

  async function renderFor(role, activeUrl) {
    const { renderNavbar } = await import("../src/components/navbar.js");
    renderNavbar(role, activeUrl);
    return navbar.innerHTML;
  }

  it("mọi vai trò dùng cùng khung cs-topbar của sinh viên", async () => {
    for (const [role, active] of [
      ["student", "student-today.html"],
      ["lecturer", "teacher-dashboard.html"],
      ["admin", "admin-dashboard.html"],
      ["guest", "visitor-dashboard.html"],
    ]) {
      const html = await renderFor(role, active);
      expect(html, role).toContain("cs-topbar-inner");
      expect(html, role).toContain("cs-brand-mark");
      expect(html, role).toContain("cs-avatar");
      expect(html, role).toContain("cs-user-summary");
      if (role === "guest") {
        expect(html, role).toContain('id="role-badge"');
        expect(html, role).not.toContain('id="role-switcher"');
      } else {
        expect(html, role).toContain('id="role-switcher"');
      }
      expect(html, role).toContain('id="logout-btn"');
      expect(html, role).toMatch(/<nav id="student-sidebar" class="cs-top-nav"/);
    }
  });

  it("ẩn dropdown role-switcher và hiện role-badge khi đăng nhập thật hoặc xem khách", async () => {
    const guestHtml = await renderFor("guest", "visitor-dashboard.html");
    expect(guestHtml).toContain('id="role-badge"');
    expect(guestHtml).toContain("Khách tham quan");
    expect(guestHtml).not.toContain('id="role-switcher"');

    const demoStudentHtml = await renderFor("student", "student-today.html");
    expect(demoStudentHtml).toContain('id="role-switcher"');
    expect(demoStudentHtml).not.toContain('id="role-badge"');

    localStorage.setItem(
      "codeskill_session_v1",
      JSON.stringify({ currentUser: { id: "sv01", role: "student" } }),
    );
    const loggedInHtml = await renderFor("student", "student-today.html");
    expect(loggedInHtml).toContain('id="role-badge"');
    expect(loggedInHtml).not.toContain('id="role-switcher"');
  });

  it("nav chính của giảng viên/admin lấy từ NAV_ROUTES, bỏ link trang dùng chung", async () => {
    const lecturerHtml = await renderFor("lecturer", "teacher-grading.html");
    expect(lecturerHtml).toContain('href="teacher-problem-manage.html"');
    expect(lecturerHtml).toContain('href="teacher-analysis.html"');
    expect(lecturerHtml).toMatch(/href="teacher-grading\.html" class="cs-top-link is-active"/);
    // Hồ sơ/Thông báo/Cài đặt chỉ nằm trong dropdown, không lặp ở nav chính
    const mainNav = lecturerHtml.match(/<div class="cs-nav-group"[^>]*>([\s\S]*?)<\/div>/)[1];
    expect(mainNav).not.toContain("profile.html");
    expect(mainNav).not.toContain("settings.html");

    const adminHtml = await renderFor("admin", "admin-user-management.html");
    expect(adminHtml).toContain('href="admin-user-management.html"');
    expect(adminHtml).toMatch(/href="admin-user-management\.html" class="cs-top-link is-active"/);
  });

  it("dropdown Khác của giảng viên/admin có Hồ sơ/Thông báo/Cài đặt; khách không có Hồ sơ/Cài đặt/tài khoản mặc định", async () => {
    for (const role of ["lecturer", "admin"]) {
      const html = await renderFor(role, "settings.html");
      const moreMenu = html.match(/<div class="cs-more-menu"[^>]*>([\s\S]*?)<\/div>/)[1];
      expect(moreMenu, role).toContain('href="profile.html"');
      expect(moreMenu, role).toContain('href="settings.html"');
      expect(moreMenu, role).toContain('href="notifications.html"');
      expect(moreMenu, role).toContain('href="help.html"');
      expect(moreMenu, role).toMatch(/href="settings\.html" class="cs-more-item is-active"/);
    }

    const guestHtml = await renderFor("guest", "visitor-dashboard.html");
    expect(guestHtml).not.toContain('class="cs-more-menu"');
    expect(guestHtml).not.toContain('href="profile.html"');
    expect(guestHtml).not.toContain('href="settings.html"');
    expect(guestHtml).toContain('href="help.html"');
    expect(guestHtml).not.toContain("Nguyễn Minh Khoa");
    expect(guestHtml).toContain("cs-avatar--guest");
    expect(guestHtml).toMatch(/<span class="cs-user-name">Khách<\/span>/);
    const guestUserMenu = guestHtml.match(/<div class="cs-user-menu"[^>]*>([\s\S]*?)<\/div>/)[1];
    expect(guestUserMenu).not.toContain('href="profile.html"');
    expect(guestUserMenu).not.toContain('href="settings.html"');
    expect(guestUserMenu).toContain('id="logout-btn"');
  });
});
