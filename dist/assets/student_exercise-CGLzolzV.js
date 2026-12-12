import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{i as e,o as t,t as n,u as r}from"./studentLayout-D2A1YX61.js";import{t as i}from"./toast-D97ABJyE.js";document.addEventListener(`DOMContentLoaded`,async()=>{await n(`assignments`);let a=new URLSearchParams(window.location.search),o=a.get(`classId`),s=a.get(`name`),c=t(),l=c.assignments.find(e=>e.classId===o&&e.name===s);if(!l){window.location.replace(`/404.html?reason=Kh%C3%B4ng%20t%C3%ACm%20th%E1%BA%A5y%20b%C3%A0i%20t%E1%BA%ADp`);return}let u=document.getElementById(`exercise-root`);function d(){u.innerHTML=`
      <div class="card-body p-4 p-md-5">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom pb-3 mb-4">
          <div>
            <div class="d-flex gap-2 mb-2">
              <span class="badge text-bg-primary">${l.className}</span>
              <span class="badge text-bg-secondary text-uppercase">${l.language}</span>
              <span class="badge text-bg-info">${l.difficulty}</span>
            </div>
            <h1 class="h4 fw-bold mb-1">${l.title}</h1>
            <small class="text-muted">Giao bởi: ${l.author} · Hạn nộp: <strong class="text-danger">${l.deadline}</strong></small>
          </div>
          <div class="d-flex gap-2">
            <button id="btn-toggle-done" class="btn btn-sm ${l.completed?`btn-success`:`btn-outline-success`}">
              <i class="bi ${l.completed?`bi-check-circle-fill`:`bi-check-circle`} me-1"></i>
              ${l.completed?`Đã hoàn thành`:`Đánh dấu xong`}
            </button>
            <button id="btn-start-coding" class="btn btn-primary fw-semibold">
              <i class="bi bi-code-slash me-1"></i> Làm bài trong Code Space
            </button>
          </div>
        </div>

        <h2 class="h6 fw-bold">Mô tả đề bài</h2>
        <p class="mb-4">${l.description}</p>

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
              ${l.testCases.map((e,t)=>`
                <tr>
                  <td>${t+1}</td>
                  <td><code>${e.input}</code></td>
                  <td><code>${e.expected}</code></td>
                </tr>`).join(``)}
            </tbody>
          </table>
        </div>

        <div class="alert alert-info small mb-0">
          <i class="bi bi-info-circle me-1"></i>
          Khi nhấn <strong>Làm bài trong Code Space</strong>, hệ thống sẽ tự động tạo thư mục <code>${l.name}/</code> chứa file <code>problem.md</code> và code mẫu tại thư mục gốc của bạn.
        </div>
      </div>
    `,document.getElementById(`btn-toggle-done`).addEventListener(`click`,()=>{l.completed=!l.completed,r(c),i(l.completed?`Đã đánh dấu hoàn thành!`:`Đã cập nhật trạng thái.`,`success`),d()}),document.getElementById(`btn-start-coding`).addEventListener(`click`,()=>{let{folderPath:t,codePath:n}=e(l);window.location.href=`/student-codespace.html?folder=${encodeURIComponent(t)}&file=${encodeURIComponent(n)}`})}d()});