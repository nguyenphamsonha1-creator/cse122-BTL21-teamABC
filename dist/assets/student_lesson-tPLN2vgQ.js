import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{o as e,t,u as n}from"./studentLayout-D2A1YX61.js";import{t as r}from"./toast-D97ABJyE.js";document.addEventListener(`DOMContentLoaded`,async()=>{await t(`dashboard`);let i=new URLSearchParams(window.location.search),a=i.get(`classId`),o=i.get(`name`),s=e(),c=s.lessons.find(e=>e.classId===a&&e.name===o);if(!c){window.location.replace(`/404.html?reason=Kh%C3%B4ng%20t%C3%ACm%20th%E1%BA%A5y%20b%C3%A0i%20gi%E1%BA%A3ng`);return}c.lastReadAt=new Date().toISOString(),n(s);let l=0;function u(){let e=document.getElementById(`lesson-root`),t=c.lineByLine||[],i=t[l];e.innerHTML=`
      <div class="card cs-theme-card border shadow-sm rounded-4 mb-4">
        <div class="card-body p-4 p-md-5">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
            <div>
              <span class="badge text-bg-primary mb-2">${c.className} · ${c.topic}</span>
              <h1 class="h3 fw-bold mb-1">${c.title}</h1>
              <p class="text-muted mb-0">${c.summary}</p>
            </div>
            <button id="btn-complete-lesson" class="btn btn-sm ${c.progress===100?`btn-success`:`btn-outline-success`}">
              <i class="bi bi-check2-circle me-1"></i>${c.progress===100?`Đã hoàn thành (100%)`:`Đánh dấu đã đọc xong`}
            </button>
          </div>

          <div class="progress mb-4" style="height: 8px;">
            <div class="progress-bar bg-primary" style="width: ${c.progress}%"></div>
          </div>

          <h2 class="h6 fw-bold">Lý thuyết trọng tâm</h2>
          <p class="mb-4">${c.theory}</p>

          <h2 class="h6 fw-bold">Ví dụ minh họa &amp; Giải thích từng dòng</h2>
          <div class="row g-3 mb-4">
            <div class="col-md-7">
              <pre class="bg-dark text-light p-3 rounded-3 small mb-0" style="font-family: 'JetBrains Mono', monospace; overflow-x: auto;"><code>${c.exampleCode.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`)}</code></pre>
            </div>
            <div class="col-md-5">
              <div class="p-3 border rounded-3 bg-body-tertiary h-100 d-flex flex-column justify-content-between">
                <div>
                  <div class="small fw-bold text-primary mb-2">Trình giải thích từng dòng</div>
                  ${i?`
                    <div class="small mb-2">Dòng <strong>#${i.line}</strong>: <code>${i.code}</code></div>
                    <p class="small mb-2">${i.explain}</p>
                    <div class="badge text-bg-dark font-monospace">State: ${i.state}</div>`:`<p class="small text-muted">Không có dữ liệu từng dòng.</p>`}
                </div>
                ${t.length?`
                  <div class="d-flex justify-content-between mt-3">
                    <button id="btn-prev-step" class="btn btn-sm btn-outline-secondary" ${l===0?`disabled`:``}>Trước</button>
                    <span class="small text-muted align-self-center">${l+1} / ${t.length}</span>
                    <button id="btn-next-step" class="btn btn-sm btn-primary" ${l>=t.length-1?`disabled`:``}>Tiếp</button>
                  </div>`:``}
              </div>
            </div>
          </div>

          ${c.quiz?`
            <div class="p-3 rounded-3 border bg-body-tertiary">
              <h2 class="h6 fw-bold mb-2"><i class="bi bi-patch-question text-primary me-1"></i>Câu hỏi nhanh</h2>
              <p class="small fw-semibold mb-2">${c.quiz.question}</p>
              <div class="d-flex flex-wrap gap-2">
                ${c.quiz.options.map((e,t)=>`<button type="button" class="btn btn-sm btn-outline-primary quiz-opt" data-idx="${t}">${e}</button>`).join(``)}
              </div>
            </div>`:``}
        </div>
      </div>
    `,document.getElementById(`btn-complete-lesson`).addEventListener(`click`,()=>{c.progress=100,n(s),r(`Đã hoàn thành bài giảng 100%!`,`success`),u()}),document.getElementById(`btn-prev-step`)?.addEventListener(`click`,()=>{l>0&&(l--,u())}),document.getElementById(`btn-next-step`)?.addEventListener(`click`,()=>{l<t.length-1&&(l++,u())}),e.querySelectorAll(`.quiz-opt`).forEach(e=>{e.addEventListener(`click`,()=>{Number(e.dataset.idx)===c.quiz.answerIndex?r(`Chính xác! Bạn hiểu bài rất tốt.`,`success`):r(`Chưa đúng rồi, thử lại nhé!`,`error`)})})}u()});