import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{n as e,o as t,s as n,t as r,u as i}from"./studentLayout-D2A1YX61.js";var a=`week`;function o(){let e=t().studentStats,r=n();document.getElementById(`welcome-title`).textContent=`Xin chào, ${r.name}!`,document.getElementById(`stat-streak`).textContent=r.streak??12,document.getElementById(`stat-xp`).textContent=r.xp??1450;let i=a===`week`,o=i?e.weeklyReadingMinutes:e.monthlyReadingMinutes,s=i?[`T2`,`T3`,`T4`,`T5`,`T6`,`T7`,`CN`]:[`Tuần 1`,`Tuần 2`,`Tuần 3`,`Tuần 4`],c=i?400:1200,l=o.reduce((e,t)=>e+t,0),u=Math.min(100,Math.round(l/c*100));document.getElementById(`reading-total-badge`).textContent=`${l} phút`,document.getElementById(`reading-progress-bar`).style.width=`${u}%`,document.getElementById(`reading-goal-text`).textContent=`Đạt ${u}% mục tiêu (${c} phút)`;let d=i?e.weeklyAssignmentsOnTime:e.monthlyAssignmentsOnTime,f=i?e.weeklyAssignmentsTotal:e.monthlyAssignmentsTotal,p=f?Math.round(d/f*100):0;document.getElementById(`assignment-ratio-badge`).textContent=`${d}/${f} bài`,document.getElementById(`assignment-progress-bar`).style.width=`${p}%`,document.getElementById(`assignment-goal-text`).textContent=`Tỷ lệ hoàn thành trước hạn: ${p}%`,document.getElementById(`chart-subtitle`).textContent=i?`Biểu đồ phút đọc bài theo ngày (1 tuần)`:`Biểu đồ phút đọc bài theo tuần (1 tháng)`;let m=Math.max(...o,1),h=document.getElementById(`reading-bar-chart`);h.innerHTML=o.map((e,t)=>`
        <div class="d-flex flex-column align-items-center flex-grow-1 h-100 justify-content-end">
          <small class="text-muted mb-1" style="font-size: 0.7rem;">${e}p</small>
          <div class="w-100 rounded-top bg-primary bg-opacity-75" style="max-width: 34px; height: ${Math.max(12,Math.round(e/m*95))}px; transition: height 0.25s ease;" title="${s[t]}: ${e} phút"></div>
          <small class="fw-semibold mt-1" style="font-size: 0.72rem;">${s[t]}</small>
        </div>
      `).join(``)}function s(){let e=t().studentStats,n=e.companionType||`plant`,r=Number(e.studyScore??82);document.getElementById(`companion-type-select`).value=n,document.getElementById(`study-score-slider`).value=r,document.getElementById(`study-score-label`).textContent=`${r}%`;let i=document.getElementById(`companion-emoji`),a=document.getElementById(`companion-status-title`),o=document.getElementById(`companion-status-desc`);i.classList.remove(`wilted`),n===`plant`?r>=70?(i.textContent=`🌳`,a.textContent=`Cây tri thức đang xanh tốt!`,o.textContent=`Bạn duy trì tiến độ đọc và làm bài rất đều đặn.`):r>=40?(i.textContent=`🌱`,a.textContent=`Cây đang lớn chậm`,o.textContent=`Hãy đọc thêm bài giảng hoặc làm 1 bài tập để tưới nước cho cây.`):(i.textContent=`🥀`,i.classList.add(`wilted`),a.textContent=`Cây đang héo úa!`,o.textContent=`Bạn đã ít học gần đây. Vào Code Space làm bài ngay nhé!`):r>=70?(i.textContent=`🦊`,a.textContent=`Cáo nhỏ rất vui vẻ & năng động!`,o.textContent=`Chuỗi học tập của bạn giúp thú cưng tràn đầy năng lượng.`):r>=40?(i.textContent=`🐶`,a.textContent=`Thú cưng đang hơi buồn ngủ`,o.textContent=`Hoàn thành thêm bài tập để chơi cùng bạn ấy nhé.`):(i.textContent=`😿`,i.classList.add(`wilted`),a.textContent=`Thú cưng đang ủ rũ!`,o.textContent=`Hãy quay lại đọc bài giảng để cổ vũ tinh thần bạn ấy.`)}function c(){let n=t(),r=new Set(n.classes.filter(e=>e.enrolled).map(e=>e.id)),i=[...n.lessons].filter(e=>e.progress>0&&(e.isPublic||r.has(e.classId))).sort((e,t)=>new Date(t.lastReadAt)-new Date(e.lastReadAt)),a=document.getElementById(`inprogress-lessons`);i.length?(a.innerHTML=i.map(e=>`
      <div class="col-md-6 col-lg-4">
        <div class="card cs-theme-card cs-card-hover border rounded-4 h-100 lesson-card" data-class-id="${e.classId}" data-name="${e.name}">
          <div class="card-body p-3 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge text-bg-primary-subtle text-primary-emphasis">${e.className}</span>
                <small class="text-muted">${new Date(e.lastReadAt).toLocaleDateString(`vi-VN`)}</small>
              </div>
              <h3 class="h6 fw-bold mb-1">${e.title}</h3>
              <p class="small text-muted mb-3">${e.summary}</p>
            </div>
            <div>
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-muted">Tiến độ đọc</span>
                <strong>${e.progress}%</strong>
              </div>
              <div class="progress" style="height: 8px;">
                <div class="progress-bar bg-primary" style="width: ${e.progress}%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>`).join(``),a.querySelectorAll(`.lesson-card`).forEach(t=>{t.addEventListener(`click`,()=>{e(`/api/student/verify-lesson`,{classId:t.dataset.classId,name:t.dataset.name})})})):a.innerHTML=`<div class="col-12"><div class="alert alert-light border">Chưa có bài giảng nào đang đọc dở.</div></div>`}function l(){let e=t().classes.filter(e=>e.isPublic&&!e.enrolled),n=document.getElementById(`recommended-classes`);n.innerHTML=e.length?e.map(e=>`
      <div class="col-md-6">
        <a href="/student-class-about.html?classId=${encodeURIComponent(e.id)}" class="text-decoration-none text-reset">
          <div class="card cs-theme-card cs-card-hover border rounded-4 overflow-hidden h-100">
            <div class="p-3 text-white" style="background: ${e.coverColor};">
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-white bg-opacity-25 text-white">${e.code}</span>
                <span class="badge bg-light text-dark">Public</span>
              </div>
              <h3 class="h6 fw-bold mt-2 mb-0">${e.name}</h3>
            </div>
            <div class="card-body p-3">
              <p class="small text-muted mb-2">${e.description}</p>
              <div class="d-flex flex-wrap gap-1">
                ${e.languages.map(e=>`<span class="badge text-bg-secondary">${e}</span>`).join(``)}
              </div>
            </div>
          </div>
        </a>
      </div>`).join(``):`<div class="col-12"><div class="alert alert-light border">Bạn đã tham gia tất cả các lớp học công khai gợi ý.</div></div>`}document.addEventListener(`DOMContentLoaded`,async()=>{await r(`dashboard`),document.getElementById(`btn-range-week`).addEventListener(`click`,e=>{a=`week`,e.target.className=`btn btn-primary active`,document.getElementById(`btn-range-month`).className=`btn btn-outline-primary`,o()}),document.getElementById(`btn-range-month`).addEventListener(`click`,e=>{a=`month`,e.target.className=`btn btn-primary active`,document.getElementById(`btn-range-week`).className=`btn btn-outline-primary`,o()}),document.getElementById(`companion-type-select`).addEventListener(`change`,e=>{let n=t();n.studentStats.companionType=e.target.value,i(n),s()}),document.getElementById(`study-score-slider`).addEventListener(`input`,e=>{let n=t();n.studentStats.studyScore=Number(e.target.value),i(n),s()}),o(),s(),c(),l()});