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

Kiểm tra cấu trúc trang, build và chạy bản production:

```bash
npm test
npm run build
npm run preview
```


### Chạy mã trong IDE

- **Chạy thử** chạy mã Python hoặc C++ với dữ liệu trong ô stdin và hiển thị stdout, stderr ở Terminal / Output. **Chạy bộ test** dùng đầu vào của từng test, so sánh stdout với kết quả mong đợi và lưu kết quả chấm.
- Sandbox dùng WebAssembly/WASI trong Web Worker. Mã chạy với stdin, stdout và stderr, không được cấp thư mục máy chủ hay API trình duyệt. Giới hạn chạy là 4 giây và 8 KiB output mỗi lượt.
- Python dùng MicroPython WASI, hỗ trợ một phần thư viện chuẩn. Bản dựng và giấy phép đi kèm nằm trong thư mục `src/assets/micropython-wasi/`. Nguồn bản dựng là [micropython-wasm 0.1a2](https://pypi.org/project/micropython-wasm/0.1a2/).
- C++ dùng [browsercc](https://github.com/BertalanD/browsercc) để biên dịch C++20. Lần chạy đầu tải khoảng 95 MB tài nguyên trình biên dịch từ máy chủ phục vụ web. Trình biên dịch không bật C++ exceptions.

### Cấu trúc giao diện

- Các trang theo vai trò nằm ở thư mục gốc, dùng đúng tên trong `docs/screen-list.md`.
- CSS dùng chung: `src/styles/style.css`.
- Dữ liệu demo LocalStorage và lưu trữ: `src/lib/db.js` (cùng các module dùng chung trong `src/lib/` và `src/components/`).
- Script riêng của từng trang: `src/pages/<tên-trang>.js`.
- Kiểm tra cấu trúc trang với Vitest: `tests/pages.test.js` (`npm test`).

Đây là frontend demo; đăng nhập, chấm bài và CRUD sử dụng dữ liệu mẫu trong trình duyệt.
