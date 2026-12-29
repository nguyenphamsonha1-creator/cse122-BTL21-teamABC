# Giao diện sinh viên theo bản demo

- **Ngày lập:** 29/12/2026
- **Nền:** nhánh `main` (commit `81840d1`, đã gồm PR #134 và các PR #99–#103)
- **Nguồn tham chiếu:** bản demo ở thư mục gốc (thanh menu sinh viên, các trang Hôm nay, Chọn môn, Bài giảng, Luyện tập, Điểm danh, Trò chơi ôn luyện)

## 1. Mục tiêu

Đưa giao diện tương tác của sinh viên trên bản demo sang web nhóm:

- Thanh menu dạng nút (pill) giống bản demo: Chọn môn, Hôm nay, Bài giảng, Luyện tập (Danh sách bài tập, IDE, Kết quả test), Trắc nghiệm, Trò chơi ôn luyện, Điểm danh, Thông báo, Hướng dẫn, Hồ sơ, Cài đặt.
- Mỗi mục có trang riêng, dùng đúng dữ liệu `db.json` và các thư viện chung của web nhóm.
- Giữ nguyên kiến trúc Vite + ES module + Bootstrap 6 + helper `cs-*`, không chép `legacy/main.js`.

## 2. Bảng đối chiếu trang demo → web nhóm

| Mục trên menu | Bản demo | Web nhóm | Ghi chú |
| --- | --- | --- | --- |
| Chọn môn | `student-courses.html` | `student-courses.html` + `src/pages/student-courses.js` | Lưu môn đang chọn vào `localStorage` khóa `codeskill_selected_course` |
| Hôm nay | `student-today.html` | `student-today.html` + `src/pages/student-today.js` | 3 khung: bài tập phải làm, bài phải đọc, trắc nghiệm phải làm; thẻ Daily streak và cây streak |
| Bài giảng | `student-learning-path.html` | `student-learning-path.html` + `student-lesson.html` + `src/pages/student-lesson.js` | Lộ trình theo chương; trang đọc bài giảng có đồng hồ đọc, đánh dấu đã đọc, chạy ví dụ, giải thích từng dòng |
| Bài giảng tương tác | `student-code-explain.html` | `student-code-explain.html` | Bổ sung đầu trang, đánh dấu đã đọc, liên kết luyện tập |
| Luyện tập → Danh sách bài tập | `student-problem-list.html` | `student-problem-list.html` | Thêm thanh luyện tập, bộ lọc theo khóa học, đếm số bài |
| Luyện tập → IDE | `student-code-editor.html` | `student-code-editor.html` | Thêm đầu trang; tách nút Chạy thử / Nộp bài; check50 mô phỏng; lưu kết quả test vào bài nộp |
| Luyện tập → Kết quả test | `student-test-result.html` | `student-test-result.html` | Thêm thẻ tổng quan kết quả và liên kết luyện tập |
| Trắc nghiệm | `student-quiz.html` | `student-quiz.html` + `src/pages/student-quiz.js` | Làm theo từng câu, chấm điểm, lưu kết quả theo chương |
| Trò chơi ôn luyện | `student-game.html` | `student-game.html` + `src/pages/student-game.js` | 5 câu ngẫu nhiên, +20 XP mỗi câu đúng, bảng xếp hạng |
| Điểm danh | `student-attendance.html` | `student-attendance.html` + `src/pages/student-attendance.js` | Nhập mã 6 ký tự, phiên đang mở, lịch sử điểm danh |
| Thông báo | thanh trên cùng | `student-notifications.html` + `src/pages/student-notifications.js` | Lọc theo lớp hoặc tất cả lớp, đánh dấu đã đọc |
| Hướng dẫn | `help.html` | `help.html` + `src/pages/help.js` | Hướng dẫn từng mục cho sinh viên |
| Tổng quan sinh viên | `student-dashboard.html` | `student-dashboard.html` | Thêm nút Hôm nay, Chọn môn, Điểm danh và 3 thẻ việc học hôm nay |

## 3. Dữ liệu và thư viện dùng chung

`db.json` được bổ sung: `courses`, `quizQuestions` (15 câu), `attendanceSessions`, `attendanceRecords`, `leaderboard`, `notifications`. Bài giảng có thêm `courseId`, `chapterId`, `chapter`, `order` và 2 bài mẫu mới (`les-3`, `les-4`).

Thư viện mới trong `src/lib/`:

- `course-store.js`: danh sách khóa học, môn đang chọn, chương/bài giảng/bài tập theo môn.
- `learning-progress.js`: bài đã đọc, thời gian đọc, kết quả trắc nghiệm, vòng chơi, XP, chuỗi ngày học.
- `quiz-bank.js`: ngân hàng câu hỏi theo chương và chấm điểm.
- `student-attendance.js`: phiên điểm danh đang mở, kiểm tra mã, ghi nhận điểm danh.
- `practice-game.js`: sinh câu hỏi trò chơi, tính XP, bảng xếp hạng.
- `check50.js`: tạo báo cáo check50 mô phỏng từ kết quả test.

Dữ liệu cũ trong `localStorage` vẫn dùng được: các thư viện tự lấy dữ liệu mặc định từ `db.json` khi khóa mới chưa có trong bản lưu.

## 4. Điều hướng

- `src/components/navbar.js` thêm `STUDENT_MENU` và `buildStudentSubnav()`; khi vai trò là sinh viên, `renderNavbar()` tự chèn thanh nút `#student-subnav` ngay dưới thanh đầu trang.
- `src/lib/auth.js` thêm `studentLandingRoute()`: sinh viên đã chọn môn vào thẳng `student-today.html`, chưa chọn môn vào `student-courses.html`.

## 5. Kiểm tra

```bash
cd group-web
npm test
npm run build
```
