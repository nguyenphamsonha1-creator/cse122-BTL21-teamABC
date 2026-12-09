import { defineConfig } from "vite";
import { resolve } from "path";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [tailwindcss()],
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: "serve",
  },
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        login: resolve(import.meta.dirname, "login.html"),
        student_dashboard: resolve(import.meta.dirname, "student-dashboard.html"),
        items: resolve(import.meta.dirname, "items.html"),
      },
    },
  },
});
