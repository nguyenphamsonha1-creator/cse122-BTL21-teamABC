import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{n as e,o as t,t as n}from"./studentLayout-D2A1YX61.js";import{t as r}from"./toast-D97ABJyE.js";document.addEventListener(`DOMContentLoaded`,async()=>{await n(`classes`);let i=new URLSearchParams(window.location.search).get(`classId`);function a(){let n=t(),o=n.classes.find(e=>e.id===i);if(!o){window.location.replace(`/404.html?reason=Kh%C3%B4ng%20t%C3%ACm%20th%E1%BA%A5y%20l%E1%BB%9Bp%20h%E1%BB%8Dc`);return}let s=n.lessons.filter(e=>e.classId===o.id),c=n.assignments.filter(e=>e.classId===o.id),l=document.getElementById(`class-about-root`);l.innerHTML=`
      <div class="card cs-theme-card border shadow-sm rounded-4 overflow-hidden mb-4">
        <div class="p-4 p-md-5 text-white" style="background: ${o.coverColor};">
          <div class="d-flex flex-wrap justify-content-between align-items-start gap-3">
            <div>
              <span class="badge bg-white bg-opacity-25 text-white mb-2">${o.code}</span>
              <h1 class="h3 fw-bold mb-1">${o.name}</h1>
              <div class="small text-white-50">Giảng viên: ${o.teacherName} · ${o.schedule}</div>
            </div>
            <div>
              ${o.enrolled?`<span class="badge bg-success fs-6 px-3 py-2"><i class="bi bi-check-circle me-1"></i>Đã tham gia</span>`:o.pendingRequest?`<button class="btn btn-warning fw-semibold" disabled><i class="bi bi-hourglass-split me-1"></i>Đã gửi yêu cầu</button>`:`<button id="btn-join-class" class="btn btn-light fw-semibold"><i class="bi bi-plus-circle me-1"></i>${o.isPublic?`Tham gia lớp (Public)`:`Gửi yêu cầu tham gia lớp`}</button>`}
            </div>
          </div>
        </div>
        <div class="card-body p-4">
          <h2 class="h6 fw-bold">Giới thiệu lớp học</h2>
          <p class="text-muted mb-3">${o.description}</p>
          <div class="d-flex flex-wrap gap-2">
            <span class="small text-muted me-1">Ngôn ngữ chính:</span>
            ${o.languages.map(e=>`<span class="badge text-bg-secondary">${e}</span>`).join(``)}
          </div>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-md-6">
          <div class="card cs-theme-card border rounded-4 h-100">
            <div class="card-body p-4">
              <h2 class="h6 fw-bold mb-3"><i class="bi bi-book me-2 text-primary"></i>Bài giảng (${s.length})</h2>
              ${s.length?`<div class="list-group list-group-flush">
                      ${s.map(e=>`
                        <button type="button" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center lesson-link" data-class-id="${e.classId}" data-name="${e.name}">
                          <span>${e.title}</span>
                          <span class="badge text-bg-light border">${e.isPublic?`Public`:`Lớp`}</span>
                        </button>`).join(``)}
                    </div>`:`<p class="small text-muted mb-0">Chưa có bài giảng.</p>`}
            </div>
          </div>
        </div>
        <div class="col-md-6">
          <div class="card cs-theme-card border rounded-4 h-100">
            <div class="card-body p-4">
              <h2 class="h6 fw-bold mb-3"><i class="bi bi-journal-code me-2 text-success"></i>Bài tập (${c.length})</h2>
              ${c.length?`<div class="list-group list-group-flush">
                      ${c.map(e=>`
                        <button type="button" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center ex-link" data-class-id="${e.classId}" data-name="${e.name}">
                          <span>${e.title}</span>
                          <span class="badge text-bg-secondary text-uppercase">${e.language}</span>
                        </button>`).join(``)}
                    </div>`:`<p class="small text-muted mb-0">Chưa có bài tập.</p>`}
            </div>
          </div>
        </div>
      </div>
    `,document.getElementById(`btn-join-class`)?.addEventListener(`click`,async()=>{let e=await(await fetch(`/api/student/class/join`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({classId:o.id})})).json();r(e.message||`Thành công!`,`success`),a()}),l.querySelectorAll(`.lesson-link`).forEach(t=>{t.addEventListener(`click`,()=>{e(`/api/student/verify-lesson`,{classId:t.dataset.classId,name:t.dataset.name})})}),l.querySelectorAll(`.ex-link`).forEach(t=>{t.addEventListener(`click`,()=>{e(`/api/student/verify-exercise`,{classId:t.dataset.classId,name:t.dataset.name})})})}a()});