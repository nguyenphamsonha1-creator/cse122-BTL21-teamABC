# cse122-BTL21-teamABC

## CodeSkill — LMS nhập môn lập trình

Bản demo frontend gồm các trang HTML riêng theo danh sách màn hình trong `docs/screen-list.md`.

### Chạy thử

Mở `index.html` hoặc chạy máy chủ tĩnh tại thư mục gốc repository:

```bash
python -m http.server 8000
```

Sau đó truy cập `http://localhost:8000`.

### Cấu trúc giao diện

- Các trang theo vai trò nằm ở thư mục gốc, dùng đúng tên trong `docs/screen-list.md`.
- CSS dùng chung: `static/css/style.css`.
- JavaScript và dữ liệu demo LocalStorage: `static/js/main.js`.
- Kiểm tra cấu trúc trang: `python -m unittest discover -s tests -v`.

Đây là frontend demo; đăng nhập, chấm bài và CRUD sử dụng dữ liệu mẫu trong trình duyệt.
