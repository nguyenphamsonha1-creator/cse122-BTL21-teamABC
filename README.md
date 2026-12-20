# Codeskill — LMS Lập trình Python Cơ bản

Giao diện LMS cho môn Nhập môn Lập trình Python, dùng **Vite + Bootstrap + Mock Service Worker + LocalStorage**.

## Chạy nhanh

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`.

Build bản tĩnh:

```bash
npm run build
npm run preview
```

## Đăng nhập

Không có đăng ký tài khoản. Mở `login.html`, nhập email trường và mật khẩu. Tài khoản demo lấy từ `database/db.json`; mật khẩu mặc định là `Codeskill@123`.

| Email | Vai trò |
|---|---|
| `ten@gv.edu.vn` | Giảng viên |
| `ma.so@sv.edu.vn` | Sinh viên |
| `ten@codeskill.edu.vn` | Quản trị viên |

Vai trò được suy ra từ tên miền email. Bản demo kiểm tra tên miền ở trình duyệt; bản chạy thật cần SSO/OTP với máy chủ của trường. Thanh trên cùng vẫn có ô **“Xem vai trò”** để xem nhanh các giao diện.

## Cấu trúc

```text
codeskill/
├─ index.html, login.html, ...      # 33 trang HTML
├─ db.json                          # Dữ liệu mock cho MSW
├─ vite.config.js                   # Cấu hình multi-page
├─ public/
│  ├─ mockServiceWorker.js
│  ├─ static/img/themes/
│  ├─ vfxtree/, vfx-merry/, vfx-tuyetroi/, vfx-newyeaar/
├─ src/
│  ├─ main.js                       # Entry: Bootstrap, MSW, app dùng chung
│  ├─ pages/                        # Mỗi trang HTML một module
│  ├─ legacy/main.js                # Logic giao diện hiện có
│  ├─ styles/main.css               # Bootstrap + CSS riêng
│  ├─ api/                          # client.js, auth.js
│  ├─ lib/auth.js                   # Phiên đăng nhập, vai trò từ email
│  ├─ mocks/                        # MSW browser + handlers
│  ├─ components/
│  └─ assets/themes/                # Ảnh nền chủ đề đã qua Vite
├─ database/
│  ├─ README.md
│  ├─ sql/01_schema.sql
│  ├─ sql/02_data.sql
│  ├─ sql/03_queries.sql
│  └─ report/                       # Chương 2, Chương 3, sơ đồ ER
└─ server.mjs                       # Server Node cũ, không bắt buộc cho giao diện
```

## Công nghệ

- **Vite** — dev server và build nhiều trang.
- **Bootstrap 5** — CSS/JS nền tảng; giao diện riêng vẫn giữ trong `src/styles`.
- **Mock Service Worker** — giả lập `/api/auth/csrf`, `/api/courses`, `/api/users`, `/api/topic-feedback`.
- **LocalStorage + db.json** — dữ liệu demo.
- **Zod** — đã cài để dùng cho kiểm tra dữ liệu khi mở rộng.
- **Vanilla JS** — không dùng framework.

## Kiểm tra

```bash
node --check src/legacy/main.js
npm run build
```

## Cơ sở dữ liệu

Phần CSDL tách riêng trong `database/`. Chạy lần lượt:

```bash
sqlcmd -S ".\SQLEXPRESS" -E -C -b -i database/sql/01_schema.sql
sqlcmd -S ".\SQLEXPRESS" -E -C -b -i database/sql/02_data.sql
sqlcmd -S ".\SQLEXPRESS" -E -C -b -i database/sql/03_queries.sql
```

Xem `database/README.md` để biết kết quả kiểm tra và mô tả báo cáo.

## Ghi chú

- `npm run dev` dùng MSW; nếu trình duyệt chặn service worker, giao diện vẫn chạy bằng LocalStorage.
- `server.mjs` là backend Node cũ. Giao diện mới không phụ thuộc server này.
- `dist/` là bản build tĩnh; không commit thư mục này nếu chỉ cần mã nguồn.
