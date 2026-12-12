import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{o as e,t,u as n}from"./studentLayout-D2A1YX61.js";import{t as r}from"./toast-D97ABJyE.js";document.addEventListener(`DOMContentLoaded`,async()=>{await t(`announcements`);let i=new URLSearchParams(window.location.search).get(`id`),a=e(),o=a.announcements.find(e=>e.id===i);if(!o){window.location.replace(`/404.html?reason=Kh%C3%B4ng%20t%C3%ACm%20th%E1%BA%A5y%20th%C3%B4ng%20b%C3%A1o`);return}o.read||(o.read=!0,n(a));let s=document.getElementById(`ann-detail-root`);function c(){s.innerHTML=`
      <div class="card-body p-4 p-md-5">
        <div class="d-flex flex-wrap justify-content-between align-items-start gap-3 border-bottom pb-3 mb-4">
          <div>
            <span class="badge text-bg-primary mb-2">${o.type}</span>
            <h1 class="h4 fw-bold mb-2">${o.title}</h1>
            <div class="d-flex align-items-center gap-2 small text-muted">
              <span class="rounded-circle bg-primary bg-opacity-10 text-primary fw-bold d-inline-flex align-items-center justify-content-center" style="width: 34px; height: 34px;">
                ${o.author.slice(0,1)}
              </span>
              <div>
                <div class="fw-semibold text-body">${o.author}</div>
                <div>${o.className} · ${o.createdAt}</div>
              </div>
            </div>
          </div>
          <div class="text-end">
            <div class="small text-muted mb-2">Hạn: <strong class="text-danger">${o.deadline||`Không có hạn`}</strong></div>
            <button id="btn-toggle-complete" class="btn btn-sm ${o.completed?`btn-success`:`btn-outline-success`}">
              <i class="bi ${o.completed?`bi-check-circle-fill`:`bi-check-circle`} me-1"></i>
              ${o.completed?`Đã hoàn thành`:`Đánh dấu hoàn thành`}
            </button>
          </div>
        </div>

        <div class="mb-4" style="white-space: pre-line; line-height: 1.7;">${o.content}</div>

        ${o.pollOptions?.length?`
          <div class="p-3 rounded-3 border bg-body-tertiary mb-4">
            <h2 class="h6 fw-bold mb-2"><i class="bi bi-bar-chart me-1"></i>Bình chọn</h2>
            <div class="d-grid gap-2">
              ${o.pollOptions.map((e,t)=>`
                <button type="button" class="btn btn-outline-primary text-start poll-opt-btn" data-idx="${t}">
                  ${e}
                </button>`).join(``)}
            </div>
          </div>`:``}

        ${o.links?.length?`
          <div class="pt-3 border-top">
            <div class="small fw-semibold text-muted mb-2">Liên kết đính kèm:</div>
            <div class="d-flex flex-wrap gap-2">
              ${o.links.map(e=>`
                <a href="${e.url}" ${e.external?`target="_blank" rel="noopener"`:``} class="btn btn-sm btn-outline-primary">
                  <i class="bi ${e.external?`bi-box-arrow-up-right`:`bi-link-45deg`} me-1"></i>${e.label}
                </a>`).join(``)}
            </div>
          </div>`:``}
      </div>
    `,document.getElementById(`btn-toggle-complete`).addEventListener(`click`,()=>{o.completed=!o.completed,n(a),r(o.completed?`Đã đánh dấu hoàn thành!`:`Đã bỏ đánh dấu hoàn thành.`,`success`),c()}),s.querySelectorAll(`.poll-opt-btn`).forEach(e=>{e.addEventListener(`click`,()=>{r(`Đã ghi nhận bình chọn: "${e.textContent.trim()}"`,`success`)})})}c()});