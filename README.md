# cse122-BTL21-teamABC

## CodeSkill — LMS nhập môn lập trình

Bản demo frontend gồm các trang HTML riêng theo danh sách màn hình trong `docs/screen-list.md`.

### Chạy thử

Chạy các lệnh sau tại thư mục gốc repository:

```bash
npm ci
npm run dev
```

Sau đó truy cập `http://localhost:5173`.

### Cấu trúc giao diện

- Các trang theo vai trò nằm ở thư mục gốc, dùng đúng tên trong `docs/screen-list.md`.
- CSS dùng chung: `src/styles/style.css`.
- JavaScript và dữ liệu demo LocalStorage: `src/pages/` và `src/lib/db.js`.
- Kiểm tra cấu trúc trang: `npm test`.

Đây là frontend demo; đăng nhập, chấm bài và CRUD sử dụng dữ liệu mẫu trong trình duyệt.
