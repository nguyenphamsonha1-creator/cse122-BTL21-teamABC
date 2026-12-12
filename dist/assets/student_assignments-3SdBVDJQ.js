import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{n as e,o as t,t as n}from"./studentLayout-D2A1YX61.js";var r=`incomplete`;function i(){let n=t(),i=new Set(n.classes.filter(e=>e.enrolled).map(e=>e.id)),a=n.assignments.filter(e=>e.isPublic||e.classId===`common`||i.has(e.classId)?r===`incomplete`?!e.completed:r===`completed`?!!e.completed:r!==`public`||!!(e.isPublic||e.classId===`common`):!1).sort((e,t)=>t.createdAt.localeCompare(e.createdAt)),o=new Map;for(let e of a)o.has(e.className)||o.set(e.className,[]),o.get(e.className).push(e);let s=document.getElementById(`assignments-container`);o.size===0?s.innerHTML=`<div class="alert alert-light border small">Không có bài tập nào phù hợp với bộ lọc hiện tại.</div>`:(s.innerHTML=Array.from(o.entries()).map(([e,t])=>`
      <section>
        <h2 class="h6 fw-bold text-primary mb-3">${e}</h2>
        <div class="row g-3">
          ${t.map(e=>`
            <div class="col-md-6 col-lg-4">
              <div class="card cs-theme-card cs-card-hover border rounded-4 h-100 ex-card" data-class-id="${e.classId}" data-name="${e.name}">
                <div class="card-body p-3 d-flex flex-column justify-content-between">
                  <div>
                    <div class="d-flex justify-content-between align-items-center mb-2">
                      <span class="badge ${e.completed?`text-bg-success`:`text-bg-warning`}">
                        ${e.completed?`Đã hoàn thành`:`Chưa xong`}
                      </span>
                      <span class="badge text-bg-secondary text-uppercase">${e.language}</span>
                    </div>
                    <h3 class="h6 fw-bold mb-1">${e.title}</h3>
                    <div class="small text-muted mb-2">
                      <i class="bi bi-person me-1"></i>${e.author} · ${e.createdAt}
                    </div>
                    <p class="small text-muted mb-3">${e.excerpt}</p>
                  </div>
                  <div class="d-flex justify-content-between align-items-center small border-top pt-2">
                    <span class="text-muted">Hạn: <strong class="${e.deadline===`Không có hạn`?`text-muted`:`text-danger`}">${e.deadline}</strong></span>
                    <span class="text-primary fw-semibold">Xem đề <i class="bi bi-arrow-right"></i></span>
                  </div>
                </div>
              </div>
            </div>`).join(``)}
        </div>
      </section>`).join(``),s.querySelectorAll(`.ex-card`).forEach(t=>{t.addEventListener(`click`,()=>{e(`/api/student/verify-exercise`,{classId:t.dataset.classId,name:t.dataset.name})})}))}document.addEventListener(`DOMContentLoaded`,async()=>{await n(`assignments`),document.querySelectorAll(`[data-filter]`).forEach(e=>{e.addEventListener(`click`,()=>{r=e.dataset.filter,document.querySelectorAll(`[data-filter]`).forEach(t=>{t.className=t===e?`btn btn-primary active`:`btn btn-outline-primary`}),i()})}),i()});