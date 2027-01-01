import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, basename } from "node:path";
import { PAGE_WIDTHS } from "../src/components/layout.js";

const ROOT = resolve(import.meta.dirname, "..");
const HTML_PAGES = readdirSync(ROOT).filter((f) => f.endsWith(".html"));

describe("Shared layout (P3.1)", () => {
  const NO_NAVBAR_PAGES = ["403", "404", "index", "login", "forgot-password"];

  it("every page declares a valid data-width on <html>", () => {
    for (const file of HTML_PAGES) {
      const html = readFileSync(resolve(ROOT, file), "utf8");
      const m = html.match(/<html[^>]*\bdata-width="([^"]+)"/);
      expect(m, `${file}: thiếu data-width trên <html>`).not.toBeNull();
      expect(PAGE_WIDTHS, `${file}: data-width không hợp lệ`).toContain(m[1]);
    }
  });

  it("navbar pages have an empty header rendered by JS; auth pages have no navbar", () => {
    for (const file of HTML_PAGES) {
      const html = readFileSync(resolve(ROOT, file), "utf8");
      const stem = basename(file, ".html");
      if (NO_NAVBAR_PAGES.includes(stem)) {
        expect(html, file).not.toMatch(/id="navbar"/);
      } else {
        expect(html, file).toMatch(/<header id="navbar"[^>]*>\s*<\/header>/);
      }
    }
  });

  it("admin pages use initLayout() and have no hardcoded #toast", () => {
    const ADMIN_PAGES = [
      "admin-dashboard.html",
      "admin-problem-config.html",
      "admin-user-management.html",
    ];
    for (const file of ADMIN_PAGES) {
      const html = readFileSync(resolve(ROOT, file), "utf8");
      expect(html, `${file}: vẫn còn #toast tĩnh`).not.toMatch(/id="toast"/);
      expect(html, `${file}: thiếu link rel="expect" blocking="render"`).toMatch(
        /<link\b[^>]*rel="expect"[^>]*href="#app-root"[^>]*blocking="render"/,
      );
      expect(html, `${file}: module script thiếu blocking="render"`).toMatch(
        /<script\b[^>]*type="module"[^>]*blocking="render"/,
      );
      expect(html, `${file}: thiếu cs-boot-hide trên body`).toMatch(
        /<body\b[^>]*\bcs-boot-hide\b/,
      );
      expect(html, `${file}: font chưa dùng display=swap`).toMatch(
        /fonts\.googleapis\.com\/css2\?[^"]*display=swap/,
      );

      const jsPath = resolve(ROOT, "src/pages", `${basename(file, ".html")}.js`);
      const js = readFileSync(jsPath, "utf8");
      expect(js, `${file}: chưa import initLayout`).toMatch(
        /import\s*\{[^}]*\binitLayout\b[^}]*\}\s*from\s*["']\.\.\/components\/layout\.js["']/,
      );
      expect(js, `${file}: chưa gọi initLayout()`).toMatch(/\binitLayout\s*\(/);
      expect(js, `${file}: chưa gỡ cs-boot-hide sau khi boot`).toMatch(
        /classList\.remove\(["']cs-boot-hide["']\)/,
      );
    }
  });

  it("shared layout and navbar preload destination page before navigating", () => {
    const layoutJs = readFileSync(resolve(ROOT, "src/components/layout.js"), "utf8");
    expect(layoutJs).toMatch(/export\s+async\s+function\s+preloadAndNavigate\b/);
    expect(layoutJs).toMatch(/export\s+function\s+bindPreloadNavigation\b/);

    const navbarJs = readFileSync(resolve(ROOT, "src/components/navbar.js"), "utf8");
    expect(navbarJs).toMatch(
      /import\s*\{[^}]*\bbindPreloadNavigation\b[^}]*\}\s*from\s*["']\.\/layout\.js["']/,
    );
    expect(navbarJs).toMatch(/\bbindPreloadNavigation\s*\(/);
  });
});
