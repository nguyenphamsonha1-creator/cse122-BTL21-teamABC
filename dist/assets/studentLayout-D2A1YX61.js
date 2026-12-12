import{n as e,t}from"./toast-D97ABJyE.js";import{t as n}from"./db-Dpnr9pK-.js";var r=`codeskill_student_demo_v1`,i=`codeskill_ui_config_v1`,a=`codeskill_codespace_fs_v1`,o=[`default`,`blossom`,`midnight`,`forest`],s={theme:`default`,editorFontSize:14,configPyContent:`# config.py — Neovim-style UI customization API
# Thay đổi và nhấn "Chạy config.py" hoặc gõ "python config.py" trong terminal

code_editor.font_size = 14
# all.theme.list -> ['default', 'blossom', 'midnight', 'forest']
all.theme.set = 'default'
`};function c(e){let t=(e||`nguyen_minh_khoa`).toLowerCase().normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).replace(/[^a-z0-9]+/g,`_`).replace(/^_|_$/g,``);return{rootName:t,cwd:t,folders:[t,`${t}/cs101`,`${t}/hello-codeskill`],files:{[`${t}/config.py`]:s.configPyContent,[`${t}/hello-codeskill/problem.md`]:`# Làm quen Code Space & Check50

In ra dòng chữ \`Hello, CodeSkill!\` bằng Python.

Ví dụ:
\`\`\`python
print("Hello, CodeSkill!")
\`\`\`
`,[`${t}/hello-codeskill/main.py`]:`print("Hello, CodeSkill!")
`,[`${t}/cs101/hello.cpp`]:`#include <iostream>
using namespace std;

int main() {
    cout << "Hello CS101!" << endl;
    return 0;
}
`}}}function l(){try{let e=localStorage.getItem(r);if(e)return JSON.parse(e)}catch{}let e=structuredClone(n);return localStorage.setItem(r,JSON.stringify(e)),e}function u(e){localStorage.setItem(r,JSON.stringify(e))}function d(){return localStorage.removeItem(r),localStorage.removeItem(a),localStorage.removeItem(i),g(s),l()}function f(){let e=l();return e.users.find(e=>e.role===`student`)||e.users[0]}function p(){let e=l(),t=new Set(e.classes.filter(e=>e.enrolled).map(e=>e.id));return e.announcements.filter(e=>!e.read&&(e.category===`school`||t.has(e.classId))).length}function m(){try{let e=localStorage.getItem(i);if(e)return{...s,...JSON.parse(e)}}catch{}return{...s}}function h(e){let t={...m(),...e};return localStorage.setItem(i,JSON.stringify(t)),g(t),t}function g(e=m()){if(typeof document>`u`)return;e.theme&&e.theme!=="default"?document.body.setAttribute(`data-theme`,e.theme):document.body.removeAttribute(`data-theme`);let t=Math.min(24,Math.max(10,Number(e.editorFontSize)||14));document.documentElement.style.setProperty(`--cs-editor-font-size`,`${t}px`)}function _(){let e=f();try{let e=localStorage.getItem(a);if(e)return JSON.parse(e)}catch{}let t=c(e.name);return localStorage.setItem(a,JSON.stringify(t)),t}function v(e){localStorage.setItem(a,JSON.stringify(e))}function y(e){let t=_(),n=`${t.rootName}/${e.name}`;t.folders.includes(n)||t.folders.push(n);let r=e.language===`cpp`?`cpp`:`py`,i=`${n}/problem.md`,a=`${n}/main.${r}`;return t.files[i]=`# ${e.title}\n\n- **Lớp:** ${e.className}\n- **Độ khó:** ${e.difficulty}\n- **Hạn nộp:** ${e.deadline}\n\n## Đề bài\n${e.description}\n\n## Test mẫu\n`+e.testCases.map((e,t)=>`${t+1}. Input: \`${e.input}\` -> Expected: \`${e.expected}\``).join(`
`)+`
`,t.files[a]||(t.files[a]=e.starterCode||``),t.cwd=n,v(t),{folderPath:n,codePath:a,problemMdPath:i}}async function b(n){await e(),g();let r=f(),i=p();if(!document.querySelector(`.skip-link`)){let e=document.createElement(`a`);e.href=`#main-content`,e.className=`skip-link`,e.textContent=`Bỏ qua đến nội dung chính`,document.body.prepend(e)}let a=document.getElementById(`student-navbar`);if(a){let e=[{key:`dashboard`,label:`Dashboard`,href:`/student-dashboard.html`,icon:`bi-speedometer2`},{key:`announcements`,label:`Thông báo`,href:`/student-announcements.html`,icon:`bi-bell`,badge:i>0?i:null},{key:`assignments`,label:`Bài tập`,href:`/student-assignments.html`,icon:`bi-journal-code`},{key:`classes`,label:`Lớp`,href:`/student-classes.html`,icon:`bi-collection`},{key:`codespace`,label:`Code space`,href:`/student-codespace.html`,icon:`bi-terminal`}],o=(r.name||`SV`).split(` `).slice(-2).map(e=>e[0]).join(``).toUpperCase();a.innerHTML=`
      <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top" aria-label="Điều hướng chính">
        <div class="container-fluid px-3 px-lg-4">
          <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="/student-dashboard.html">
            <span class="cs-brand-badge">&lt;/&gt;</span>
            <span>CodeSkill</span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#studentMainNav" aria-controls="studentMainNav" aria-expanded="false" aria-label="Mở menu">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="studentMainNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
              ${e.map(e=>`
                <li class="nav-item">
                  <a class="nav-link d-flex align-items-center gap-1 ${n===e.key?`active fw-semibold text-primary`:``}" href="${e.href}">
                    <i class="bi ${e.icon}"></i>
                    <span>${e.label}</span>
                    ${e.badge?`<span class="badge rounded-pill text-bg-danger ms-1" style="font-size: 0.68rem;">${e.badge}</span>`:``}
                  </a>
                </li>`).join(``)}
              <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center gap-1" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i class="bi bi-grid"></i> Khác
                </a>
                <ul class="dropdown-menu">
                  <li><a class="dropdown-item" href="/student-guide.html"><i class="bi bi-book me-2"></i>Hướng dẫn sử dụng</a></li>
                  <li><a class="dropdown-item" href="https://cs50.readthedocs.io/projects/check50/en/latest/" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right me-2"></i>Tài liệu Check50</a></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><button class="dropdown-item text-warning" type="button" id="btn-reset-demo"><i class="bi bi-arrow-counterclockwise me-2"></i>Khôi phục dữ liệu demo</button></li>
                </ul>
              </li>
            </ul>

            <div class="dropdown">
              <button class="btn btn-light border dropdown-toggle d-flex align-items-center gap-2 rounded-pill px-3 py-1" type="button" data-bs-toggle="dropdown" aria-expanded="false">
                <span class="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center fw-bold" style="width: 28px; height: 28px; font-size: 0.75rem;">${o}</span>
                <span class="text-start lh-sm">
                  <span class="d-block small fw-semibold">${r.name}</span>
                  <span class="d-block text-muted" style="font-size: 0.68rem;">Học sinh · ${r.majorClass||`K19`}</span>
                </span>
              </button>
              <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                <li><a class="dropdown-item" href="/student-profile.html"><i class="bi bi-person me-2"></i>Không gian cá nhân</a></li>
                <li><a class="dropdown-item" href="/student-settings.html"><i class="bi bi-gear me-2"></i>Cài đặt chung</a></li>
                <li><a class="dropdown-item" href="/student-guide.html"><i class="bi bi-question-circle me-2"></i>Hướng dẫn sử dụng</a></li>
                <li><hr class="dropdown-divider"></li>
                <li><button class="dropdown-item text-danger" type="button" id="btn-logout"><i class="bi bi-box-arrow-right me-2"></i>Đăng xuất</button></li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    `,document.getElementById(`btn-reset-demo`)?.addEventListener(`click`,()=>{d(),t(`Đã khôi phục dữ liệu demo mặc định!`,`success`),setTimeout(()=>window.location.reload(),500)}),document.getElementById(`btn-logout`)?.addEventListener(`click`,()=>{localStorage.removeItem(`codeskill_active_role`),window.location.href=`/login.html`})}if(!document.getElementById(`toast`)){let e=document.createElement(`div`);e.id=`toast`,e.className=`position-fixed bottom-0 end-0 m-3 z-3 hidden bg-dark text-white px-3 py-2 rounded-3 shadow d-flex align-items-center gap-2 small`,e.innerHTML=`<i class="bi bi-info-circle text-info"></i><span id="toast-msg">Thông báo</span>`,document.body.appendChild(e)}}async function x(e,n){try{let t=await fetch(e,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify(n)}),r=await t.json();if(!t.ok||!r.ok){window.location.href=`/404.html?reason=${encodeURIComponent(r.message||`Không có quyền truy cập (404)`)}`;return}window.location.href=r.url}catch{t(`Lỗi xác thực điều hướng MSW.`,`error`)}}export{_ as a,m as c,h as d,y as i,v as l,x as n,l as o,o as r,f as s,b as t,u};