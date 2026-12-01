# Phân Công Thành Viên & Kế Hoạch Làm Việc Nhóm (3 Sinh Viên)

- **Dự án:** CodeSkill (BTL-21 – CSE122)
- **Bảng theo dõi công việc:** `Tồn đọng | Cần làm | Đang làm | Chờ duyệt | Hoàn thành` *(cập nhật link Trello/Jira/Notion tại đây)*
- **Nguyên tắc chung:** Mỗi thành viên đều tham gia HTML + CSS + JavaScript + Git/GitHub, thực hiện ít nhất một lát cắt dọc end-to-end, quay video OBS giảng giải đúng màn hình phụ trách và chứng minh khả năng "làm lại được".

---

## 1. Danh sách & Phân công vai trò chính

| Thành viên | Họ và tên | MSSV | Màn hình / Chức năng phụ trách chính | Trách nhiệm chéo (Cross-cutting) |
| :--- | :--- | :--- | :--- | :--- |
| **SV1** | *[Doãn Khánh Hà]* | *[2551261019]* | - **Khách:** `visitor-problem-overview.html`, `visitor-problem-statements.html`, `visitor-topic-feedback.html`<br>- **Sinh viên:** `student-problem-list.html`, `student-code-editor.html`, `student-test-result.html` | Một phần giao diện dùng chung, tô màu cú pháp trên editor, responsive. |
| **SV2** | *[Điền họ tên SV2]* | *[MSSV]* | - **Sinh viên:** `student-code-explain.html`, `student-dashboard.html` (và module trắc nghiệm thuật toán nếu tách/tích hợp)<br>- **Quản trị viên:** `admin-dashboard.html`, `admin-user-management.html`, `admin-problem-config.html` | JavaScript / dữ liệu / mock API (`db.json`, LocalStorage/JSON Server); review Pull Request. |
| **SV3** | *[Điền họ tên SV3]* | *[MSSV]* | - **Giảng viên:** `teacher-dashboard.html`, `teacher-problem-manage.html`, `teacher-test-case-build.html`, `teacher-grading.html`, `teacher-analysis.html` | Tích hợp bố cục, điều hướng xuyên suốt, dashboard, tính nhất quán toàn dự án và phát hành. |

---

## 2. Trách nhiệm chéo bắt buộc của cả nhóm

- **Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận:** Màu sắc, typography, component chung, thanh điều hướng nhất quán giữa các trang.
- **JavaScript / Dữ liệu / Tương tác:** Xử lý DOM, tìm kiếm/lọc theo độ khó & chủ đề, kiểm tra hợp lệ biểu mẫu, thao tác CRUD trên mock API, trạng thái tải/rỗng/lỗi.
- **Responsive / Tích hợp / Phát hành / QA:** Hiển thị tốt trên desktop và mobile, kiểm thử đa trình duyệt, quản lý nhánh `main` / `dev` / `feature/*`, PR review và quay video OBS.

---

## 3. Phân công công việc ban đầu cho Mốc 1 (Hạn 23:59 06/12/2026)

| Mã Task | Tên đầu việc / Màn hình | Người phụ trách | Nhánh Git dự kiến | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-01` | Khởi tạo repo GitHub (`main`, `dev`), cấu trúc thư mục và bộ khung tài liệu Mốc 1 | SV3 *(phối hợp SV1, SV2)* | `dev` | Đang làm |
| `TASK-02` | Thiết kế luồng người dùng, wireframe/mockup trên Figma/Canva cho luồng Khách & Sinh viên (danh sách bài, editor, kết quả test) | SV1 | `feature/student-editor-flow` | Cần làm |
| `TASK-03` | Thiết kế mockup trên Figma/Canva cho luồng Học giải thích/tiến độ SV & Quản trị viên; khởi tạo khung dữ liệu mẫu `db.json` | SV2 | `feature/admin-and-mock-data` | Cần làm |
| `TASK-04` | Thiết kế mockup trên Figma/Canva cho luồng Giảng viên & điều hướng/dashboard tổng thể; lập bảng công việc trên LMS | SV3 | `feature/teacher-and-layout` | Cần làm |
