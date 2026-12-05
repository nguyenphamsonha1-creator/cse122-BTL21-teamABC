# Phân Công Thành Viên & Kế Hoạch Làm Việc Nhóm (3 Sinh Viên)

- **Dự án:** CodeSkill (BTL-21 – CSE122)
- **Bảng theo dõi công việc:** `Tồn đọng | Cần làm | Đang làm | Chờ duyệt | Hoàn thành` *(cập nhật link Trello/Jira/Notion tại đây)*
- **Nguyên tắc chung:** Mỗi thành viên đều tham gia HTML + CSS + JavaScript + Git/GitHub, thực hiện ít nhất một lát cắt dọc end-to-end, quay video OBS giảng giải đúng màn hình phụ trách và chứng minh khả năng "làm lại được".

---

## 1. Danh sách & Phân công vai trò chính

| Thành viên | Họ và tên | MSSV | Màn hình / Chức năng phụ trách chính | Trách nhiệm chéo (Cross-cutting) |
| :--- | :--- | :--- | :--- | :--- |
| **SV1** | *[Doãn Khánh Hà]* | *[2551261019]* | - **Khách:** `visitor-problem-overview.html`, `visitor-problem-statements.html`, `visitor-topic-feedback.html`<br>- **Sinh viên:** `student-problem-list.html`, `student-code-editor.html`, `student-test-result.html` | Một phần giao diện dùng chung, tô màu cú pháp trên editor, responsive. |
| **SV2** | *[Nguyễn Ngọc Tuấn]* | *[2551261097]* | - **Sinh viên:** `student-code-explain.html`, `student-dashboard.html` (và module trắc nghiệm thuật toán nếu tách/tích hợp)<br>- **Quản trị viên:** `admin-dashboard.html`, `admin-user-management.html`, `admin-problem-config.html` | JavaScript / dữ liệu / mock API (`db.json`, LocalStorage/JSON Server); review Pull Request. |
| **SV3** | *[Nguyễn Phạm Sơn Hà]* | *[2551261020]* | - **Giảng viên:** `teacher-dashboard.html`, `teacher-problem-manage.html`, `teacher-test-case-build.html`, `teacher-grading.html`, `teacher-analysis.html` | Tích hợp bố cục, điều hướng xuyên suốt, dashboard, tính nhất quán toàn dự án và phát hành. |

---

## 2. Trách nhiệm chéo bắt buộc của cả nhóm

- **Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận:** Màu sắc, typography, component chung, thanh điều hướng nhất quán giữa các trang.
- **JavaScript / Dữ liệu / Tương tác:** Xử lý DOM, tìm kiếm/lọc theo độ khó & chủ đề, kiểm tra hợp lệ biểu mẫu, thao tác CRUD trên mock API, trạng thái tải/rỗng/lỗi.
- **Responsive / Tích hợp / Phát hành / QA:** Hiển thị tốt trên desktop và mobile, kiểm thử đa trình duyệt, quản lý nhánh `main` / `dev` / `feature/*`, PR review và quay video OBS.
