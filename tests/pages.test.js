import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, basename } from "node:path";

import { NAV_ROUTES } from "../src/components/navbar.js";

const ROOT = resolve(import.meta.dirname, "..");

const CORE_PAGES = [
  "visitor-problem-overview.html",
  "visitor-problem-statements.html",
  "visitor-topic-feedback.html",
  "student-dashboard.html",
  "student-problem-list.html",
  "student-code-editor.html",
  "student-test-result.html",
  "student-code-explain.html",
  "teacher-dashboard.html",
  "teacher-problem-manage.html",
  "teacher-test-case-build.html",
  "teacher-grading.html",
  "teacher-analysis.html",
  "admin-dashboard.html",
  "admin-user-management.html",
  "admin-problem-config.html",
];

const SHARED_PAGES = [
  "index.html",
  "login.html",
  "register.html",
  "forgot-password.html",
  "profile.html",
  "settings.html",
  "notifications.html",
  "403.html",
  "404.html",
];

const ALL_PAGES = [...CORE_PAGES, ...SHARED_PAGES];

describe("Page structure & Vite assets", () => {
  it("all documented HTML pages exist", () => {
    for (const filename of ALL_PAGES) {
      expect(existsSync(resolve(ROOT, filename)), `missing ${filename}`).toBe(
        true,
      );
    }
  });

  it("lecturer pages link to each other and to shared screens before scripts run", () => {
    const teacherPages = CORE_PAGES.filter((page) => page.startsWith("teacher-"));
    const routes = [
      ...teacherPages,
      "profile.html",
      "notifications.html",
      "settings.html",
    ];
    expect(NAV_ROUTES.lecturer.map(([url]) => url)).toEqual(routes);

    for (const page of teacherPages) {
      const html = readFileSync(resolve(ROOT, page), "utf8");
      const nav = html.match(/<nav id="nav-links"[^>]*>([\s\S]*?)<\/nav>/)?.[1] ?? "";
      const links = [...nav.matchAll(/<a href="([^"]+)"([^>]*)>/g)];
      expect(links.map(([, url]) => url), page).toEqual(routes);
      expect(
        links.filter(([, , attributes]) => attributes.includes('aria-current="page"'))
          .map(([, url]) => url),
        page,
      ).toEqual([page]);
    }
  });

  it("each page uses shared stylesheet, page module script, and no inline style/script", () => {
    for (const filename of ALL_PAGES) {
      const html = readFileSync(resolve(ROOT, filename), "utf8");
      const stem = basename(filename, ".html");

      expect(html, `${filename} missing src/styles/style.css`).toMatch(
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']src\/styles\/style\.css["']/i,
      );
      expect(html, `${filename} missing src/pages/${stem}.js`).toMatch(
        new RegExp(
          `<script\\b[^>]*type=["']module["'][^>]*src=["']src/pages/${stem}\\.js["']`,
          "i",
        ),
      );
      expect(html, `${filename} has inline <style>`).not.toMatch(/<style\b/i);

      const scriptTags = [...html.matchAll(/<script\b([^>]*)>/gi)];
      for (const [, attrs] of scriptTags) {
        expect(attrs, `${filename} has inline <script>`).toMatch(/\bsrc=/i);
      }
    }
  });

  it("data-screen attribute matches each filename stem", () => {
    for (const filename of ALL_PAGES) {
      const html = readFileSync(resolve(ROOT, filename), "utf8");
      const stem = basename(filename, ".html");
      const match = html.match(/<body\b[^>]*data-screen=["']([^"']+)["']/i);
      expect(match?.[1], `${filename} data-screen mismatch`).toBe(stem);
    }
  });

  it("shared styles, lib modules, components, and page scripts exist and are non-empty", () => {
    const requiredFiles = [
      "src/styles/style.css",
      "src/lib/db.js",
      "src/lib/ui.js",
      "src/lib/auth.js",
      "src/lib/session.js",
      "src/components/navbar.js",
      "src/components/toast.js",
      "src/components/dashboard-cards.js",
      ...ALL_PAGES.map((f) => `src/pages/${basename(f, ".html")}.js`),
    ];

    for (const relPath of requiredFiles) {
      const fullPath = resolve(ROOT, relPath);
      expect(existsSync(fullPath), `missing ${relPath}`).toBe(true);
      expect(statSync(fullPath).size, `empty ${relPath}`).toBeGreaterThan(0);
    }
  });

  it("auth and error pages have no hidden navbar or inline role/logout handlers", () => {
    const NO_NAVBAR_PAGES = [
      "index.html",
      "login.html",
      "register.html",
      "forgot-password.html",
      "403.html",
      "404.html",
    ];

    for (const filename of NO_NAVBAR_PAGES) {
      const html = readFileSync(resolve(ROOT, filename), "utf8");
      expect(html, `${filename} still has #navbar`).not.toMatch(/id=["']navbar["']/i);
      expect(html, `${filename} still has inline quickSwitchRole/logout`).not.toMatch(
        /on(?:change|click)=["'](?:quickSwitchRole|logout)/i,
      );
    }
  });
});
