import"./modulepreload-polyfill-P2Xu9kJm.js";/* empty css              */import{s as e,t}from"./studentLayout-D2A1YX61.js";await t(``);var n=e();document.getElementById(`profile-card`).innerHTML=`
      <div class="row g-3">
        <div class="col-sm-6"><div class="small text-muted">Họ và tên</div><div class="fw-bold">${n.name}</div></div>
        <div class="col-sm-6"><div class="small text-muted">Mã sinh viên</div><div class="fw-bold">${n.studentCode||`SV24001`}</div></div>
        <div class="col-sm-6"><div class="small text-muted">Email trường cấp</div><div class="fw-semibold">${n.email}</div></div>
        <div class="col-sm-6"><div class="small text-muted">Lớp chuyên ngành</div><div class="fw-semibold">${n.majorClass}</div></div>
        <div class="col-sm-6"><div class="small text-muted">GitHub</div><div>${n.githubLinked?`<span class="badge text-bg-success">@${n.githubUsername}</span>`:`<span class="badge text-bg-warning">Chưa liên kết</span>`}</div></div>
        <div class="col-sm-6"><div class="small text-muted">Điểm tích lũy</div><div class="fw-bold text-primary">${n.xp} XP · ${n.streak} ngày streak</div></div>
      </div>
    `;