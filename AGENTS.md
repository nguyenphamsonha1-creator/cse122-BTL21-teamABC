# Codeskill project

## tech stack:

- **Build**: Vite

- **Backend**: mock api via JSON-Server

- **Database**: LocalStorage + db.json

- **Style**: Bootstrap css, components, script and icons

- **JS**: Vanilla JS

- **Email verification**: Gmail

- **Code checking**: Cs50's check50, docs: https://cs50.readthedocs.io/projects/check50/en/latest/

## Project structure:

```
  .git
  docs
  src
    api
    components
    lib
    pages                         # Script riêng của từng trang
    │ 󰌞 index.js
    │ 󰌞 login.js
    │ 󰌞 teacher-dashboard.js
    │ 󰌞 teacher-grading.js
    │ ...
  static                         # Cũ, sẽ bỏ sau khi hoàn tất tái cấu trúc
    css
  │ └  style.css
    js
      new
    │ └ 󰌞 main.js
    └ 󰌞 main.js
  tests                         # Test cũ, cần cập nhật lại để dùng Vite
   db.json
   403.html
   404.html
   forgot-password.html
   index.html
   login.html
  ...
   vite.config.js
   ★ AGENTS.md
   .gitignore
  󰂺 README.md
   package-lock.json
   package.json
```

## Pages design:

Read files in 'docs/'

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
 hoặc một nhánh cậntạo (có thể  chung) u được ả
     <Mô tả các thay đổi chính trong branch>

     ## Kết quả đạt được:

     <Kết quả kiểm tra thực tế sau khi thay đổi>

     Closes #<issue-number> <!-- nếu có issue liên kết -->
     ```

6. **Xử lý conflict, Merge & Dọn nhánh**:
   - Nếu `Restructure` có cập nhật mới gây conflict trên PR, rebase lên `origin/Restructure`, giải quyết conflict, chạy lại test/build rồi push bằng `git push --force-with-lease`.
   - Sau khi PR được review, sạch conflict và pass kiểm tra, tiến hành merge vào nhánh đích và xóa nhánh đã merge (`git branch -d <branch-name>` và xóa nhánh remote).
