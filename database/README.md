# Dữ liệu CodeSkill (JSON + LocalStorage)

Thư mục này chứa dữ liệu JSON và lớp Mock API cho đồ án CodeSkill.

## Tệp

- `db.json`: danh sách tài khoản trường dùng cho đăng nhập và dữ liệu mẫu.
- `mockApi.js`: lớp đọc/ghi LocalStorage theo khóa `codeskill_db`, khởi tạo từ `db.json`.

## Các thực thể

`Users`, `InstructorGroups`, `InstructorGroupMembers`, `Courses`, `Chapters`, `CoursePages`, `Enrollments`, `Exercises`, `TestCases`, `Submissions`, `Reviews`.

Dữ liệu mock cho JSON-Server nằm ở `../db.json` với các thực thể: `users`, `problems`, `testCases`, `submissions`, `languages`, `topics`, `submissionResults`, `quizQuestions`.

## Đăng nhập demo

- `admin@codeskill.edu.vn` — Quản trị viên
- `anhlm@gv.edu.vn` — Giảng viên
- `han.ng@sv.edu.vn` — Sinh viên
- Mật khẩu: `Codeskill@123`

Vai trò xác định theo email: `@gv.edu.vn` là giảng viên, `@sv.edu.vn` là sinh viên, `@codeskill.edu.vn` là quản trị viên. Không có đăng ký tài khoản. Mật khẩu trong `db.json` chỉ dùng cho bản demo; bản thật phải băm mật khẩu.
