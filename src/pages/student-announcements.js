import { initStudentPage, verifyAndNavigate } from "../components/studentLayout.js";
import { getStore } from "../api/student-store.js";

let currentFilter = "today";

function matchesFilter(item) {
  if (currentFilter === "today") return Boolean(item.isToday);
  if (currentFilter === "completed") return Boolean(item.completed);
  return true;
}

function renderCard(item) {
  const badgeMap = {
    "Thông báo": "text-bg-primary",
    "Lịch": "text-bg-info",
    "Công việc": "text-bg-warning",
    "Bình chọn": "text-bg-success",
  };
  const badgeCls = badgeMap[item.type] || "text-bg-secondary";

  return `
    <div class="col-md-6">
      <div class="card cs-theme-card cs-card-hover border rounded-4 h-100 ann-card ${!item.read ? "border-primary border-opacity-50" : ""}" data-id="${item.id}">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <span class="badge ${badgeCls} me-1">${item.type}</span>
              ${!item.read ? `<span class="badge text-bg-danger">Mới</span>` : ""}
              ${item.completed ? `<span class="badge text-bg-success-subtle text-success-emphasis"><i class="bi bi-check2"></i> Xong</span>` : ""}
            </div>
            <small class="text-muted">${item.createdAt}</small>
          </div>
          <h3 class="h6 fw-bold mb-1">${item.title}</h3>
          <div class="small text-muted mb-2">
            <i class="bi bi-person me-1"></i>${item.author}
            ${item.className ? ` · <span class="fw-semibold">${item.className}</span>` : ""}
          </div>
          <p class="small text-muted mb-2">${item.excerpt}</p>
          <div class="small">
            <span class="text-muted">Hạn:</span>
            <strong class="${item.deadline === "Không có hạn" ? "text-muted" : "text-danger"}">${item.deadline || "Không có hạn"}</strong>
          </div>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const store = getStore();
  const enrolledIds = new Set(store.classes.filter((c) => c.enrolled).map((c) => c.id));

  const schoolItems = store.announcements
    .filter((a) => a.category === "school" && matchesFilter(a))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const schoolEl = document.getElementById("school-announcements");
  schoolEl.innerHTML = schoolItems.length
    ? schoolItems.map(renderCard).join("")
    : `<div class="col-12"><div class="alert alert-light border small mb-0">Không có thông báo trường học phù hợp bộ lọc.</div></div>`;

  // Group class announcements by classId (only enrolled classes)
  const classItems = store.announcements
    .filter((a) => a.category === "class" && enrolledIds.has(a.classId) && matchesFilter(a))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const grouped = new Map();
  for (const item of classItems) {
    if (!grouped.has(item.className)) grouped.set(item.className, []);
    grouped.get(item.className).push(item);
  }

  const classEl = document.getElementById("class-announcements");
  if (grouped.size === 0) {
    classEl.innerHTML = `<div class="alert alert-light border small mb-0">Không có thông báo lớp học phù hợp bộ lọc.</div>`;
  } else {
    classEl.innerHTML = Array.from(grouped.entries())
      .map(
        ([clsName, items]) => `
        <div>
          <h3 class="h6 fw-bold mb-2 text-primary">${clsName}</h3>
          <div class="row g-3">${items.map(renderCard).join("")}</div>
        </div>`
      )
      .join("");
  }

  document.querySelectorAll(".ann-card").forEach((card) => {
    card.addEventListener("click", () => {
      verifyAndNavigate("/api/student/verify-announcement", { id: card.dataset.id });
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("announcements");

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
