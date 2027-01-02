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

Chạy mock API (`json-server@1.0.0-beta.15`, chỉ dùng cục bộ):

```bash
npm run api
```

Lệnh này tự tạo `db.local.json` từ `db.json` (nếu chưa có; `db.local.json` nằm trong `.gitignore`) và phục vụ tại `http://localhost:3000`. Khi chạy `npm run dev`, Vite proxy chuyển `/api/*` sang `http://localhost:3000/*`. Module [`src/lib/api.js`](src/lib/api.js) là nơi duy nhất gọi dữ liệu qua API và đọc địa chỉ từ biến môi trường `VITE_API_URL` (mặc định `/api`).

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

Trang gọi `loadMonaco()` từ [`src/lib/monaco.js`](src/lib/monaco.js). Vite nạp API Monaco và worker qua [`src/lib/monaco-vite.js`](src/lib/monaco-vite.js). Khi GitHub Pages phục vụ trực tiếp từ nhánh, trình duyệt nạp bản Monaco `0.58.0` từ jsDelivr qua AMD loader.

```js
import { loadMonaco } from "../lib/monaco.js";

const monaco = await loadMonaco();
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
- Dữ liệu & API giả lập: `src/lib/api.js` (nơi duy nhất gọi `fetch()` tới `json-server`), các module thực thể trong `src/lib/data/`, và component dùng chung trong `src/components/`.
- Script riêng của từng trang: `src/pages/<tên-trang>.js`.
- Kiểm tra cấu trúc trang với Vitest: `tests/pages.test.js` (`npm test`).

### Xác thực (giả lập)

Toàn bộ việc đăng nhập, phân quyền và kiểm tra tài khoản trong dự án này là **giả lập phía client, không có server xác thực thật**:

- **Vai trò suy ra từ domain email** (`src/lib/auth.js`): `@sv.edu.vn` → sinh viên, `@gv.edu.vn` → giảng viên, `admin@edu.vn` → quản trị viên. other domain bị từ chối đăng nhập.
- **Mật khẩu** được so khớp phía trình duyệt với danh sách người dùng mẫu lấy từ `json-server` (`db.local.json`, khởi tạo từ `db.json`). Dữ liệu này do mock API trả về, ai cũng có thể xem hoặc sửa trực tiếp.
- Dữ liệu mẫu `db.json` được chuẩn hóa theo 8 thực thể liên kết bằng `id` (`users`, `languages`, `topics`, `assignments`, `testCases`, `submissions`, `submissionResults`, `notes`), cùng các bảng phụ phục vụ học tập (`lessons`, `courses`, `quizQuestions`, `attendanceSessions`, `attendanceRecords`, `leaderboard`, `notifications`, `questions`, `schedules`, `feedbacks`, `siteConfig`). **Ngoại lệ**: thực thể `languages` có đúng 2 bản ghi (`python`, `cpp`). Toàn bộ thao tác đọc/ghi dữ liệu đi qua `src/lib/api.js` và các module riêng trong `src/lib/data/` (`src/lib/db.js` và `hydrateDB()` đã được gỡ ở P4.10).
- **Tài khoản bị khóa** (cờ `disabled` trong danh sách người dùng) không đăng nhập được, nhưng cơ chế này chỉ là kiểm tra phía client.
- **Không có phiên (session) thật, không có token, json-server không xác thực ai.** Vì vậy không được public json-server (hay bất kỳ backend nào) lên internet khi chưa có lớp xác thực phía trước.
- Phiên đăng nhập (`codeskill_session_v1`), vai trò đang chọn (`codeskill_active_role`), bản nháp code và trạng thái đã đọc thông báo vẫn lưu trong `localStorage`; muốn khôi phục dữ liệu mẫu `db.local.json` từ `db.json`, chạy `npm run api:reset`.

Đây là frontend demo; đăng nhập, chấm bài và CRUD sử dụng dữ liệu mẫu trong trình duyệt.
