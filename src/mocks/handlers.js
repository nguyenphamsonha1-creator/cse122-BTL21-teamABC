import { http, HttpResponse } from "msw";
import { showToast } from "../lib/toast.js";
import db from "./db.json" with { type: "json" };
import { state, saveSession } from "../api/app-state.js";

export const handlers = [
  http.post("/login", (resolver) => {
    localStorage.clear();
    const btn = document.getElementById("login-btn");
    const originalText = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Đang đăng nhập...";

    try {
      const csrf = document.getElementById("csrf-token").value;
      const password = document.getElementById("login-password").value;

      const email = document
        .getElementById("login-email")
        ?.value.trim()
        .toLowerCase();
      if (!email) throw new Error("Something went wrong");

      let user = db.users.find((u) => u.email.toLowerCase() === email);
      if (!user) {
        showToast("Vui lòng nhập email hợp lệ.");
        throw new Error("Something went wrong");
      }

      if (user.password !== password) {
        throw new Error("something went wrong");
      }

      state.currentUser = user;
      localStorage.setItem("codeskill_active_role", user.role);
      showToast("Đăng nhập thành công!", "success");
      window.location.href = "/student-dashboard.html";
    } catch (err) {
      showToast("Đăng nhập thất bại. Vui lòng thử lại.", "error");
      window.location.href = "/login.html";
    } finally {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  }),
];
