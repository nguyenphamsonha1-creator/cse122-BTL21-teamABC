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
});
