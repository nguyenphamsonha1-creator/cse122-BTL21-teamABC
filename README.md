# CodeSkill — CSE122

Hệ thống hỗ trợ giảng dạy và học tập môn Lập trình cơ bản.

## Công nghệ sử dụng

- **Build:** Vite
- **Backend:** Mock API bằng JSON-Server (`db.json`)
- **Database:** LocalStorage + `db.json`
- **Style:** Bootstrap CSS, components, script và Bootstrap Icons
- **JavaScript:** Vanilla JS
- **Giao diện:** 33 trang HTML (đủ 16 màn hình nghiệp vụ và các màn hình dùng chung)
- **Email verification:** Gmail (mô phỏng mã 6 số ở bước đăng nhập)
- **Code checking:** check50 của CS50 (mô phỏng kết quả trong trình soạn thảo)

## Chạy dự án

```bash
npm install
npm run dev
```

Lệnh `npm run dev` chạy đồng thời:

- JSON-Server tại `http://localhost:4000` (API gốc, ví dụ `/courses`, `/users`, `/problems`)
- Vite tại `http://localhost:3000` (tự chuyển `/api/...` sang JSON-Server)

Build bản tĩnh:

```bash
npm run build
npm run preview
```

## Đăng nhập demo

Mở trang web, hệ thống tự chuyển tới `login.html` nếu chưa có phiên.

| Email | Vai trò |
|---|---|
| `admin@codeskill.edu.vn` | Quản trị viên |
| `anhlm@gv.edu.vn` | Giảng viên |
| `han.ng@sv.edu.vn` | Sinh viên |

Mật khẩu chung: `Codeskill@123`. Sau khi nhập đúng email và mật khẩu, hệ thống mô phỏng gửi mã xác minh Gmail 6 số (mã demo hiển thị trên màn hình: `123456`) và yêu cầu nhập mã để hoàn tất đăng nhập.

Khi chạy hoặc nộp bài trong trình soạn thảo code, phần terminal hiển thị thêm kết quả **check50 (mô phỏng)** theo từng test-case đạt/không đạt.

Vai trò được xác định theo tên miền email: `@gv.edu.vn` là giảng viên, `@sv.edu.vn` là sinh viên, `@codeskill.edu.vn` là quản trị viên. Không có chức năng đăng ký tài khoản.

## Cấu trúc thư mục

```text
├─ *.html                 # Các trang theo vai trò và trang dùng chung
├─ db.json                # Dữ liệu mock cho JSON-Server + LocalStorage
├─ database/
│  ├─ db.json             # Dữ liệu tài khoản đăng nhập theo email trường
│  └─ mockApi.js          # Lớp đọc/ghi LocalStorage từ db.json
├─ src/
│  ├─ main.js             # Nạp Bootstrap JS và ứng dụng
│  ├─ api/                # Gọi API
│  ├─ lib/                # Phiên đăng nhập, kiểm tra dữ liệu
│  ├─ legacy/main.js      # Logic giao diện Vanilla JS
│  ├─ pages/              # Điểm vào từng trang
│  └─ styles/             # main.css (Bootstrap + icons) và base.css
├─ static/
│  ├─ css/style.css       # Điểm vào CSS dùng chung
│  └─ js/main.js          # Điểm vào JS tĩnh dùng chung
├─ public/                # Tài nguyên tĩnh (ảnh, VFX)
└─ tests/                 # Kiểm tra cấu trúc trang
```

## Dữ liệu `db.json`

Các thực thể chính: `users`, `problems`, `testCases`, `submissions`, `submissionResults`, `languages`, `topics`, `quizQuestions`. Ngoài ra có dữ liệu giao diện: `courses`, `lessons`, `enrollments`, `reviews`, `topicFeedback`.

## Kiểm tra cấu trúc trang

```bash
python -m unittest discover -s tests -v
```
