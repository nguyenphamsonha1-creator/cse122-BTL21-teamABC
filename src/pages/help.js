import { renderNavbar } from "../components/navbar.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";

const GUIDE_SECTIONS = [
  {
    id: "guide-courses",
    title: "1. Chọn lớp học",
    body: "Vào mục “Chọn lớp” để chọn lớp bạn đang học. Sau khi chọn, các trang Hôm nay, Giáo trình, Bài tập, Trắc nghiệm và Luyện tập đều theo lớp này cho đến khi bạn đổi lớp.",
    links: [{ href: "student-courses.html", label: "Chọn lớp" }],
  },
  {
    id: "guide-today",
    title: "2. Trang “Hôm nay”",
    body: "Mục đầu tiên trong menu sinh viên. Trang có 3 khung: bài tập phải làm mà bạn chưa nộp, bài phải đọc và bài kiểm tra chương phải làm. Bấm vào từng mục để đi thẳng tới nơi cần làm.",
    links: [{ href: "student-today.html", label: "Hôm nay" }],
  },
  {
    id: "guide-lessons",
    title: "3. Bài giảng & Lộ trình",
    body: "Chọn “Giáo trình” để xem các chương của lớp đang học. Trong bài giảng, bạn có thể chạy thử code ví dụ, xem giải thích từng dòng, kéo thả các bước ở phòng thí nghiệm và đánh dấu đã đọc.",
    links: [
      { href: "student-learning-path.html", label: "Lộ trình" },
      { href: "student-code-explain.html", label: "Bài giảng tương tác" },
    ],
  },
  {
    id: "guide-practice",
    title: "4. Luyện tập & làm bài tập",
    body: "Vào mục “Luyện tập” → “Danh sách bài tập”, tìm và lọc bài theo độ khó, ngôn ngữ. Bấm “Mở trên IDE” để soạn code. Trong IDE, bấm “Chạy thử” để xem kết quả trong terminal, rồi bấm “Nộp bài” để lưu kết quả.",
    links: [
      { href: "student-problem-list.html", label: "Danh sách bài tập" },
      { href: "student-code-editor.html", label: "IDE" },
      { href: "student-test-result.html", label: "Kết quả test" },
    ],
  },
  {
    id: "guide-quiz",
    title: "5. Trắc nghiệm chương",
    body: "Vào mục “Trắc nghiệm” để làm bài kiểm tra nhanh từng chương. Kết quả và điểm số được lưu lại theo từng chương. Bạn có thể làm lại bất cứ lúc nào.",
    links: [{ href: "student-quiz.html", label: "Trắc nghiệm" }],
  },
  {
    id: "guide-attendance",
    title: "6. Điểm danh",
    body: "Khi giảng viên mở phiên, vào mục “Điểm danh”, nhập mã 6 ký tự và bấm “Xác nhận điểm danh” trước giờ kết thúc. Lịch sử điểm danh hiển thị bên cạnh.",
    links: [{ href: "student-attendance.html", label: "Điểm danh" }],
  },
  {
    id: "guide-game",
    title: "7. Trò chơi ôn luyện & chuỗi học",
    body: "Mục “Trò chơi ôn luyện” giúp bạn ôn nhanh 5 câu ngẫu nhiên, mỗi câu đúng nhận XP. Học đều mỗi ngày để tăng chuỗi học (streak) trong trang Hôm nay.",
    links: [{ href: "student-game.html", label: "Trò chơi ôn luyện" }],
  },
];

function render() {
  const root = document.getElementById("page-root");
  if (!root) return;
  root.innerHTML = `
    <section class="bg-body border border-subtle rounded-9 p-7">
      <p class="text-xs fw-bold fg-primary text-uppercase cs-tracking-wider">Hướng dẫn sử dụng</p>
      <h1 class="text-2xl cs-fw-800 fg-body mt-2">CodeSkill · Hướng dẫn cho sinh viên</h1>
      <p class="text-sm fg-3 mt-2">Các bước cơ bản để học, làm bài và điểm danh trên CodeSkill.</p>
    </section>

    <section class="cs-grid-2-1">
      <div class="cs-space-y-4">
        ${GUIDE_SECTIONS.map(
          (section) => `
            <article id="${section.id}" class="bg-body border border-subtle rounded-7 p-6 cs-space-y-2">
              <h2 class="text-lg fw-bold fg-body">${escapeHtml(section.title)}</h2>
              <p class="text-sm fg-3 cs-leading-relaxed">${escapeHtml(section.body)}</p>
              <div class="d-flex flex-wrap gap-3 pt-2">
                ${section.links
                  .map(
                    (link) =>
                      `<a href="${link.href}" class="px-4 py-2 rounded border cs-border-gray-300 text-xs fw-semibold fg-primary cs-hover-bg-gray-050">${escapeHtml(link.label)}</a>`,
                  )
                  .join("")}
              </div>
            </article>
          `,
        ).join("")}
      </div>

      <aside class="cs-help-toc bg-body border border-subtle rounded-7 p-4">
        <p class="text-xs fw-bold fg-4 text-uppercase px-2 mb-2">Mục lục</p>
        ${GUIDE_SECTIONS.map(
          (section) =>
            `<a href="#${section.id}">${escapeHtml(section.title)}</a>`,
        ).join("")}
      </aside>
    </section>
  `;
}

function bindEvents() {
  bindRoleAndLogoutEvents("student");
}

function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "help.html");
  render();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
