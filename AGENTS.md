# Codeskill project

## Tech stack

- **Build & Test**: Vite (`^8.4.2`) + Vitest (`^5.1.2`)
- **Backend (mock)**: JSON-Server (Vite dev server proxy `/api` -> `http://localhost:3000`)
- **Database**: `localStorage` (`codeskill_db_v1`, `codeskill_session_v1`) + `db.json`
- **Style**: Bootstrap CSS (`^6.0.0-alpha.2`), custom utilities & `@layer reboot` trong `src/styles/style.css`, Google Fonts (`Inter`, `Fira Code`), Lucide Icons (CDN)
- **JS**: Vanilla JS (ES Modules, `"type": "module"`)
- **Email verification**: Gmail
- **Code checking**: CS50's check50, docs: https://cs50.readthedocs.io/projects/check50/en/latest/

## Project structure

```text
.agents/skills/git-workflow/  # Skill quy trình Git cho AI
docs/                         # Tài liệu đề xuất, danh sách màn hình, phân công & design
src/
  components/                 # Component dùng chung (navbar.js, toast.js, dashboard-cards.js)
  lib/                        # Tiện ích cốt lõi (auth.js, db.js, session.js, ui.js)
  pages/                      # Script riêng cho từng trang (25 file tương ứng 25 trang HTML)
  styles/
    style.css                 # Bootstrap 6 + fonts + shared layout helpers & reboot layer
tests/
  pages.test.js               # Vitest kiểm tra cấu trúc 25 trang HTML và tài nguyên Vite
*.html                        # 25 trang HTML ở thư mục gốc (16 màn hình vai trò + 9 trang dùng chung)
db.json                       # Dữ liệu mẫu mặc định
vite.config.js                # Cấu hình multi-page input & proxy /api -> localhost:3000
package.json                  # Scripts & dependencies (Vite, Vitest, Bootstrap)
AGENTS.md                     # Hướng dẫn & quy chuẩn dự án cho AI/contributor
README.md                     # Hướng dẫn chạy nhanh
```

## Development & Testing Commands

```bash
npm install      # Cài đặt dependencies
npm run dev      # Chạy Vite dev server (proxy /api -> http://localhost:3000)
npm test         # Chạy Vitest (tests/pages.test.js)
npm run build    # Build multi-page production ra dist/
npm run preview  # Xem trước bản build production
```

- `vite.config.js` tự động gom toàn bộ file `*.html` ở thư mục gốc làm entry points cho `build.rolldownOptions.input`.
- `npm test` chạy `vitest run` kiểm tra tồn tại và quy chuẩn tài nguyên của cả 25 trang HTML.

## Pages design

Đọc chi tiết trong `docs/`:
- `docs/screen-list.md`: Bảng kiểm kê **16 màn hình cốt lõi** theo 4 vai trò (Khách: 3, Sinh viên: 5, Giảng viên: 5, Quản trị viên: 3) và **9 trang dùng chung** (`index`, `login`, `register`, `forgot-password`, `profile`, `settings`, `notifications`, `403`, `404`).
- `docs/project-proposal.md`: Ngữ cảnh, hành trình người dùng, dữ liệu giả lập (`db.json`) và checklist MVP.
- `docs/team-assignment.md`: Phân công màn hình và trách nhiệm chéo giữa các thành viên.
- `docs/design/`: Tài liệu thiết kế giao diện (Figma link và đặc tả).

## Architecture & Coding Conventions

- **Quy chuẩn trang HTML (được kiểm tra bởi `tests/pages.test.js`)**:
  - Mỗi trang `<stem>.html` phải có `<body data-screen="<stem>">`.
  - Nhúng stylesheet dùng chung `<link rel="stylesheet" href="src/styles/style.css">` và module script `<script type="module" src="src/pages/<stem>.js">`.
  - Không viết inline `<style>` hoặc inline `<script>` trong HTML.
  - Các trang auth/error (`index`, `login`, `register`, `forgot-password`, `403`, `404`) không được chứa `#navbar` hay handler inline `quickSwitchRole`/`logout`.
- **Module dùng chung (`src/lib/` & `src/components/`)**:
  - `src/lib/db.js`: Khởi tạo dữ liệu từ `db.json`, đồng bộ với `localStorage` qua key `codeskill_db_v1` (`db`, `DEFAULT_DB`, `saveDB()`).
  - `src/lib/auth.js`: Chuyển vai trò demo và đăng xuất (`quickSwitchRole()`, `logout()`, `DASHBOARD_ROUTES`, `ACTIVE_ROLE_KEY`).
  - `src/lib/session.js`: Lưu/đọc trạng thái phiên làm việc `codeskill_session_v1` (`loadSession()`, `saveSession()`).
  - `src/lib/ui.js`: `escapeHtml()` để chống XSS khi render template, `safeCreateIcons()` và `initIconsOnReady()` cho Lucide icons.
  - `src/components/`: `navbar.js` (`NAV_ROUTES`), `toast.js` (`showToast()`), `dashboard-cards.js` (`renderLessonCard()`).
- **Styling (`src/styles/style.css`)**:
  - Import Bootstrap 6 (`:root { color-scheme: light; }`), font `Inter` & `Fira Code`, helper layout (`.page-shell`, `.page-error`, `.code-editor`) và reset trong `@layer reboot`.

## Git workflow

- **Ngôn ngữ**:
  - Tên branch, commit type/scope, tên biến/file: **English**
  - Nội dung issue, commit description, PR description: **Vietnamese**

- **Các nhánh chính**:
  - `main`: nhánh chính (default branch).
  - `Restructure`: nhánh tích hợp cho giai đoạn tái cấu trúc (các PR refactor merge vào nhánh này trước khi đưa lên `main`).

- **Lưu ý**: Trừ khi những thay đổi quá là nhỏ nhặt như là thêm vài folder vào .gitignore, sửa lỗi chính tả ... mới ghép lại thành 1 branch chung, thì luôn tạo branch riêng (có thể cả issue) cho một thay đổi có tính thống nhất

### Quy trình từng bước

1. **Tạo GitHub Issue (khuyến khích với task/bug cần theo dõi)**:
   - Nếu cần theo dõi tiến độ hoặc phân công task, tạo issue trên GitHub (`gh issue create`) để lấy `<issue-number>`.
   - Nội dung issue viết bằng tiếng Việt, gồm các mục:
     - `## Nhiệm vụ:` — liệt kê các đầu việc cần thực hiện.
     - `## Kết quả:` — tiêu chí hoàn thành (build/chạy bình thường, không lỗi logic).

2. **Tạo Branch**:
   - Cập nhật nhánh gốc mới nhất (`git checkout main && git pull origin main` hoặc một nhánh cận gốc khác nếu được bảo).
   - Tạo nhánh mới theo convention chuẩn `<type>/<short-description>` (hoặc `<type>/<issue-number>-<short-description>` nếu có issue), ví dụ: `fix/index-navbar`, `refactor/28-profile`, `feat/75-sync-milestone2-ui`.

3. **Code & Commit**:
   - Tuân thủ Conventional Commits: `<type>[optional scope]: <description>`
   - Các `<type>` thường dùng: `feat`, `refactor`, `fix`, `chore`, `docs`, `test`.
   - `[scope]` (khuyến khích): tên trang/route hoặc module (ví dụ: `refactor(login): ...`, `fix(index): ...`).
   - `<description>`: viết bằng tiếng Việt, mô tả rõ thay đổi (ví dụ: `refactor(register): Tách logic đăng ký vào src/pages/register.js`).
   - Chạy kiểm tra (`npm run test`, `npm run build` hoặc `node --check`) trước khi push.

4. **Đồng bộ (Rebase) & Push lên GitHub**:
   - Đảm bảo đã commit hết thay đổi trước khi rebase (working tree sạch).
   - Đồng bộ với nhánh đích để giữ lịch sử commit tuyến tính (linear history):
     `git fetch origin && git rebase origin/Restructure`
   - Push nhánh lên remote:
     `git push -u origin <branch-name>`
   - _(Nếu push lại nhánh PR sau khi rebase, dùng `git push --force-with-lease`, không dùng `--force`.)_

5. **Tạo Pull Request (PR)**:
   - Mở PR trên GitHub (hoặc `gh pr create --base Restructure`) merge vào `main` ( hoặc mục tiêu khác nếu được chỉ định).
   - Tiêu đề PR: viết theo chuẩn Conventional Commits, mô tả ngắn thay đổi chính kèm số issue nếu có (ví dụ: `fix(index): 2/Xóa thẻ header #navbar ẩn khỏi index.html`), không dùng tên branch làm tiêu đề.
   - Mô tả PR theo mẫu:
     ```markdown
     ## Chức năng:

     <Mô tả các thay đổi chính trong branch>

     ## Kết quả đạt được:

     <Kết quả kiểm tra thực tế sau khi thay đổi>

     Closes #<issue-number> <!-- nếu có issue liên kết -->
     ```
6. **Xử lý conflict, Merge & Dọn nhánh**:
   - Nếu `Restructure` có cập nhật mới gây conflict trên PR, rebase lên `origin/Restructure`, giải quyết conflict, chạy lại test/build rồi push bằng `git push --force-with-lease`.
   - Sau khi PR được review, sạch conflict và pass kiểm tra, tiến hành merge vào nhánh đích và xóa nhánh đã merge (`git branch -d <branch-name>` và xóa nhánh remote).
