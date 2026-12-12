import { http, HttpResponse } from "msw";
import db from "./db.json" with { type: "json" };

const STORE_KEY = "codeskill_student_demo_v1";

function getDbSnapshot() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return db;
}

export const handlers = [
  http.post("/login", async () => {
    const email = document.getElementById("login-email")?.value.trim().toLowerCase();
    const password = document.getElementById("login-password")?.value || "";
    const snap = getDbSnapshot();
    const user = snap.users?.find((u) => u.email.toLowerCase() === email);
    if (!user || user.password !== password) {
      return HttpResponse.json({ ok: false, message: "Sai thông tin đăng nhập" }, { status: 401 });
    }
    localStorage.setItem("codeskill_active_role", user.role);
    window.location.href = "/student-dashboard.html";
    return HttpResponse.json({ ok: true, role: user.role });
  }),

  // Verify student access to a lesson
  http.post("/api/student/verify-lesson", async ({ request }) => {
    const { classId, name } = await request.json();
    const snap = getDbSnapshot();
    const lesson = snap.lessons.find((l) => l.classId === classId && l.name === name);
    if (!lesson) {
      return HttpResponse.json({ ok: false, message: "Không tìm thấy bài giảng" }, { status: 404 });
    }
    const cls = snap.classes.find((c) => c.id === classId);
    const allowed = lesson.isPublic || Boolean(cls?.enrolled);
    if (!allowed) {
      return HttpResponse.json({ ok: false, message: "Bạn chưa tham gia lớp học này" }, { status: 404 });
    }
    return HttpResponse.json({
      ok: true,
      url: `/student-lesson.html?classId=${encodeURIComponent(classId)}&name=${encodeURIComponent(name)}`,
    });
  }),

  // Verify student access to an announcement
  http.post("/api/student/verify-announcement", async ({ request }) => {
    const { id } = await request.json();
    const snap = getDbSnapshot();
    const ann = snap.announcements.find((a) => a.id === id);
    if (!ann) {
      return HttpResponse.json({ ok: false, message: "Không tìm thấy thông báo" }, { status: 404 });
    }
    if (ann.category === "school") {
      return HttpResponse.json({ ok: true, url: `/student-announcement-detail.html?id=${encodeURIComponent(id)}` });
    }
    const cls = snap.classes.find((c) => c.id === ann.classId);
    if (!cls?.enrolled) {
      return HttpResponse.json({ ok: false, message: "Bạn không thuộc lớp học của thông báo này" }, { status: 404 });
    }
    return HttpResponse.json({ ok: true, url: `/student-announcement-detail.html?id=${encodeURIComponent(id)}` });
  }),

  // Verify student access to an exercise
  http.post("/api/student/verify-exercise", async ({ request }) => {
    const { classId, name } = await request.json();
    const snap = getDbSnapshot();
    const ex = snap.assignments.find((a) => a.classId === classId && a.name === name);
    if (!ex) {
      return HttpResponse.json({ ok: false, message: "Không tìm thấy bài tập" }, { status: 404 });
    }
    const cls = snap.classes.find((c) => c.id === classId);
    const allowed = ex.isPublic || ex.classId === "common" || Boolean(cls?.enrolled);
    if (!allowed) {
      return HttpResponse.json({ ok: false, message: "Bạn chưa tham gia lớp học chứa bài tập này" }, { status: 404 });
    }
    return HttpResponse.json({
      ok: true,
      url: `/student-exercise.html?classId=${encodeURIComponent(classId)}&name=${encodeURIComponent(name)}`,
    });
  }),

  // Join or request to join a class
  http.post("/api/student/class/join", async ({ request }) => {
    const { classId } = await request.json();
    const snap = getDbSnapshot();
    const cls = snap.classes.find((c) => c.id === classId);
    if (!cls) {
      return HttpResponse.json({ ok: false, message: "Lớp học không tồn tại" }, { status: 404 });
    }
    if (cls.isPublic) {
      cls.enrolled = true;
      cls.pendingRequest = false;
      localStorage.setItem(STORE_KEY, JSON.stringify(snap));
      return HttpResponse.json({ ok: true, status: "enrolled", message: "Đã tham gia lớp học công khai!" });
    }
    cls.pendingRequest = true;
    localStorage.setItem(STORE_KEY, JSON.stringify(snap));
    return HttpResponse.json({ ok: true, status: "pending", message: "Đã gửi yêu cầu tham gia lớp đến giảng viên." });
  }),
];
