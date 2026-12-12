import { initStudentPage } from "../components/studentLayout.js";
import { getStore } from "../api/student-store.js";

let currentFilter = "enrolled";
let searchQuery = "";

function render() {
  const store = getStore();
  const q = searchQuery.trim().toLowerCase();

  const list = store.classes.filter((c) => {
    if (currentFilter === "enrolled" && !c.enrolled) return false;
    if (q) {
      return c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q);
    }
    return true;
  });

  const grid = document.getElementById("classes-grid");
  if (!list.length) {
    grid.innerHTML = `<div class="col-12"><div class="alert alert-light border small">Không tìm thấy lớp học phù hợp.</div></div>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (c) => `
      <div class="col-md-6 col-lg-4">
        <a href="/student-class-about.html?classId=${encodeURIComponent(c.id)}" class="text-decoration-none text-reset">
          <div class="card cs-theme-card cs-card-hover border rounded-4 overflow-hidden h-100">
            <div class="p-3 text-white" style="background: ${c.coverColor}; min-height: 105px;">
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-white bg-opacity-25 text-white">${c.code}</span>
                ${
                  c.enrolled
                    ? `<span class="badge bg-success">Đang học</span>`
                    : c.pendingRequest
                    ? `<span class="badge bg-warning text-dark">Chờ duyệt</span>`
                    : c.isPublic
                    ? `<span class="badge bg-light text-dark">Public</span>`
                    : `<span class="badge bg-dark bg-opacity-50">Riêng tư</span>`
                }
              </div>
              <h2 class="h6 fw-bold mt-3 mb-0">${c.name}</h2>
            </div>
            <div class="card-body p-3 d-flex flex-column justify-content-between">
              <div>
                <div class="small text-muted mb-2"><i class="bi bi-person-badge me-1"></i>${c.teacherName}</div>
                <p class="small text-muted mb-3">${c.description}</p>
              </div>
              <div class="d-flex flex-wrap gap-1">
                ${c.languages.map((lang) => `<span class="badge text-bg-secondary">${lang}</span>`).join("")}
              </div>
            </div>
          </div>
        </a>
      </div>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("classes");

  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((b) => {
        b.className = b === btn ? "btn btn-primary active" : "btn btn-outline-primary";
      });
      render();
    });
  });

  document.getElementById("class-search").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    render();
  });

  render();
});
