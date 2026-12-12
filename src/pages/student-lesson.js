import { initStudentPage } from "../components/studentLayout.js";
import { getStore, saveStore } from "../api/student-store.js";
import { showToast } from "../lib/toast.js";

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("dashboard");

  const params = new URLSearchParams(window.location.search);
  const classId = params.get("classId");
  const name = params.get("name");
  const store = getStore();
  const lesson = store.lessons.find((l) => l.classId === classId && l.name === name);

  if (!lesson) {
    window.location.replace("/404.html?reason=" + encodeURIComponent("Không tìm thấy bài giảng"));
    return;
  }

  lesson.lastReadAt = new Date().toISOString();
  saveStore(store);

  let stepIdx = 0;

  function render() {
    const root = document.getElementById("lesson-root");
    const steps = lesson.lineByLine || [];
    const currentStep = steps[stepIdx];

    root.innerHTML = `
      <div class="card cs-theme-card border shadow-sm rounded-4 mb-4">
        <div class="card-body p-4 p-md-5">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
            <div>
              <span class="badge text-bg-primary mb-2">${lesson.className} · ${lesson.topic}</span>
              <h1 class="h3 fw-bold mb-1">${lesson.title}</h1>
              <p class="text-muted mb-0">${lesson.summary}</p>
            </div>
            <button id="btn-complete-lesson" class="btn btn-sm ${lesson.progress === 100 ? "btn-success" : "btn-outline-success"}">
              <i class="bi bi-check2-circle me-1"></i>${lesson.progress === 100 ? "Đã hoàn thành (100%)" : "Đánh dấu đã đọc xong"}
            </button>
          </div>

          <div class="progress mb-4" style="height: 8px;">
            <div class="progress-bar bg-primary" style="width: ${lesson.progress}%"></div>
          </div>

          <h2 class="h6 fw-bold">Lý thuyết trọng tâm</h2>
          <p class="mb-4">${lesson.theory}</p>

          <h2 class="h6 fw-bold">Ví dụ minh họa &amp; Giải thích từng dòng</h2>
          <div class="row g-3 mb-4">
            <div class="col-md-7">
              <pre class="bg-dark text-light p-3 rounded-3 small mb-0" style="font-family: 'JetBrains Mono', monospace; overflow-x: auto;"><code>${lesson.exampleCode
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")}</code></pre>
            </div>
            <div class="col-md-5">
              <div class="p-3 border rounded-3 bg-body-tertiary h-100 d-flex flex-column justify-content-between">
                <div>
                  <div class="small fw-bold text-primary mb-2">Trình giải thích từng dòng</div>
                  ${
                    currentStep
                      ? `
                    <div class="small mb-2">Dòng <strong>#${currentStep.line}</strong>: <code>${currentStep.code}</code></div>
                    <p class="small mb-2">${currentStep.explain}</p>
                    <div class="badge text-bg-dark font-monospace">State: ${currentStep.state}</div>`
                      : `<p class="small text-muted">Không có dữ liệu từng dòng.</p>`
                  }
                </div>
                ${
                  steps.length
                    ? `
                  <div class="d-flex justify-content-between mt-3">
                    <button id="btn-prev-step" class="btn btn-sm btn-outline-secondary" ${stepIdx === 0 ? "disabled" : ""}>Trước</button>
                    <span class="small text-muted align-self-center">${stepIdx + 1} / ${steps.length}</span>
                    <button id="btn-next-step" class="btn btn-sm btn-primary" ${stepIdx >= steps.length - 1 ? "disabled" : ""}>Tiếp</button>
                  </div>`
                    : ""
                }
              </div>
            </div>
          </div>

          ${
            lesson.quiz
              ? `
            <div class="p-3 rounded-3 border bg-body-tertiary">
              <h2 class="h6 fw-bold mb-2"><i class="bi bi-patch-question text-primary me-1"></i>Câu hỏi nhanh</h2>
              <p class="small fw-semibold mb-2">${lesson.quiz.question}</p>
              <div class="d-flex flex-wrap gap-2">
                ${lesson.quiz.options
                  .map(
                    (opt, idx) =>
                      `<button type="button" class="btn btn-sm btn-outline-primary quiz-opt" data-idx="${idx}">${opt}</button>`
                  )
                  .join("")}
              </div>
            </div>`
              : ""
          }
        </div>
      </div>
    `;

    document.getElementById("btn-complete-lesson").addEventListener("click", () => {
      lesson.progress = 100;
      saveStore(store);
      showToast("Đã hoàn thành bài giảng 100%!", "success");
      render();
    });

    document.getElementById("btn-prev-step")?.addEventListener("click", () => {
      if (stepIdx > 0) {
        stepIdx--;
        render();
      }
    });

    document.getElementById("btn-next-step")?.addEventListener("click", () => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        render();
      }
    });

    root.querySelectorAll(".quiz-opt").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = Number(btn.dataset.idx);
        if (chosen === lesson.quiz.answerIndex) {
          showToast("Chính xác! Bạn hiểu bài rất tốt.", "success");
        } else {
          showToast("Chưa đúng rồi, thử lại nhé!", "error");
        }
      });
    });
  }

  render();
});
