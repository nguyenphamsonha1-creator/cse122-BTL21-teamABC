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

### Quy trình nhúng Monaco Editor

CodeSkill dùng Vite để đóng gói Monaco Editor và Bootstrap để bố trí trang IDE.

#### 1. Cài đặt Monaco Editor

Khi tích hợp vào dự án Vite lần đầu, chạy `npm install monaco-editor`. Với nhánh này, chạy `npm ci` để dùng đúng phiên bản trong lockfile.

#### 2. Tạo vùng hiển thị trong HTML

Trong [`student-code-editor.html`](student-code-editor.html), đặt `#monaco-editor` bên trong khung có chiều cao tối thiểu để editor đo được kích thước.

```html
<div id="editor-container" class="position-relative flex-grow-1 cs-min-h-290">
  <div id="monaco-editor" class="position-absolute top-0 bottom-0 start-0 end-0"></div>
</div>
```

Trang nạp `src/pages/student-code-editor.js` bằng thẻ `<script type="module">`.

#### 3. Khởi tạo editor và Web Worker

Trong [`src/pages/student-code-editor.js`](src/pages/student-code-editor.js), nhập API của Monaco, đăng ký Python, C++ và Markdown, rồi khởi tạo editor. Vite dùng hậu tố `?worker` để đóng gói worker của Monaco.

```js
import { editor as monaco } from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import "monaco-editor/languages/definitions/python/register";
import "monaco-editor/languages/definitions/cpp/register";
import "monaco-editor/languages/definitions/markdown/register";

globalThis.MonacoEnvironment = { getWorker: () => new EditorWorker() };

const codeEditor = monaco.create(document.getElementById("monaco-editor"), {
  model: null,
  ariaLabel: "Trình soạn thảo mã",
  automaticLayout: true,
  fontSize: 13,
  tabSize: 4,
  minimap: { enabled: false },
});
```

#### 4. Nối editor với bài tập và các tab tệp

Tạo model bằng `monaco.createModel(content, language)` và chuyển tab bằng `codeEditor.setModel(model)`.

| Tab | Ngôn ngữ | Nội dung |
| --- | --- | --- |
| `solution.py` hoặc `solution.cpp` | Python hoặc C++ | Mã của bài tập đang chọn |
| `notes.md` | Markdown | Ghi chú có thể chỉnh sửa |
| `Setup_VSCode_Local.md` | Markdown | Hướng dẫn ở chế độ chỉ đọc |

Khi model bị thay thế, gọi `dispose()` trên model cũ. Dùng `onDidChangeModelContent()` để lưu nội dung và cập nhật bộ đếm dòng, ký tự. Dùng `monaco.setTheme()` để áp dụng giao diện đã chọn.

#### 5. Chạy mã và hiển thị output

Khi bấm **Chạy thử**, IDE gửi mã, ngôn ngữ và `stdin` qua [`src/lib/code-sandbox.js`](src/lib/code-sandbox.js) tới worker thực thi. IDE hiển thị `stdout`, `stderr` và lỗi trong **Terminal / Output** bằng `textContent`. Khi bấm **Chạy bộ test**, IDE thực thi với đầu vào của từng test và so sánh `stdout` với kết quả mong đợi.

#### 6. Kiểm tra tích hợp

Chạy `npm ci` và `npm run dev`, rồi mở [trang IDE](http://localhost:5173/student-code-editor.html). Thử đổi bài Python/C++, chuyển tab, đổi theme và chạy đoạn mã có `print()` hoặc `cout`. Chạy `npm test` và `npm run build` để kiểm tra trước khi push.

### Cấu trúc giao diện

- Các trang theo vai trò nằm ở thư mục gốc, dùng đúng tên trong `docs/screen-list.md`.
- CSS dùng chung: `src/styles/style.css`.
- Dữ liệu demo LocalStorage và lưu trữ: `src/lib/db.js` (cùng các module dùng chung trong `src/lib/` và `src/components/`).
- Script riêng của từng trang: `src/pages/<tên-trang>.js`.
- Kiểm tra cấu trúc trang với Vitest: `tests/pages.test.js` (`npm test`).

Đây là frontend demo; đăng nhập, chấm bài và CRUD sử dụng dữ liệu mẫu trong trình duyệt.
