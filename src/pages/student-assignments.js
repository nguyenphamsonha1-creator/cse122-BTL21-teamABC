import { initStudentPage, verifyAndNavigate } from "../components/studentLayout.js";
import { getStore } from "../api/student-store.js";

let currentFilter = "incomplete";

function render() {
  const store = getStore();
  const enrolledIds = new Set(store.classes.filter((c) => c.enrolled).map((c) => c.id));

  const items = store.assignments
    .filter((a) => {
      const visible = a.isPublic || a.classId === "common" || enrolledIds.has(a.classId);
      if (!visible) return false;
      if (currentFilter === "incomplete") return !a.completed;
      if (currentFilter === "completed") return Boolean(a.completed);
      if (currentFilter === "public") return Boolean(a.isPublic || a.classId === "common");
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const grouped = new Map();
  for (const ex of items) {
    if (!grouped.has(ex.className)) grouped.set(ex.className, []);
    grouped.get(ex.className).push(ex);
  }

  const container = document.getElementById("assignments-container");
  if (grouped.size === 0) {
    container.innerHTML = `<div class="alert alert-light border small">Không có bài tập nào phù hợp với bộ lọc hiện tại.</div>`;
    return;
  }

  container.innerHTML = Array.from(grouped.entries())
    .map(
      ([clsName, list]) => `
      <section>
        <h2 class="h6 fw-bold text-primary mb-3">${clsName}</h2>
        <div class="row g-3">
          ${list
            .map(
              (ex) => `
            <div class="col-md-6 col-lg-4">
              <div class="card cs-theme-card cs-card-hover border rounded-4 h-100 ex-card" data-class-id="${ex.classId}" data-name="${ex.name}">
                <div class="card-body p-3 d-flex flex-column justify-content-between">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="badge ${ex.completed ? "text-bg-success" : "text-bg-warning"}">
                        ${ex.completed ? "Đã hoàn thành" : "Chưa xong"}
                      </span>
                      <span class="badge text-bg-secondary text-uppercase">${ex.language}</span>
                    </div>
                    <h3 class="h6 fw-bold mb-1">${ex.title}</h3>
                    <div class="small text-muted mb-2">
                      <i class="bi bi-person me-1"></i>${ex.author} · ${ex.createdAt}
                    </div>
                    <p class="small text-muted mb-3">${ex.excerpt}</p>
                  </div>
                  <div class="d-flex justify-content-between align-items-center small border-top pt-2">
                    <span class="text-muted">Hạn: <strong class="${ex.deadline === "Không có hạn" ? "text-muted" : "text-danger"}">${ex.deadline}</strong></span>
                    <span class="text-primary fw-semibold">Xem đề <i class="bi bi-arrow-right"></i></span>
                  </div>
                </div>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </section>`
    )
    .join("");

  container.querySelectorAll(".ex-card").forEach((card) => {
    card.addEventListener("click", () => {
      verifyAndNavigate("/api/student/verify-exercise", {
        classId: card.dataset.classId,
        name: card.dataset.name,
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("assignments");

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) => {
        b.className = b === btn ? "btn btn-primary active" : "btn btn-outline-primary";
      });
      render();
    });
  });

  render();
});
