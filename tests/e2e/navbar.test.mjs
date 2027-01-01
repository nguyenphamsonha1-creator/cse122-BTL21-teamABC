/**
 * E2E kiểm tra layout chung (P3.1): topbar đồng nhất 4 vai trò,
 * 4 cỡ bề rộng (narrow/medium/wide/full) và sidebar mobile.
 * Chạy: npm run test:e2e (cần bản build trong dist/ — chạy `npm run build` trước).
 */
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { resolve, extname, join } from "node:path";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "../..");
const DIST = resolve(ROOT, "dist");

if (!existsSync(resolve(DIST, "index.html"))) {
  console.error("Chưa có bản build. Chạy `npm run build` trước khi chạy test:e2e.");
  process.exit(1);
}

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const server = createServer((req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.endsWith("/")) path += "index.html";
  const file = resolve(DIST, "." + path);
  if (!file.startsWith(DIST)) {
    res.writeHead(403).end();
    return;
  }
  try {
    const body = readFileSync(existsSync(file) ? file : resolve(DIST, "404.html"));
    res.writeHead(200, { "content-type": MIME[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
});

const PORT = 4180;
await new Promise((r) => server.listen(PORT, r));

const ROLE_KEY = "codeskill_active_role";
const CASES = [
  { role: "student", pages: ["student-today.html", "student-learning-path.html", "student-code-editor.html", "student-quiz.html"] },
  { role: "lecturer", pages: ["teacher-dashboard.html", "teacher-problem-manage.html", "teacher-grading.html", "teacher-analysis.html"] },
  { role: "admin", pages: ["admin-dashboard.html", "admin-user-management.html", "admin-problem-config.html"] },
  { role: null, pages: ["visitor-problem-overview.html", "visitor-problem-statements.html", "visitor-topic-feedback.html"] },
];
const GUARDED = [
  ["profile.html", null], // không có vai trò -> 403
  ["settings.html", null],
  ["notifications.html", null],
];

let failures = 0;
const fail = (msg) => {
  failures += 1;
  console.error(`  ✗ ${msg}`);
};

const browser = await chromium.launch();

for (const { role, pages } of CASES) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  if (role) {
    await ctx.addInitScript(([key, val]) => localStorage.setItem(key, val), [ROLE_KEY, role]);
  }
  for (const page of pages) {
    const label = `${page} (role=${role ?? "guest"})`;
    const p = await ctx.newPage();
    const errors = [];
    p.on("pageerror", (e) => errors.push(String(e)));
    p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await p.goto(`http://localhost:${PORT}/${page}`, { waitUntil: "networkidle" });

    // 1. Topbar chung xuất hiện
    const topbar = await p.locator("#navbar .cs-topbar-inner").count();
    if (topbar !== 1) fail(`${label}: thiếu khung cs-topbar (count=${topbar})`);

    // 2. Không tràn ngang ở desktop
    const overflowDesktop = await p.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    if (overflowDesktop > 2) fail(`${label}: tràn ngang desktop ${overflowDesktop}px`);

    // 3. Mobile 375px: hamburger mở sidebar, không tràn ngang
    await p.setViewportSize({ width: 375, height: 667 });
    await p.waitForTimeout(150);
    const overflowMobile = await p.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    if (overflowMobile > 2) fail(`${label}: tràn ngang mobile ${overflowMobile}px`);

    const toggle = p.locator("#student-sidebar-toggle");
    if (await toggle.isVisible()) {
      await toggle.click();
      await p.waitForTimeout(250);
      const open = await p.evaluate(() =>
        document.getElementById("navbar").classList.contains("is-sidebar-open"),
      );
      if (!open) fail(`${label}: hamburger không mở sidebar ở mobile`);
      await p.keyboard.press("Escape");
    } else if (role === null) {
      // trang khách vẫn cần hamburger để xem menu
      fail(`${label}: không thấy hamburger #student-sidebar-toggle ở 375px`);
    }

    // 4. Không có lỗi console/page
    const realErrors = errors.filter((e) => !/favicon|404/i.test(e));
    if (realErrors.length) fail(`${label}: lỗi console: ${realErrors[0]}`);
    await p.close();
  }
  await ctx.close();
}

// 5. Guard vai trò: trang bị khoá phải chuyển hướng sang 403
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  for (const [page] of GUARDED) {
    const p = await ctx.newPage();
    await p.goto(`http://localhost:${PORT}/${page}`);
    await p.waitForTimeout(300);
    if (!p.url().includes("403.html")) fail(`${page}: không redirect 403 khi chưa có vai trò (${p.url()})`);
    await p.close();
  }
  await ctx.close();
}

// 6. P3.1: 4 cỡ bề rộng chung qua data-width trên <html>
{
  const EXPECT = { narrow: 28 * 16, medium: 48 * 16, wide: 80 * 16 };
  const browser2 = await chromium.launch();
  const ctx = await browser2.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx.addInitScript(
    ([key, val]) => localStorage.setItem(key, val),
    [ROLE_KEY, "student"],
  );
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${PORT}/student-quiz.html`, { waitUntil: "networkidle" });
  for (const [size, expectedPx] of Object.entries(EXPECT)) {
    await p.evaluate((s) => document.documentElement.setAttribute("data-width", s), size);
    const maxPx = await p.evaluate((s) => {
      const el = document.querySelector('html[data-width] main .page-shell, html[data-width] main [data-page-width]');
      return el ? parseFloat(getComputedStyle(el).maxWidth) : NaN;
    }, size);
    if (Math.abs(maxPx - expectedPx) > 2) {
      fail(`data-width=${size}: max-width ${maxPx}px, mong đợi ~${expectedPx}px`);
    }
  }
  // full: không giới hạn bề rộng (max-width none)
  await p.evaluate(() => document.documentElement.setAttribute("data-width", "full"));
  const fullPx = await p.evaluate(() => {
    const el = document.querySelector('html[data-width] main .page-shell, html[data-width] main [data-page-width]');
    return el ? getComputedStyle(el).maxWidth : null;
  });
  if (fullPx !== "none") fail(`data-width=full: max-width=${fullPx}, mong đợi none`);
  await ctx.close();
  await browser2.close();
}

await browser.close();
server.close();

if (failures) {
  console.error(`\nE2E THẤT BẠI: ${failures} lỗi.`);
  process.exit(1);
}
console.log("\nE2E PASS: topbar chung, 4 cỡ bề rộng, responsive 375px, guard 403 đều đạt.");
