import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{n as e,o as t,t as n}from"./studentLayout-D2A1YX61.js";var r=`today`;function i(e){return r===`today`?!!e.isToday:r!==`completed`||!!e.completed}function a(e){let t={"Thông báo":`text-bg-primary`,Lịch:`text-bg-info`,"Công việc":`text-bg-warning`,"Bình chọn":`text-bg-success`}[e.type]||`text-bg-secondary`;return`
    <div class="col-md-6">
      <div class="card cs-theme-card cs-card-hover border rounded-4 h-100 ann-card ${e.read?``:`border-primary border-opacity-50`}" data-id="${e.id}">
        <div class="card-body p-3">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <div>
              <span class="badge ${t} me-1">${e.type}</span>
              ${e.read?``:`<span class="badge text-bg-danger">Mới</span>`}
              ${e.completed?`<span class="badge text-bg-success-subtle text-success-emphasis"><i class="bi bi-check2"></i> Xong</span>`:``}
            </div>
            <small class="text-muted">${e.createdAt}</small>
          </div>
          <h3 class="h6 fw-bold mb-1">${e.title}</h3>
          <div class="small text-muted mb-2">
            <i class="bi bi-person me-1"></i>${e.author}
            ${e.className?` · <span class="fw-semibold">${e.className}</span>`:``}
          </div>
          <p class="small text-muted mb-2">${e.excerpt}</p>
          <div class="small">
            <span class="text-muted">Hạn:</span>
            <strong class="${e.deadline===`Không có hạn`?`text-muted`:`text-danger`}">${e.deadline||`Không có hạn`}</strong>
          </div>
        </div>
      </div>
    </div>
  `}function o(){let n=t(),r=new Set(n.classes.filter(e=>e.enrolled).map(e=>e.id)),o=n.announcements.filter(e=>e.category===`school`&&i(e)).sort((e,t)=>t.createdAt.localeCompare(e.createdAt)),s=document.getElementById(`school-announcements`);s.innerHTML=o.length?o.map(a).join(``):`<div class="col-12"><div class="alert alert-light border small mb-0">Không có thông báo trường học phù hợp bộ lọc.</div></div>`;let c=n.announcements.filter(e=>e.category===`class`&&r.has(e.classId)&&i(e)).sort((e,t)=>t.createdAt.localeCompare(e.createdAt)),l=new Map;for(let e of c)l.has(e.className)||l.set(e.className,[]),l.get(e.className).push(e);let u=document.getElementById(`class-announcements`);u.innerHTML=l.size===0?`<div class="alert alert-light border small mb-0">Không có thông báo lớp học phù hợp bộ lọc.</div>`:Array.from(l.entries()).map(([e,t])=>`
        <div>
          <h3 class="h6 fw-bold mb-2 text-primary">${e}</h3>
          <div class="row g-3">${t.map(a).join(``)}</div>
        </div>`).join(``),document.querySelectorAll(`.ann-card`).forEach(t=>{t.addEventListener(`click`,()=>{e(`/api/student/verify-announcement`,{id:t.dataset.id})})})}document.addEventListener(`DOMContentLoaded`,async()=>{await n(`announcements`),document.querySelectorAll(`[data-filter]`).forEach(e=>{e.addEventListener(`click`,()=>{r=e.dataset.filter,document.querySelectorAll(`[data-filter]`).forEach(t=>{t.className=t===e?`btn btn-primary active`:`btn btn-outline-primary`}),o()})}),o()});