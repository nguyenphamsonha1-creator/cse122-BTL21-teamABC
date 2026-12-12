import { initStudentPage } from "../components/studentLayout.js";
import { createExerciseFolderInCodespace, getStore, saveStore } from "../api/student-store.js";
import { showToast } from "../lib/toast.js";

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("assignments");

  const params = new URLSearchParams(window.location.search);
  const classId = params.get("classId");
  const name = params.get("name");
  const store = getStore();
  const ex = store.assignments.find((a) => a.classId === classId && a.name === name);

  if (!ex) {
    window.location.replace("/404.html?reason=" + encodeURIComponent("Không tìm thấy bài tập"));
    return;
  }

  const root = document.getElementById("exercise-root");

  function render() {
    root.innerHTML = `
      <div class="card-body p-4 p-md-5">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom pb-3 mb-4">
          <div>
            <div class="d-flex gap-2 mb-2">
              <span class="badge text-bg-primary">${ex.className}</span>
              <span class="badge text-bg-secondary text-uppercase">${ex.language}</span>
              <span class="badge text-bg-info">${ex.difficulty}</span>
            </div>
            <h1 class="h4 fw-bold mb-1">${ex.title}</h1>
            <small class="text-muted">Giao bởi: ${ex.author} · Hạn nộp: <strong class="text-danger">${ex.deadline}</strong></small>
          </div>
          <div class="d-flex gap-2">
            <button id="btn-toggle-done" class="btn btn-sm ${ex.completed ? "btn-success" : "btn-outline-success"}">
              <i class="bi ${ex.completed ? "bi-check-circle-fill" : "bi-check-circle"} me-1"></i>
              ${ex.completed ? "Đã hoàn thành" : "Đánh dấu xong"}
            </button>
            <button id="btn-start-coding" class="btn btn-primary fw-semibold">
              <i class="bi bi-code-slash me-1"></i> Làm bài trong Code Space
            </button>
          </div>
        </div>

        <h2 class="h6 fw-bold">Mô tả đề bài</h2>
        <p class="mb-4">${ex.description}</p>

        <h2 class="h6 fw-bold">Test cases mẫu</h2>
        <div class="table-responsive mb-4">
          <table class="table table-bordered table-sm align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th>#</th>
                <th>Input</th>
                <th>Expected Output</th>
              </tr>
            </thead>
            <tbody>
              ${ex.testCases
                .map(
                  (tc, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td><code>${tc.input}</code></td>
                  <td><code>${tc.expected}</code></td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>

        <div class="alert alert-info small mb-0">
          <i class="bi bi-info-circle me-1"></i>
          Khi nhấn <strong>Làm bài trong Code Space</strong>, hệ thống sẽ tự động tạo thư mục <code>${ex.name}/</code> chứa file <code>problem.md</code> và code mẫu tại thư mục gốc của bạn.
        </div>
      </div>
    `;

    document.getElementById("btn-toggle-done").addEventListener("click", () => {
      ex.completed = !ex.completed;
      saveStore(store);
      showToast(ex.completed ? "Đã đánh dấu hoàn thành!" : "Đã cập nhật trạng thái.", "success");
      render();
    });

    document.getElementById("btn-start-coding").addEventListener("click", () => {
      const { folderPath, codePath } = createExerciseFolderInCodespace(ex);
      window.location.href = `/student-codespace.html?folder=${encodeURIComponent(folderPath)}&file=${encodeURIComponent(codePath)}`;
    });
  }

  render();
});
