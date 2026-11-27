# Đề Xuất Dự Án: CodeSkill — Hệ Thống Hỗ Trợ Giảng Dạy Và Học Tập Môn Lập Trình Cơ Bản

- **Học phần:** Phát triển Ứng dụng Web Cơ bản – CSE122
- **Đề tài:** BTL-21 — CodeSkill
- **Nhóm thực hiện:** 3 sinh viên (SV1, SV2, SV3)
- **Loại sản phẩm:** Sản phẩm Web Frontend (nguyên mẫu) đa vai trò, có CRUD mô phỏng, responsive, tương tác JavaScript/DOM
- **Dữ liệu / Mock API:** `db.json` (JSON Server / MockAPI / LocalStorage)

## 1. Ngữ cảnh & Phát biểu vấn đề

### 1.1. Ngữ cảnh
Lập trình là môn nền tảng đòi hỏi sinh viên luyện tập viết code thường xuyên. Người mới học dễ gặp lỗi cú pháp và lỗi logic, khó tự gỡ lỗi và khó hình dung luồng chạy chương trình. Mặt khác, giảng viên khó thu thập, chấm điểm và phản hồi kịp thời cho nhiều bài nộp, trong khi sinh viên thiếu một môi trường luyện tập có cấu trúc (trình soạn thảo, chạy test, lời giải thích) ngay trên trình duyệt.

### 1.2. Các vấn đề cốt lõi (P1 – P4)
- **P1:** Sinh viên mới viết code gặp nhiều lỗi cú pháp hoặc logic nhưng không biết nguyên nhân và vị trí phát sinh.
- **P2:** Việc thu và chấm bài tập code thủ công tốn nhiều thời gian, khó đưa ra phản hồi cá nhân hóa nhanh chóng.
- **P3:** Sinh viên thiếu môi trường luyện tập có cấu trúc (editor, bộ test, phản hồi kết quả) trực tiếp trên trình duyệt.
- **P4:** Sinh viên chưa có kênh gợi ý thuật toán từng bước và giải thích cách cải thiện chất lượng code.

## 2. Mục tiêu dự án

1. Xây dựng sản phẩm Web Frontend cho bài toán dạy – học Lập trình cơ bản với hành trình người dùng rõ ràng.
2. Thiết kế đầy đủ giao diện cho 4 vai trò: **Khách**, **Sinh viên**, **Giảng viên**, **Quản trị viên**, kèm các màn hình dùng chung khi cần.
3. Thể hiện thao tác CRUD và vòng đời trạng thái nghiệp vụ cho các thực thể: bài tập, bộ test, bài nộp, kết quả chấm, chủ đề, ngôn ngữ, người dùng, câu hỏi trắc nghiệm.
4. Ứng dụng JavaScript/DOM thuần cho tô màu cú pháp, chạy test, đếm dòng/ký tự, tìm kiếm, lọc theo độ khó/chủ đề và kiểm tra hợp lệ biểu mẫu.
5. Tổ chức dữ liệu giả lập qua mock API / `db.json` / LocalStorage với tối thiểu 8 thực thể (mỗi thực thể 5–8 bản ghi mẫu).
6. Triển khai tối thiểu **3 cách truyền đạt kiến thức trực quan** gắn với từng màn hình cụ thể.
7. Quản lý công việc nhóm trên bảng Kanban (Trello/Jira/Notion) và quy trình Git/GitHub (`main`, `dev`, `feature/*`, Pull Request), kèm video OBS giảng giải và minh chứng "làm lại được".

## 3. Các vai trò & Trách nhiệm chính

| Vai trò                   | Trách nhiệm chính trên hệ thống |
|                           |
| **Khách (Guest)**         | Xem tổng quan thư viện bài tập, đọc thử đề bài mẫu, gửi góp ý/đề xuất chủ đề lập trình mới. |
| **Sinh viên (Student)**   | Duyệt bài tập theo chủ đề/độ khó, viết code trên trình soạn thảo tô màu cú pháp, nộp bài và xem kết quả từng test-case, học giải thích từng dòng/mô phỏng luồng chạy, làm trắc nghiệm thuật toán, theo dõi tiến độ. |
| **Giảng viên (Teacher)**  | Quản lý bài tập và đáp án mẫu, cấu hình bộ test đầu vào/đầu ra, chấm/điều chỉnh điểm bài nộp, theo dõi dashboard và phân tích năng lực lớp theo chủ đề. |
| **Quản trị viên (Admin)** | Quản lý tài khoản và phân quyền/vô hiệu hóa người dùng, cấu hình ngôn ngữ lập trình, chủ đề, thang độ khó và quản trị hệ thống CodeSkill. |

## 4. Hành trình người dùng tổng quát

1. Khám phá / Đăng nhập
2. Thực hiện nghiệp vụ chính theo vai trò
3. Xem trạng thái / dữ liệu / phản hồi
4. *(Tùy chọn)* AI hỗ trợ phân tích, gợi ý hoặc tạo nội dung
5. Người dùng Chấp nhận / Sửa / Từ chối / Lưu
6. Vai trò vận hành duyệt / xử lý
7. Bảng điều khiển / Báo cáo / Hoàn tất

## 5. Cách truyền đạt kiến thức trực quan (Điểm nhấn sáng tạo)

- **Cách 1 – Trình soạn thảo code tô màu cú pháp (`student-code-editor.html`):** Tô màu từ khóa, chuỗi, số, chú thích; tự chèn dấu ngoặc; đếm số dòng. Giúp sinh viên phân tách cấu trúc ngôn ngữ và phát hiện lỗi sớm.
- **Cách 2 – Chạy test từng ca đạt/không đạt (`student-test-result.html`):** Hiển thị từng test-case với đầu vào, đầu ra mong đợi, đầu ra thực tế, trạng thái đạt/không đạt và thông báo lỗi. Giúp sinh viên xác định đúng ca sai và sửa có mục tiêu.
- **Cách 3 – Giải thích từng dòng code (`student-code-explain.html`):** Chú thích tiếng Việt theo từng dòng đáp án mẫu, kèm độ phức tạp thuật toán và mẹo tối ưu. Giúp người mới tiếp cận tư duy thuật toán tuần tự.
- **Cách 4 – Mô phỏng luồng chạy / Tracing (`student-code-explain.html`):** Cho phép bước từng bước để quan sát biến đổi giá trị biến, điều kiện rẽ nhánh và vòng lặp. Giúp rèn tư duy gỡ lỗi và luồng điều khiển.

## 6. Dữ liệu giả lập (`db.json`) & Các thực thể

Dữ liệu mẫu đặt tại `db.json` (5–8 bản ghi/thực thể, có `id`, `createdAt`, `updatedAt`), gồm 8 thực thể chính:
- `users`: Tài khoản và vai trò người dùng.
- `problems`: Bài tập lập trình, đề bài, độ khó, đáp án mẫu.
- `testCases`: Các ca kiểm thử (`input`, `expectedOutput`, `match`).
- `submissions`: Bài nộp code của sinh viên và trạng thái chấm.
- `languages`: Ngôn ngữ lập trình hỗ trợ (C, Python, Java...).
- `topics`: Chủ đề kiến thức (biến, vòng lặp, hàm, mảng...).
- `submissionResults`: Chi tiết kết quả từng test-case của bài nộp.
- `quizQuestions`: Câu hỏi trắc nghiệm lý thuyết thuật toán theo chủ đề.

## 7. Bao phủ trạng thái & Phạm vi MVP

- **Trạng thái nghiệp vụ bắt buộc:** Đang tải (`Loading`), Rỗng (`Empty`), Thành công (`Success`), Lỗi (`Error`), Vô hiệu hóa (`Disabled`), Đang chờ (`Pending`), Bị từ chối (`Rejected`), Hoàn thành (`Completed`), Đã hủy/Lưu trữ (`Archived`).
- **Tùy chọn mở rộng (không bắt buộc):** Các tính năng AI hỗ trợ (`AI-1 Error Explainer`, `AI-2 Algorithm Advisor`, `AI-3 Auto Grader`) nếu triển khai phải tuân theo luồng `Input -> Validation -> Processing -> Result -> Explanation -> Accept/Edit/Reject -> Save` và khai báo đầy đủ trong `docs/ai-usage-report.md`.
