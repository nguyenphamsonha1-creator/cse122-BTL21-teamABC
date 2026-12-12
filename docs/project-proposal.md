# Đề Xuất Dự Án: CodeSkill — Hệ Thống Hỗ Trợ Giảng Dạy Và Học Tập Môn Lập Trình Cơ Bản

## Mục lục

1. [Ngữ cảnh & Phát biểu vấn đề](#1-ngữ-cảnh--phát-biểu-vấn-đề)
2. [Mục tiêu dự án](#2-mục-tiêu-dự-án)
3. [Các vai trò & Trách nhiệm chính](#3-các-vai-trò--trách-nhiệm-chính)
4. [Hành trình người dùng tổng quát](#4-hành-trình-người-dùng-tổng-quát)
5. [Cách truyền đạt kiến thức trực quan (Điểm nhấn sáng tạo)](#5-cách-truyền-đạt-kiến-thức-trực-quan-điểm-nhấn-sáng-tạo)
6. [Dữ liệu giả lập (`db.json`) & Các thực thể](#6-dữ-liệu-giả-lập-dbjson--các-thực-thể)
7. [Bao phủ trạng thái & Phạm vi MVP](#7-bao-phủ-trạng-thái--phạm-vi-mvp)
8. [Yêu cầu đáp ứng theo vai trò](#8-yêu-cầu-đáp-ứng-theo-vai-trò)
9. [Bảo mật](#9-bảo-mật)
10. [Tùy chọn mở rộng (Không bắt buộc)](#10-tùy-chọn-mở-rộng-không-bắt-buộc)
11. [Checklist hoàn thành MVP](#11-checklist-hoàn-thành-mvp)

---

## 1. Ngữ cảnh & Phát biểu vấn đề

### 1.1. Ngữ cảnh

Lập trình là môn nền tảng đòi hỏi sinh viên luyện tập viết code thường xuyên. Người mới học dễ gặp lỗi cú pháp và lỗi logic, khó tự gỡ lỗi và khó hình dung luồng chạy chương trình. Mặt khác, giảng viên khó thu thập, chấm điểm và phản hồi kịp thời cho nhiều bài nộp, trong khi sinh viên thiếu một môi trường luyện tập có cấu trúc (trình soạn thảo, chạy test, lời giải thích) ngay trên trình duyệt.

### 1.2. Các vấn đề cốt lõi (P1 – P4)

- **P1:** Sinh viên mới viết code gặp nhiều lỗi cú pháp hoặc logic nhưng chưa biết cách tìm nguyên nhân và vị trí phát sinh.
- **P2:** Việc thu và chấm bài tập code thủ công tốn nhiều thời gian, khó đưa ra phản hồi cá nhân hóa nhanh chóng; việc điểm danh và quản lý sinh viên gặp nhiều trở ngại, dễ phát sinh gian lận.
- **P3:** Sinh viên thiếu môi trường luyện tập có cấu trúc (trình soạn thảo, bộ test, phản hồi kết quả, lưu bài) trực tiếp trên trình duyệt.
- **P4:** Sinh viên chưa có kênh gợi ý thuật toán từng bước và giải thích cách cải thiện chất lượng code.

### 1.3. Xác định người dùng & Đăng nhập

- Người dùng đăng nhập bằng email và mật khẩu do nhà trường cấp.
- Hệ thống tự động xác định vai trò tài khoản (**Sinh viên**, **Giảng viên**, hoặc **Quản trị viên**) dựa trên tên miền (domain) email.
- Người dùng có thể xem trang tổng quan ở chế độ **Khách (Guest)** mà không cần đăng nhập.

### 1.4. Thông tin lưu trữ cơ bản

- Email do trường cấp (dùng để đăng nhập).
- Mật khẩu do trường cấp (có thể đổi trong phần cài đặt tài khoản sau lần đăng nhập đầu tiên).
- Họ và tên.
- Lớp chuyên ngành (đối với sinh viên).

---

## 2. Mục tiêu dự án

1. Xây dựng sản phẩm Web Frontend cho bài toán dạy – học Lập trình cơ bản với hành trình người dùng rõ ràng.
2. Thiết kế đầy đủ giao diện cho 4 vai trò: **Khách**, **Sinh viên**, **Giảng viên**, **Quản trị viên**, kèm các màn hình dùng chung khi cần.
3. Thể hiện thao tác CRUD và vòng đời trạng thái nghiệp vụ cho các thực thể: bài tập, bộ test, bài nộp, kết quả chấm, chủ đề, ngôn ngữ, người dùng, câu hỏi trắc nghiệm.
4. Ứng dụng JavaScript/DOM thuần cho tô màu cú pháp, chạy test, đếm dòng/ký tự, tìm kiếm, lọc theo độ khó/chủ đề và kiểm tra hợp lệ biểu mẫu.
5. Tổ chức dữ liệu giả lập qua Mock API / `db.json` / `LocalStorage` với tối thiểu 8 thực thể (mỗi thực thể 5–8 bản ghi mẫu).
6. Triển khai tối thiểu **3 cách truyền đạt kiến thức trực quan** gắn với từng màn hình cụ thể.
7. Quản lý công việc nhóm trên bảng Kanban (Trello/Jira/Notion) và quy trình Git/GitHub (`main`, `dev`, `feature/*`, Pull Request), kèm video OBS giảng giải và minh chứng "làm lại được".

---

## 3. Các vai trò & Trách nhiệm chính

| Vai trò | Trách nhiệm chính trên hệ thống |
| :--- | :--- |
| **Khách (Guest)** | Xem tổng quan thư viện bài tập, đọc thử đề bài mẫu, gửi góp ý hoặc đề xuất chủ đề lập trình mới. Có khu vực *Code space* ở chế độ chỉ xem (read-only) đối với nội dung công khai. |
| **Sinh viên (Student)** | Duyệt bài tập theo chủ đề/độ khó; viết code trên trình soạn thảo tô màu cú pháp; nộp bài và xem kết quả từng test-case; học giải thích từng dòng và mô phỏng luồng chạy; làm trắc nghiệm thuật toán; theo dõi tiến độ cá nhân. |
| **Giảng viên (Teacher)** | Quản lý bài tập và đáp án mẫu; cấu hình bộ test đầu vào/đầu ra; chấm/điều chỉnh điểm bài nộp; theo dõi bảng điều khiển và phân tích năng lực lớp theo chủ đề. Tùy biến giao diện lớp học (chẳng hạn theme trò chơi điện tử), thêm câu đố, dùng mẫu soạn bài nhanh, lập lịch, lập nhóm và gửi thông báo. |
| **Quản trị viên (Admin)** | Quản lý tài khoản, phân quyền hoặc vô hiệu hóa người dùng; cấu hình ngôn ngữ lập trình, chủ đề, thang độ khó và quản trị hệ thống CodeSkill. Có bảng quản trị (Admin Panel) để thay đổi cấu hình các trang mà không cần chỉnh sửa mã nguồn. |

---

## 4. Hành trình người dùng tổng quát

1. **Khám phá / Đăng nhập:** Truy cập bằng email + mật khẩu hoặc chế độ Khách (Guest).
2. **Thực hiện nghiệp vụ chính:** Thao tác theo chức năng của từng vai trò.
3. **Theo dõi phản hồi:** Xem trạng thái xử lý, dữ liệu và kết quả trả về.
4. **Hỗ trợ AI *(tùy chọn)*:** Nhận phân tích, gợi ý hoặc tạo nội dung hỗ trợ từ AI.
5. **Xác nhận thao tác:** Người dùng chọn Chấp nhận / Sửa / Từ chối / Lưu.
6. **Xử lý vận hành:** Vai trò vận hành (Giảng viên / Quản trị viên) duyệt hoặc xử lý yêu cầu.
7. **Tổng hợp & Hoàn tất:** Cập nhật bảng điều khiển, báo cáo và hoàn tất quy trình.

---

## 5. Cách truyền đạt kiến thức trực quan (Điểm nhấn sáng tạo)

| Phương pháp | Màn hình áp dụng | Mô tả & Giá trị sư phạm |
| :--- | :--- | :--- |
| **Cách 1 — Trình soạn thảo code tô màu cú pháp** | `student-code-editor.html` | Tô màu từ khóa, chuỗi, số, chú thích; tự động chèn dấu ngoặc; đếm số dòng. Giúp sinh viên phân tách cấu trúc ngôn ngữ và phát hiện lỗi sớm. |
| **Cách 2 — Chạy test từng ca đạt / không đạt** | `student-test-result.html` | Hiển thị từng test-case với đầu vào, đầu ra mong đợi, đầu ra thực tế, trạng thái đạt/không đạt và thông báo lỗi. Giúp sinh viên xác định đúng ca sai và sửa lỗi có mục tiêu. |
| **Cách 3 — Giải thích từng dòng code** | `student-code-explain.html` | Chú thích tiếng Việt theo từng dòng đáp án mẫu, kèm độ phức tạp thuật toán và mẹo tối ưu. Giúp người mới tiếp cận tư duy thuật toán tuần tự. |
| **Cách 4 — Mô phỏng luồng chạy (Tracing)** | `student-code-explain.html` | Cho phép chạy từng bước để quan sát sự biến đổi giá trị biến, điều kiện rẽ nhánh và vòng lặp. Giúp rèn tư duy gỡ lỗi và hiểu luồng điều khiển. |

---

## 6. Dữ liệu giả lập (`db.json`) & Các thực thể

Dữ liệu mẫu được đặt tại `db.json` (mỗi thực thể gồm 5–8 bản ghi mẫu, có các trường chung `id`, `createdAt`, `updatedAt`), bao gồm 8 thực thể chính:

| Thực thể | Mô tả |
| :--- | :--- |
| `users` | Tài khoản và vai trò người dùng. |
| `problems` | Bài tập lập trình, đề bài, độ khó, đáp án mẫu. |
| `testCases` | Các ca kiểm thử (`input`, `expectedOutput`, `match`). |
| `submissions` | Bài nộp code của sinh viên và trạng thái chấm. |
| `languages` | Ngôn ngữ lập trình hỗ trợ (C, Python, Java...). |
| `topics` | Chủ đề kiến thức (biến, vòng lặp, hàm, mảng...). |
| `submissionResults` | Chi tiết kết quả từng test-case của bài nộp. |
| `quizQuestions` | Câu hỏi trắc nghiệm lý thuyết thuật toán theo chủ đề. |

---

## 7. Bao phủ trạng thái & Phạm vi MVP

### 7.1. Trạng thái nghiệp vụ bắt buộc

- Đang tải (`Loading`)
- Rỗng (`Empty`)
- Thành công (`Success`)
- Lỗi (`Error`)
- Vô hiệu hóa (`Disabled`)
- Đang chờ (`Pending`)
- Bị từ chối (`Rejected`)
- Hoàn thành (`Completed`)
- Đã hủy / Lưu trữ (`Archived`)

### 7.2. Các trang HTML tĩnh bắt buộc (Static Pages)

Các trang sau đây cần được tạo dưới dạng tệp HTML tĩnh (static HTML):

```text
visitor-problem-overview.html        # Tổng quan bài tập cho khách
student-dashboard.html               # Bảng điều khiển sinh viên
student-code-editor.html             # Trình soạn thảo code với
student-test-result.html             # Kết quả chạy test cases
student-code-explain.html            # Học giải thích từng dòng code + tracing
student-program-quiz.html            # Trắc nghiệm lập trình, thuật toán
teacher-problem-manage.html          # Quản lý bài tập cho giảng viên
teacher-test-case-build.html         # Cấu hình bộ test (input/output)
teacher-grading.html                 # Chấm điểm bài nộp
teacher-analysis.html                # Phân tích năng lực lớp
admin-user-management.html           # Quản lý người dùng
admin-problem-config.html            # Quản lí các bài tập public
```

Các trang khác có thể được tạo động (dynamically generated) theo cấu trúc tương tự.

---

## 8. Yêu cầu đáp ứng theo vai trò

### 8.1. Cho Giảng viên (Teacher)

- Cung cấp giao diện linh hoạt để thiết kế trang lớp học và soạn bài giảng theo nhu cầu, tránh việc chỉ đăng slide bài giảng, tạo văn bản nhiều dòng hoặc giao nhiệm vụ bằng đoạn văn thuần túy.
- Cho phép tùy chỉnh không gian học phù hợp cho bản thân và sinh viên (ví dụ: tạo trang bài giảng với theme trò chơi điện tử, thêm các mục câu đố tùy ý).
- Cung cấp mẫu soạn bài giảng / bài tập khi cần tạo nhanh.
- Hỗ trợ lên lịch, lập nhóm, gửi thông báo; có thể bổ sung chức năng tạo cuộc họp trực tuyến.
- Hỗ trợ quản lý sinh viên:
  - Theo dõi dữ liệu về tiến độ và khả năng học tập của cả lớp cũng như từng sinh viên.
  - Dễ dàng xác định các phần kiến thức mà sinh viên đang gặp nhiều khó khăn nhất để điều chỉnh bài giảng.
  - Chống gian lận, lạm dụng AI.
  - Chống spam và tài khoản giả.
- Có trang hồ sơ để đăng tải thông tin cá nhân của giảng viên.
- Tương thích với nhiều định dạng tài liệu khác nhau để giảng viên có thể đăng tải và tái sử dụng.
- Tất cả các chức năng trên cần được bố trí trên giao diện dễ sử dụng, trực quan, không tốn nhiều thời gian làm quen.

### 8.2. Cho Sinh viên (Student)

- **Tương tác trực tiếp qua LMS** (thay vì phụ thuộc vào công cụ trò chuyện bên ngoài):
  - Đặt câu hỏi hoặc gửi ý kiến trực tiếp tới giảng viên.
- **Trình soạn thảo nhúng (`Code space`):** Lấy cảm hứng từ VS Code (phong cách CS50 GitHub Codespaces) vì tính dễ dùng và miễn phí, giúp sinh viên dễ dàng chuyển sang sử dụng môi trường thật sau này.
  - **Tính năng cốt lõi:** Tô màu cú pháp (syntax highlight), trình gỡ lỗi (debugger), kiểm tra lỗi cú pháp trước khi chạy, định dạng thông báo lỗi dễ đọc, giả lập terminal, hệ thống quản lý tệp. Có thể hỗ trợ mở rộng thêm ngôn ngữ lập trình hoặc chatbot gợi ý (tùy chọn).
  - **Terminal Emulator:** Hỗ trợ các công cụ CLI cơ bản (trình biên dịch C/C++, Python Interpreter, Git, `live-server`...) cùng các lệnh thông dụng như `ls`, `mkdir`, `touch`, `cd`, `cat`, đồng thời chặn các lệnh có nguy cơ ảnh hưởng đến bảo mật.
- **Không gian học tập cá nhân:**
  - Quản lý ghi chú (note), khóa học, và lưu lại đoạn mã hoặc tệp cụ thể trong từng bài học.
  - Tạo lịch học và lập lộ trình cá nhân.
  - *(Tùy chọn)* Cung cấp API để người dùng tự thiết kế hồ sơ và không gian học bằng code.
- **Khả năng tùy chỉnh bằng code:** Cho phép người dùng sử dụng API để tùy chỉnh giao diện các trang ở phía người dùng thông qua thư mục `config` ở gốc dự án (ví dụ tạo `config.py` với câu lệnh như `dashboard.theme.set("blossom")` hoặc dùng vòng lặp để hiển thị thành phần giao diện mà không cần viết tay).
- **Bảo mật:** Ngăn chặn khả năng người dùng lợi dụng cơ chế tùy chỉnh để thao túng hệ thống.

> **Quan trọng:** Cần đảm bảo sau khi hoàn thành khóa học, sinh viên có thể tự cài đặt trình soạn thảo trên máy cá nhân mà không bị phụ thuộc vào trình soạn thảo web. Do đó, hệ thống cần cung cấp tài liệu hướng dẫn sử dụng và cài đặt cục bộ đơn giản (có thể xuất ra — *exportable + local setup guide*).

### 8.3. Cho Khách (Guest)

- Truy cập với tư cách khách mà không cần đăng nhập bằng email.
- Có mục `Code space` ở chế độ chỉ xem (read-only).
- Xem thử nội dung khóa học và bài tập (tùy theo cấu hình công khai của giảng viên và quản trị viên).

### 8.4. Cho Quản trị viên (Admin)

- Có bảng quản trị (Admin Panel) để thay đổi cấu hình các trang mà không cần động vào mã nguồn.
- Đảm bảo bảo mật riêng biệt cho không gian quản trị.
- Có trang quản lý cho từng trang chính (như trang đăng nhập).

---

## 9. Bảo mật

- Xác thực người dùng bằng email và mật khẩu do trường cấp.
- Terminal emulator chỉ cho phép chạy các lệnh an toàn, chặn các lệnh có thể gây hại (chống shell injection).
- Admin Panel có lớp bảo vệ riêng biệt và giới hạn quyền truy cập.
- Chống spam và tài khoản giả thông qua xác minh tên miền email.

---

## 10. Tùy chọn mở rộng (Không bắt buộc)

- Tích hợp AI hỗ trợ phân tích, gợi ý hoặc tạo nội dung:
  - `AI-1`: **Error Explainer** (Giải thích lỗi)
  - `AI-2`: **Algorithm Advisor** (Gợi ý thuật toán)
  - `AI-3`: **Auto Grader** (Chấm bài tự động)

Nếu triển khai các tính năng AI trên, hệ thống phải tuân theo luồng xử lý:

`Input -> Validation -> Processing -> Result -> Explanation -> Accept/Edit/Reject -> Save`

Đồng thời cần khai báo đầy đủ thông tin sử dụng AI trong tài liệu `docs/ai-usage-report.md`.

---

## 11. Checklist hoàn thành MVP

- [ ] Tạo đủ 12 trang HTML tĩnh (hoặc template động tương đương).
- [ ] Triển khai chức năng đăng nhập (chế độ Khách + email/mật khẩu).
- [ ] Hoàn thiện CRUD cho các thực thể: `users`, `problems`, `testCases`, `submissions`, `submissionResults`, `languages`, `topics`, `quizQuestions`.
- [ ] Tích hợp tô màu cú pháp với `highlight.js` hoặc `PrismJS`.
- [ ] Xây dựng Terminal emulator giả lập cơ bản.
- [ ] Triển khai tối thiểu 3 điểm nhấn trực quan truyền đạt kiến thức.
- [ ] Cung cấp hướng dẫn cài đặt cục bộ có thể xuất ra (*exportable local setup guide*) cho trình soạn thảo sinh viên.
- [ ] Hoàn thiện bảng điều khiển (Dashboard) theo từng vai trò (`Guest` / `Student` / `Teacher` / `Admin`).
- [ ] Hoàn thành video demo, quy trình Git Flow và Pull Request.
