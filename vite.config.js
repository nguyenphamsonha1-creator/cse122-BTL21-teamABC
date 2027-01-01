import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const root = import.meta.dirname;
const input = readdirSync(root)
  .filter((f) => f.endsWith(".html"))
  .map((f) => resolve(root, f));

export default defineConfig({
  optimizeDeps: { exclude: ["browsercc"] },
  worker: { format: "es" },
  test: {
    // tests/e2e/*.test.mjs là test Playwright chạy độc lập (node tests/e2e/navbar.test.mjs),
    // không nằm trong vitest.
    exclude: ["**/node_modules/**", "**/dist/**", "tests/e2e/**"],
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  build: { rolldownOptions: { input } },
});
