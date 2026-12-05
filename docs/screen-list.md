# Bảng Kiểm Kê Màn Hình Hệ Thống CodeSkill

- **Tổng số màn hình cốt lõi theo vai trò:** 16 màn hình (Khách: 3, Sinh viên: 5, Giảng viên: 5, Quản trị viên: 3).
- **Màn hình dùng chung (xem xét trong quá trình tích hợp/điều hướng):** `index.html`, `login.html`, `register.html`, `forgot-password.html`, `profile.html`, `settings.html`, `notifications.html`, `403.html`, `404.html`.
- **Trạng thái bao phủ bắt buộc mỗi màn hình:** Đang tải, Rỗng, Thành công, Lỗi (cùng các trạng thái nghiệp vụ phù hợp như Đang chờ, Bị từ chối, Hoàn thành, Vô hiệu hóa, Lưu trữ).

---

## 1. Vai trò Khách (3 màn hình)

| STT | Mã màn hình | Tên màn hình | Tệp giao diện | CRUD / Trạng thái | Chức năng chính | Người phụ trách |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 1 | `SCR-G-01` | Tổng quan bài tập | `visitor-problem-overview.html` | `R` (Tải / Rỗng / Lỗi / Thành công) | Xem tổng quan thư viện bài tập lập trình, giới thiệu khóa/môn học. | Doãn Khánh Hà |
| 2 | `SCR-G-02` | Đề bài mẫu | `visitor-problem-statements.html` | `R` (Tải / Rỗng / Lỗi / Thành công) | Xem thử đề bài mẫu, mô tả đầu vào/đầu ra và yêu cầu bài toán. | Doãn Khánh Hà |
| 3 | `SCR-G-03` | Góp ý chủ đề | `visitor-topic-feedback.html` | `C/R` (Đang chờ / Thành công / Lỗi) | Gửi đề xuất/góp ý chủ đề lập trình cần bổ sung. | Doãn Khánh Hà |

---

## 2. Vai trò Sinh viên (5 màn hình)

| STT | Mã màn hình | Tên màn hình | Tệp giao diện | CRUD / Trạng thái | Chức năng chính | Người phụ trách |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 4 | `SCR-S-01` | Bảng điều khiển | `student-dashboard.html` | `R` (Tải / Rỗng / Lỗi / Hoàn thành) | Theo dõi tiến độ học tập, điểm số, số bài đã làm và kết quả nộp bài. | Nguyễn Ngọc Tuấn |
| 5 | `SCR-S-02` | Danh sách bài tập | `student-problem-list.html` | `R` (Tải / Rỗng / Lỗi / Thành công) | Duyệt, tìm kiếm và chọn bài tập theo chủ đề và mức độ khó. | Doãn Khánh Hà |
| 6 | `SCR-S-03` | Trình soạn thảo & nộp bài | `student-code-editor.html` | `C/R/U` (Đang chờ / Thành công / Lỗi) | Viết code với trình soạn thảo tô màu cú pháp, đếm dòng, kiểm tra hợp lệ và nộp bài. | Doãn Khánh Hà |
| 7 | `SCR-S-04` | Kết quả test | `student-test-result.html` | `R` (Thành công / Lỗi / Đang chờ) | Xem kết quả chạy test từng ca đạt/không đạt, input, expected/actual output và thông báo lỗi. | Doãn Khánh Hà |
| 8 | `SCR-S-05` | Học giải thích code | `student-code-explain.html` | `R` (Đang tải / Rỗng / Lỗi / Hoàn thành) | Xem giải thích từng dòng code, độ phức tạp thuật toán, mẹo cải thiện và mô phỏng luồng chạy (tracing). | Nguyễn Ngọc Tuấn |

---

## 3. Vai trò Giảng viên (5 màn hình)

| STT | Mã màn hình | Tên màn hình | Tệp giao diện | CRUD / Trạng thái | Chức năng chính | Người phụ trách |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 9 | `SCR-T-01` | Bảng điều khiển | `teacher-dashboard.html` | `R` (Tải / Rỗng / Lỗi / Thành công) | Xem tổng quan lớp học, danh sách bài tập và tỷ lệ hoàn thành/đạt. | Nguyễn Phạm Sơn Hà |
| 10 | `SCR-T-02` | Quản lý bài tập | `teacher-problem-manage.html` | `C/R/U/D (Lưu trữ)` | Tạo, xem, sửa, lưu trữ bài tập, đáp án mẫu và mức độ khó. | Nguyễn Phạm Sơn Hà |
| 11 | `SCR-T-03` | Cấu hình bộ test | `teacher-test-case-build.html` | `C/R/U` (Đang chờ / Thành công / Lỗi) | Tạo và cấu hình các test-case so khớp đầu vào/đầu ra cho từng bài tập. | Nguyễn Phạm Sơn Hà |
| 12 | `SCR-T-04` | Chấm bài | `teacher-grading.html` | `C/R/U` (Đang chờ / Bị từ chối / Hoàn thành) | Xem bài nộp của sinh viên, chấm điểm hoặc điều chỉnh điểm và nhận xét. | Nguyễn Phạm Sơn Hà |
| 13 | `SCR-T-05` | Phân tích năng lực | `teacher-analysis.html` | `R` (Tải / Rỗng / Lỗi / Thành công) | Xem báo cáo phân tích năng lực làm bài của lớp theo từng chủ đề. | Nguyễn Phạm Sơn Hà |

---

## 4. Vai trò Quản trị viên (3 màn hình)

| STT | Mã màn hình | Tên màn hình | Tệp giao diện | CRUD / Trạng thái | Chức năng chính | Người phụ trách |
| :---: | :--- | :--- | :--- | :--- | :--- | :---: |
| 14 | `SCR-A-01` | Bảng điều khiển | `admin-dashboard.html` | `R` (Tải / Rỗng / Lỗi / Thành công) | Tổng quan quản trị hệ thống CodeSkill và các chỉ số vận hành. | Nguyễn Ngọc Tuấn |
| 15 | `SCR-A-02` | Quản lý người dùng | `admin-user-management.html` | `C/R/U/D (Vô hiệu hóa)` | Thêm/cấp/sửa tài khoản, phân quyền và vô hiệu hóa/kích hoạt người dùng. | Nguyễn Ngọc Tuấn |
| 16 | `SCR-A-03` | Cấu hình hệ thống | `admin-problem-config.html` | `C/R/U` (Đã hủy / Lưu trữ / Thành công) | Cấu hình danh mục ngôn ngữ lập trình, chủ đề và mức độ khó toàn hệ thống. | Nguyễn Ngọc Tuấn |
