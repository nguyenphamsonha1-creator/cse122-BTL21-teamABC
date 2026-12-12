import { initStudentPage, verifyAndNavigate } from "../components/studentLayout.js";
import { getStore } from "../api/student-store.js";
import { showToast } from "../lib/toast.js";

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("classes");

  const params = new URLSearchParams(window.location.search);
  const classId = params.get("classId");

  function render() {
    const store = getStore();
    const cls = store.classes.find((c) => c.id === classId);
    if (!cls) {
      window.location.replace("/404.html?reason=" + encodeURIComponent("Không tìm thấy lớp học"));
      return;
    }

    const lessons = store.lessons.filter((l) => l.classId === cls.id);
    const assignments = store.assignments.filter((a) => a.classId === cls.id);

    const root = document.getElementById("class-about-root");
    root.innerHTML = `
      <div class="card cs-theme-card border shadow-sm rounded-4 overflow-hidden mb-4">
        <div class="p-4 p-md-5 text-white" style="background: ${cls.coverColor};">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <span class="badge bg-white bg-opacity-25 text-white mb-2">${cls.code}</span>
              <h1 class="h3 fw-bold mb-1">${cls.name}</h1>
              <div class="small text-white-50">Giảng viên: ${cls.teacherName} · ${cls.schedule}</div>
            </div>
            <div>
              ${
                cls.enrolled
                  ? `<span class="badge bg-success fs-6 px-3 py-2"><i class="bi bi-check-circle me-1"></i>Đã tham gia</span>`
                  : cls.pendingRequest
                  ? `<button class="btn btn-warning fw-semibold" disabled><i class="bi bi-hourglass-split me-1"></i>Đã gửi yêu cầu</button>`
                  : `<button id="btn-join-class" class="btn btn-light fw-semibold"><i class="bi bi-plus-circle me-1"></i>${
                      cls.isPublic ? "Tham gia lớp (Public)" : "Gửi yêu cầu tham gia lớp"
                    }</button>`
              }
            </div>
          </div>
        </div>
        <div class="card-body p-4">
          <h2 class="h6 fw-bold">Giới thiệu lớp học</h2>
          <p class="text-muted mb-3">${cls.description}</p>
          <div class="d-flex flex-wrap gap-2">
            <span class="small text-muted me-1">Ngôn ngữ chính:</span>
            ${cls.languages.map((l) => `<span class="badge text-bg-secondary">${l}</span>`).join("")}
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-md-6">
          <div class="card cs-theme-card border rounded-4 h-100">
            <div class="card-body p-4">
              <h2 class="h6 fw-bold mb-3"><i class="bi bi-book me-2 text-primary"></i>Bài giảng (${lessons.length})</h2>
              ${
                lessons.length
                  ? `<div class="list-group list-group-flush">
                      ${lessons
                        .map(
                          (l) => `
                        <button type="button" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center lesson-link" data-class-id="${l.classId}" data-name="${l.name}">
                          <span>${l.title}</span>
                          <span class="badge text-bg-light border">${l.isPublic ? "Public" : "Lớp"}</span>
                        </button>`
                        )
                        .join("")}
                    </div>`
                  : `<p class="small text-muted mb-0">Chưa có bài giảng.</p>`
              }
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card cs-theme-card border rounded-4 h-100">
            <div class="card-body p-4">
              <h2 class="h6 fw-bold mb-3"><i class="bi bi-journal-code me-2 text-success"></i>Bài tập (${assignments.length})</h2>
              ${
                assignments.length
                  ? `<div class="list-group list-group-flush">
                      ${assignments
                        .map(
                          (a) => `
                        <button type="button" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center ex-link" data-class-id="${a.classId}" data-name="${a.name}">
                          <span>${a.title}</span>
                          <span class="badge text-bg-secondary text-uppercase">${a.language}</span>
                        </button>`
                        )
                        .join("")}
                    </div>`
                  : `<p class="small text-muted mb-0">Chưa có bài tập.</p>`
              }
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById("btn-join-class")?.addEventListener("click", async () => {
      const res = await fetch("/api/student/class/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId: cls.id }),
      });
      const data = await res.json();
      showToast(data.message || "Thành công!", "success");
      render();
    });

    root.querySelectorAll(".lesson-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        verifyAndNavigate("/api/student/verify-lesson", {
          classId: btn.dataset.classId,
          name: btn.dataset.name,
        });
      });
    });

    root.querySelectorAll(".ex-link").forEach((btn) => {
      btn.addEventListener("click", () => {
        verifyAndNavigate("/api/student/verify-exercise", {
          classId: btn.dataset.classId,
          name: btn.dataset.name,
        });
      });
    });
  }

  render();
});
