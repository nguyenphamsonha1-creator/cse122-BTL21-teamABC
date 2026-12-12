import { initStudentPage } from "../components/studentLayout.js";
import { getStore, saveStore } from "../api/student-store.js";
import { showToast } from "../lib/toast.js";

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("announcements");

  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const store = getStore();
  const ann = store.announcements.find((a) => a.id === id);

  if (!ann) {
    window.location.replace("/404.html?reason=" + encodeURIComponent("Không tìm thấy thông báo"));
    return;
  }

  // Mark as read
  if (!ann.read) {
    ann.read = true;
    saveStore(store);
  }

  const root = document.getElementById("ann-detail-root");

  function render() {
    root.innerHTML = `
      <div class="card-body p-4 p-md-5">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom pb-3 mb-4">
          <div>
            <span class="badge text-bg-primary mb-2">${ann.type}</span>
            <h1 class="h4 fw-bold mb-2">${ann.title}</h1>
            <div class="d-flex align-items-center gap-2 small text-muted">
              <span class="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-inline-flex align-items-center justify-content-center" style="width: 34px; height: 34px;">
                ${ann.author.slice(0, 1)}
              </span>
              <div>
                <div class="fw-semibold text-body">${ann.author}</div>
                <div>${ann.className} · ${ann.createdAt}</div>
              </div>
            </div>
          </div>
          <div class="text-end">
            <div class="small text-muted mb-2">Hạn: <strong class="text-danger">${ann.deadline || "Không có hạn"}</strong></div>
            <button id="btn-toggle-complete" class="btn btn-sm ${ann.completed ? "btn-success" : "btn-outline-success"}">
              <i class="bi ${ann.completed ? "bi-check-circle-fill" : "bi-check-circle"} me-1"></i>
              ${ann.completed ? "Đã hoàn thành" : "Đánh dấu hoàn thành"}
            </button>
          </div>
        </div>

        <div class="mb-4" style="white-space: pre-line; line-height: 1.7;">${ann.content}</div>

        ${
          ann.pollOptions?.length
            ? `
          <div class="p-3 rounded-3 border bg-body-tertiary mb-4">
            <h2 class="h6 fw-bold mb-2"><i class="bi bi-bar-chart me-1"></i>Bình chọn</h2>
            <div class="d-grid gap-2">
              ${ann.pollOptions
                .map(
                  (opt, idx) => `
                <button type="button" class="btn btn-outline-primary text-start poll-opt-btn" data-idx="${idx}">
                  ${opt}
                </button>`
                )
                .join("")}
            </div>
          </div>`
            : ""
        }

        ${
          ann.links?.length
            ? `
          <div class="pt-3 border-top">
            <div class="small fw-semibold text-muted mb-2">Liên kết đính kèm:</div>
            <div class="d-flex flex-wrap gap-2">
              ${ann.links
                .map(
                  (lnk) => `
                <a href="${lnk.url}" ${lnk.external ? 'target="_blank" rel="noopener"' : ""} class="btn btn-sm btn-outline-primary">
                  <i class="bi ${lnk.external ? "bi-box-arrow-up-right" : "bi-link-45deg"} me-1"></i>${lnk.label}
                </a>`
                )
                .join("")}
            </div>
          </div>`
            : ""
        }
      </div>
    `;

    document.getElementById("btn-toggle-complete").addEventListener("click", () => {
      ann.completed = !ann.completed;
      saveStore(store);
      showToast(ann.completed ? "Đã đánh dấu hoàn thành!" : "Đã bỏ đánh dấu hoàn thành.", "success");
      render();
    });

    root.querySelectorAll(".poll-opt-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        showToast(`Đã ghi nhận bình chọn: "${btn.textContent.trim()}"`, "success");
      });
    });
  }

  render();
});
