# cse122-BTL21-teamABC

## CodeSkill — LMS nhập môn lập trình

Bản demo frontend gồm các trang HTML riêng theo danh sách màn hình trong `docs/screen-list.md`.

### Chạy thử

Cài đặt phụ thuộc và chạy Vite dev server:

```bash
npm ci
npm run dev
```

Mở http://localhost:5173 trong trình duyệt.

Chạy mock API với JSON-Server (cổng `3000`, được proxy qua `/api` trong `vite.config.js`):

```bash
npm run api
```

Kiểm tra cấu trúc trang, build và chạy bản production:

```bash
npm test
npm run build
npm run preview
```

### Cấu trúc giao diện

- Các trang theo vai trò nằm ở thư mục gốc, dùng đúng tên trong `docs/screen-list.md`.
- CSS dùng chung: `src/styles/style.css`.
- Dữ liệu demo LocalStorage và lưu trữ: `src/lib/db.js` (cùng các module dùng chung trong `src/lib/` và `src/components/`).
- Script riêng của từng trang: `src/pages/<tên-trang>.js`.
- Kiểm tra cấu trúc trang với Vitest: `tests/pages.test.js` (`npm test`).

Đây là frontend demo; đăng nhập, chấm bài và CRUD sử dụng dữ liệu mẫu trong trình duyệt.
