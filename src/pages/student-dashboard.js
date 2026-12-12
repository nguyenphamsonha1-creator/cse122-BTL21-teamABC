import { initStudentPage, verifyAndNavigate } from "../components/studentLayout.js";
import { getStore, saveStore, getStudentUser } from "../api/student-store.js";

let currentRange = "week";

function renderStats() {
  const store = getStore();
  const stats = store.studentStats;
  const user = getStudentUser();

  document.getElementById("welcome-title").textContent = `Xin chào, ${user.name}!`;
  document.getElementById("stat-streak").textContent = user.streak ?? 12;
  document.getElementById("stat-xp").textContent = user.xp ?? 1450;

  const isWeek = currentRange === "week";
  const series = isWeek ? stats.weeklyReadingMinutes : stats.monthlyReadingMinutes;
  const labels = isWeek ? ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] : ["Tuần 1", "Tuần 2", "Tuần 3", "Tuần 4"];
  const goalMinutes = isWeek ? 400 : 1200;
  const totalMinutes = series.reduce((a, b) => a + b, 0);
  const readingPct = Math.min(100, Math.round((totalMinutes / goalMinutes) * 100));

  document.getElementById("reading-total-badge").textContent = `${totalMinutes} phút`;
  document.getElementById("reading-progress-bar").style.width = `${readingPct}%`;
  document.getElementById("reading-goal-text").textContent = `Đạt ${readingPct}% mục tiêu (${goalMinutes} phút)`;

  const done = isWeek ? stats.weeklyAssignmentsOnTime : stats.monthlyAssignmentsOnTime;
  const total = isWeek ? stats.weeklyAssignmentsTotal : stats.monthlyAssignmentsTotal;
  const assignPct = total ? Math.round((done / total) * 100) : 0;

  document.getElementById("assignment-ratio-badge").textContent = `${done}/${total} bài`;
  document.getElementById("assignment-progress-bar").style.width = `${assignPct}%`;
  document.getElementById("assignment-goal-text").textContent = `Tỷ lệ hoàn thành trước hạn: ${assignPct}%`;

  document.getElementById("chart-subtitle").textContent = isWeek
    ? "Biểu đồ phút đọc bài theo ngày (1 tuần)"
    : "Biểu đồ phút đọc bài theo tuần (1 tháng)";

  const maxVal = Math.max(...series, 1);
  const chartEl = document.getElementById("reading-bar-chart");
  chartEl.innerHTML = series
    .map((val, idx) => {
      const h = Math.max(12, Math.round((val / maxVal) * 95));
      return `
        <div class="d-flex flex-column align-items-center flex-grow-1 h-100 justify-content-end">
          <small class="text-muted mb-1" style="font-size: 0.7rem;">${val}p</small>
          <div class="w-100 rounded-top bg-primary bg-opacity-75" style="max-width: 34px; height: ${h}px; transition: height 0.25s ease;" title="${labels[idx]}: ${val} phút"></div>
          <small class="fw-semibold mt-1" style="font-size: 0.72rem;">${labels[idx]}</small>
        </div>
      `;
    })
    .join("");
}

function renderCompanion() {
  const store = getStore();
  const stats = store.studentStats;
  const type = stats.companionType || "plant";
  const score = Number(stats.studyScore ?? 82);

  document.getElementById("companion-type-select").value = type;
  document.getElementById("study-score-slider").value = score;
  document.getElementById("study-score-label").textContent = `${score}%`;

  const emojiEl = document.getElementById("companion-emoji");
  const titleEl = document.getElementById("companion-status-title");
  const descEl = document.getElementById("companion-status-desc");

  emojiEl.classList.remove("wilted");

  if (type === "plant") {
    if (score >= 70) {
      emojiEl.textContent = "🌳";
      titleEl.textContent = "Cây tri thức đang xanh tốt!";
      descEl.textContent = "Bạn duy trì tiến độ đọc và làm bài rất đều đặn.";
    } else if (score >= 40) {
      emojiEl.textContent = "🌱";
      titleEl.textContent = "Cây đang lớn chậm";
      descEl.textContent = "Hãy đọc thêm bài giảng hoặc làm 1 bài tập để tưới nước cho cây.";
    } else {
      emojiEl.textContent = "🥀";
      emojiEl.classList.add("wilted");
      titleEl.textContent = "Cây đang héo úa!";
      descEl.textContent = "Bạn đã ít học gần đây. Vào Code Space làm bài ngay nhé!";
    }
  } else {
    if (score >= 70) {
      emojiEl.textContent = "🦊";
      titleEl.textContent = "Cáo nhỏ rất vui vẻ & năng động!";
      descEl.textContent = "Chuỗi học tập của bạn giúp thú cưng tràn đầy năng lượng.";
    } else if (score >= 40) {
      emojiEl.textContent = "🐶";
      titleEl.textContent = "Thú cưng đang hơi buồn ngủ";
      descEl.textContent = "Hoàn thành thêm bài tập để chơi cùng bạn ấy nhé.";
    } else {
      emojiEl.textContent = "😿";
      emojiEl.classList.add("wilted");
      titleEl.textContent = "Thú cưng đang ủ rũ!";
      descEl.textContent = "Hãy quay lại đọc bài giảng để cổ vũ tinh thần bạn ấy.";
    }
  }
}

function renderLessons() {
  const store = getStore();
  const enrolledIds = new Set(store.classes.filter((c) => c.enrolled).map((c) => c.id));
  const lessons = [...store.lessons]
    .filter((l) => l.progress > 0 && (l.isPublic || enrolledIds.has(l.classId)))
    .sort((a, b) => new Date(b.lastReadAt) - new Date(a.lastReadAt));

  const container = document.getElementById("inprogress-lessons");
  if (!lessons.length) {
    container.innerHTML = `<div class="col-12"><div class="alert alert-light border">Chưa có bài giảng nào đang đọc dở.</div></div>`;
    return;
  }

  container.innerHTML = lessons
    .map(
      (l) => `
      <div class="col-md-6 col-lg-4">
        <div class="card cs-theme-card cs-card-hover border rounded-4 h-100 lesson-card" data-class-id="${l.classId}" data-name="${l.name}">
          <div class="card-body p-3 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex justify-content-between align-items-center mb-2">
                <span class="badge text-bg-primary-subtle text-primary-emphasis">${l.className}</span>
                <small class="text-muted">${new Date(l.lastReadAt).toLocaleDateString("vi-VN")}</small>
              </div>
              <h3 class="h6 fw-bold mb-1">${l.title}</h3>
              <p class="small text-muted mb-3">${l.summary}</p>
            </div>
            <div>
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-muted">Tiến độ đọc</span>
                <strong>${l.progress}%</strong>
              </div>
              <div class="progress" style="height: 8px;">
                <div class="progress-bar bg-primary" style="width: ${l.progress}%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>`
    )
    .join("");

  container.querySelectorAll(".lesson-card").forEach((card) => {
    card.addEventListener("click", () => {
      verifyAndNavigate("/api/student/verify-lesson", {
        classId: card.dataset.classId,
        name: card.dataset.name,
      });
    });
  });
}

function renderRecommendedClasses() {
  const store = getStore();
  const recommended = store.classes.filter((c) => c.isPublic && !c.enrolled);
  const container = document.getElementById("recommended-classes");

  if (!recommended.length) {
    container.innerHTML = `<div class="col-12"><div class="alert alert-light border">Bạn đã tham gia tất cả các lớp học công khai gợi ý.</div></div>`;
    return;
  }

  container.innerHTML = recommended
    .map(
      (c) => `
      <div class="col-md-6">
        <a href="/student-class-about.html?classId=${encodeURIComponent(c.id)}" class="text-decoration-none text-reset">
          <div class="card cs-theme-card cs-card-hover border rounded-4 overflow-hidden h-100">
            <div class="p-3 text-white" style="background: ${c.coverColor};">
              <div class="d-flex justify-content-between align-items-center">
                <span class="badge bg-white bg-opacity-25 text-white">${c.code}</span>
                <span class="badge bg-light text-dark">Public</span>
              </div>
              <h3 class="h6 fw-bold mt-2 mb-0">${c.name}</h3>
            </div>
            <div class="card-body p-3">
              <p class="small text-muted mb-2">${c.description}</p>
              <div class="d-flex flex-wrap gap-1">
                ${c.languages.map((lang) => `<span class="badge text-bg-secondary">${lang}</span>`).join("")}
              </div>
            </div>
          </div>
        </a>
      </div>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("dashboard");

  document.getElementById("btn-range-week").addEventListener("click", (e) => {
    currentRange = "week";
    e.target.className = "btn btn-primary active";
    document.getElementById("btn-range-month").className = "btn btn-outline-primary";
    renderStats();
  });

  document.getElementById("btn-range-month").addEventListener("click", (e) => {
    currentRange = "month";
    e.target.className = "btn btn-primary active";
    document.getElementById("btn-range-week").className = "btn btn-outline-primary";
    renderStats();
  });

  document.getElementById("companion-type-select").addEventListener("change", (e) => {
    const store = getStore();
    store.studentStats.companionType = e.target.value;
    saveStore(store);
    renderCompanion();
  });

  document.getElementById("study-score-slider").addEventListener("input", (e) => {
    const store = getStore();
    store.studentStats.studyScore = Number(e.target.value);
    saveStore(store);
    renderCompanion();
  });

  renderStats();
  renderCompanion();
  renderLessons();
  renderRecommendedClasses();
});
