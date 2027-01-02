# Codeskill project

## Tech stack

- **Build & Test**: Vite (`^8.4.2`), Vitest (`^5.1.2`), Playwright (`^1.66.1`, E2E headless Chromium)
- **CI**: GitHub Actions (`.github/workflows/ci.yml` — chạy `npm ci`, `npm test`, `npm run build` trên `main` và PR vào `main`)
- **Backend (mock)**: JSON-Server (`npm run api` phục vụ `db.local.json` ở port `3000`; Vite dev server proxy `/api` -> `http://localhost:3000`)
- **Database**: `json-server` (`db.json` -> `db.local.json`, gọi qua `src/lib/api.js` và `src/lib/data/*`). `localStorage` chỉ lưu phiên làm việc (`codeskill_session_v1`), vai trò đang chọn (`codeskill_active_role`), bản nháp code theo user/bài và trạng thái thông báo đã đọc.
- **IDE & Code Sandbox**: Monaco Editor (`^0.58.0`), `browsercc` (`0.1.1`) + `@bjorn3/browser_wasi_shim` (`0.4.2`) / MicroPython WASI (`src/assets/micropython-wasi/`)
- **Style**: Bootstrap CSS (`^6.0.0-alpha.2`, CDN trong `src/styles/style.css`), custom utilities, Google Fonts (`Inter`, `Fira Code`), Lucide Icons (CDN)
- **JS**: Vanilla JS (ES Modules, `"type": "module"`)
- **Email verification**: Gmail
- **Code checking**: CS50's check50, docs: https://cs50.readthedocs.io/projects/check50/en/latest/

## Project structure

```text
.agents/skills/
  fix-loop/                   # Skill quy trình sửa lỗi/tính năng từng việc một + backlog
  git-workflow/               # Skill quy trình Git cho AI
.github/workflows/ci.yml      # Workflow CI (npm ci, npm test, npm run build)
docs/                         # Tài liệu đề xuất, danh sách màn hình, phân công & design
src/
  assets/                     # Tài nguyên tĩnh (ảnh bài giảng, micropython-wasi)
  components/                 # Component dùng chung:
                              #   async-state.js, layout.js, navbar.js, toast.js, dashboard-cards.js, streak-tree.js
  lib/                        # Tiện ích cốt lõi:
                              #   api.js, auth.js, session.js, ui.js,
                              #   code-drafts.js, code-sandbox.js, code-sandbox.worker.js,
                              #   bracket-check.js, paste-warning.js, submission.js,
                              #   monaco.js, monaco-vite.js, check50.js,
                              #   lessons.js, lesson-media.js, course-store.js,
                              #   learning-progress.js, practice-game.js, quiz-bank.js,
                              #   student-attendance.js
  lib/data/                   # 17 module đọc/ghi dữ liệu qua api.js (assignments, attendance,
                              #   courses, feedbacks, languages, leaderboard, lessons, notes,
                              #   notifications, questions, quiz, schedules, site-config,
                              #   submissions, test-cases, topics, users)
  pages/                      # 35 file JS (33 script tương ứng 33 trang HTML + lesson-sections.js, lesson-studio.js)
  styles/
    style.css                 # Bootstrap 6 (CDN) + fonts + data-width + topbar/sidebar + helpers
tests/
  e2e/
    navbar.test.mjs           # Playwright E2E (topbar chung, 4 cỡ data-width, mobile 375px, guard 403)
  *.test.js                   # 35 file Vitest kiểm tra cấu trúc trang, layout, API/data, auth, IDE, sandbox, bài nộp...
*.html                        # 33 trang HTML ở thư mục gốc (đã gỡ register.html ở P2.3)
db.json                       # Dữ liệu mẫu mặc định (starterCode không chứa đáp án)
vite.config.js                # Cấu hình multi-page input & proxy /api -> localhost:3000
package.json                  # Scripts & dependencies (Vite, Vitest, Playwright, Monaco, browsercc...)
AGENTS.md                     # Hướng dẫn & quy chuẩn dự án cho AI/contributor
README.md                     # Hướng dẫn chạy nhanh (ghi rõ xác thực là giả lập phía client)
```

## Development & Testing Commands

```bash
npm install      # Cài đặt dependencies
npm run api      # Chạy json-server với db.local.json tại http://localhost:3000
npm run api:reset # Khôi phục db.local.json từ db.json
npm run dev      # Chạy Vite dev server (proxy /api -> http://localhost:3000)
npm test         # Chạy Vitest (35 file unit/structure test trong tests/)
npm run build    # Build multi-page production ra dist/
npm run test:e2e # Chạy Playwright E2E (cần chạy `npm run build` trước)
npm run preview  # Xem trước bản build production
```

- `vite.config.js` tự động gom toàn bộ file `*.html` ở thư mục gốc làm entry points cho `build.rolldownOptions.input`.
- `npm test` chạy `vitest run` cho toàn bộ 35 file test trong `tests/` (layout, pages, api, data-*, db-integrity, auth, submission, code-drafts, code-sandbox, paste-warning, bracket-check, starter-code, student-nav, student-foundations, lesson-media...).
- `npm run test:e2e` chạy `node tests/e2e/navbar.test.mjs` trên bản build `dist/` bằng Playwright Chromium.

## Pages design

Hiện có **33 trang HTML** ở thư mục gốc (đã gỡ `register.html` ở P2.3, chỉ admin tạo tài khoản):

- **Khách (3)**: `visitor-problem-overview`, `visitor-problem-statements`, `visitor-topic-feedback`
- **Sinh viên (13)**: `student-dashboard`, `student-today`, `student-learning-path`, `student-lesson`, `student-courses`, `student-problem-list`, `student-code-editor`, `student-test-result`, `student-code-explain`, `student-quiz`, `student-game`, `student-attendance`, `student-notifications`
- **Giảng viên (5)**: `teacher-dashboard`, `teacher-problem-manage`, `teacher-test-case-build`, `teacher-grading`, `teacher-analysis`
- **Quản trị viên (3)**: `admin-dashboard`, `admin-user-management`, `admin-problem-config`
- **Dùng chung (9)**: `index`, `login`, `forgot-password`, `profile`, `settings`, `notifications`, `help`, `403`, `404`

Đọc chi tiết bối cảnh trong `docs/` (`screen-list.md`, `project-proposal.md`, `team-assignment.md`, `design/`).

## Architecture & Coding Conventions

- **Quy chuẩn trang HTML (được kiểm tra bởi `tests/pages.test.js` & `tests/layout.test.js`)**:
  - Mỗi trang `<stem>.html` khai báo `<html lang="vi" data-width="...">` với một trong 4 cỡ hợp lệ: `narrow` (`28rem`), `medium` (`48rem`), `wide` (`80rem`), `full` (`100%`).
  - Mỗi trang có `<body data-screen="<stem>">`.
  - Nhúng stylesheet dùng chung `<link rel="stylesheet" href="src/styles/style.css">` và module script `<script type="module" src="src/pages/<stem>.js">`.
  - Không viết inline `<style>` hoặc inline `<script>` trong HTML.
  - Các trang auth/error (`index`, `login`, `forgot-password`, `403`, `404`) không được chứa `#navbar` hay handler inline `quickSwitchRole`/`logout`.
  - Các trang có navbar chỉ đặt `<header id="navbar"></header>` rỗng; nội dung do `renderNavbar()` dựng theo khung `cs-topbar` thống nhất cho 4 vai trò (tự chuyển thành sidebar ở `<= 1199px`).
  - Các trang đã chuyển sang layout chung (từ P3.2: 3 trang admin) gọi `initLayout()` trong `boot()` và không viết `<div id="toast">` cứng trong HTML.
- **Xác thực & phân quyền (giả lập phía client — P2.1–P2.5)**:
  - Đăng nhập bằng email + mật khẩu; vai trò suy ra theo domain (`@sv.edu.vn`, `@gv.edu.vn`, `admin@edu.vn`).
  - Không có trang tự đăng ký (`register.html` đã gỡ); chỉ admin tạo tài khoản bằng email trường qua `createAccountByAdmin()`. Tài khoản bị khóa (`disabled`) không đăng nhập được.
  - Chặn trang theo vai trò bằng `requireRole([...])` — sai quyền chuyển hướng sang `403.html`, không tự gán vai trò.
  - Khi đăng nhập thật (`isRealLogin()`) hoặc xem ở vai trò khách (`role === "guest"`), topbar chỉ hiện nhãn vai trò tĩnh (`#role-badge`) thay vì `#role-switcher`.
  - Sinh viên chỉ thấy bài nộp của chính mình (`getSubmissionsForUser()`).
  - Xác thực hoàn toàn giả lập phía client (đã ghi rõ trong `README.md`).
- **IDE, bài nộp & kiểm tra code (P1.1–P1.7)**:
  - Bản nháp code lưu riêng theo từng user và từng bài (`src/lib/code-drafts.js`), không mất khi đổi bài hoặc mở IDE.
  - Bài nộp lưu đúng user đang đăng nhập, kèm code, `assignmentId`, thời gian thật (`src/lib/submission.js`).
  - Cảnh báo dán code (`src/lib/paste-warning.js`) hiện ngay khi dán; bấm "Ẩn" không xóa cờ.
  - Sandbox (`src/lib/code-sandbox.js` + `code-sandbox.worker.js`) chạy test case do giảng viên nhập trực tiếp; đã bỏ danh sách `rule` viết cứng.
  - `starterCode` trong `db.json` không chứa đáp án mẫu.
  - Kiểm tra cú pháp ngoặc (`src/lib/bracket-check.js`) kiểm tra thật, không báo sai.
- **Module dùng chung (`src/lib/` & `src/components/`)**:
  - `src/lib/api.js`: Nơi duy nhất gọi `fetch()` tới `json-server`, đọc địa chỉ gốc từ `VITE_API_URL` (mặc định `/api`). Trang và component không import `api.js` trực tiếp mà gọi qua các module trong `src/lib/data/` (`src/lib/db.js` và `hydrateDB()` đã được gỡ ở P4.10).
  - `src/lib/data/*`: 17 module thực thể đọc/ghi dữ liệu qua `api.js`, không fallback về dữ liệu cũ khi API lỗi.
  - `src/components/async-state.js`: Khung trạng thái tải / rỗng / lỗi (kèm nút thử lại) dùng chung cho các màn hình gọi API.
  - `src/lib/auth.js`: `ACTIVE_ROLE_KEY`, `DASHBOARD_ROUTES`, `roleFromEmailDomain()`, `authenticateUser()`, `createAccountByAdmin()`, `getCurrentRole()`, `isRealLogin()`, `requireRole()`, `studentLandingRoute()`, `quickSwitchRole()`, `logout()`, `bindRoleAndLogoutEvents()`, `getRoleLabel()`.
  - `src/lib/session.js`: Lưu/đọc phiên làm việc `SESSION_STORAGE_KEY` (`codeskill_session_v1`), `loadSession()`, `saveSession()`.
  - `src/lib/ui.js`: `escapeHtml()` chống XSS, `safeCreateIcons()` và `initIconsOnReady()` cho Lucide icons.
  - `src/components/layout.js`: `PAGE_WIDTHS`, `warnIfUnknownWidth()`, `initLayout()` (áp `data-width` lên `<html>`, tự chèn `#toast`/`#toast-msg`).
  - `src/components/navbar.js`: `NAV_ROUTES`, `STUDENT_MENU`, `STUDENT_MORE_MENU`, `renderNavbar()`, `buildStudentNav()`, `buildStudentMoreMenu()`, `initLecturerNavigation()`.
  - `src/components/toast.js`: `showToast(msg)`.
  - `src/components/dashboard-cards.js`: render thẻ bài học, bài tập, lịch học.
- **Styling (`src/styles/style.css`)**:
  - Import Bootstrap 6 (`:root { color-scheme: light; }`), font `Inter` & `Fira Code`, luật `html[data-width="..."]`, topbar/sidebar responsive (`cs-topbar`, breakpoint `1199px`), helper layout (`.page-shell`, `.page-error`, `.code-editor`).

## Git workflow

- **Ngôn ngữ**:
  - Tên branch, commit type/scope, tên biến/file: **English**
  - Nội dung issue, commit description, PR description: **Vietnamese**
- **Nhánh chính**: `main` (default branch, có CI GitHub Actions).
- **Quy tắc chung**:
  - Mỗi việc một issue, một nhánh từ `main`, một PR.
  - **Không dồn mọi thứ vào 1 commit**: tách thành các commit nhỏ theo Conventional Commits (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`).
  - Rebase lên `origin/main` trước khi push (`git push --force-with-lease` khi phải force sau rebase, không dùng `--force`).
  - Không merge, push `main`, xóa nhánh khi chưa được người dùng duyệt.
  - Chi tiết quy trình từng bước, mẫu kế hoạch, mẫu PR và backlog xem tại `.agents/skills/fix-loop/SKILL.md`.

## Lưu ý

Mọi việc sửa hoặc thêm tính năng phải theo skill `fix-loop`.
