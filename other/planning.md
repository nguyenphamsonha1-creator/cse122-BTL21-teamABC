# Codeskill: LMS cho giảng viên và học sinh nhập môn lập trình:

## Tìm hiểu chủ đề:

LMS đại học dành cho giáo viên và học sinh môn học lập trình

User đăng nhập bằng email trường cung cấp. Tuỳ thuộc vào email người dùng mà app sẽ tra cứu xem tài khoản đó là học sinh, giáo viên hay admin

User có thể vào với tư cách khác thay vì đăng nhập và xem thấy được tổng quan trang

Giáo viên có thể tạo lớp và bài giảng, học sinh có thể tham gia lớp, admin có thể chỉnh sửa app còn khách view only

### Thông tin lưu trữ cơ bản:

- email trường cấp (dùng để login)
- mật khẩu trường cấp (có thể đổi trong setting tài khoản sau đăng nhập lần đầu) (dùng để login)
- Họ và tên
- Lớp chuyên ngành (đối với sinh viên)

## Mục tiêu:

1. Biến bài toán dạy–học Lập trình thành sản phẩm Frontend có hành trình người dùng rõ ràng.
2. Thiết kế đầy đủ giao diện cho từng vai trò: Khách, Sinh viên, Giảng viên, Quản trị viên.
3. Thể hiện CRUD/trạng thái nghiệp vụ: bài tập, bộ test, bài nộp, kết quả chấm, chủ đề, ngôn ngữ.
4. Dùng JavaScript/DOM cho tô màu cú pháp, chạy test, đếm dòng, tìm kiếm, lọc độ khó, kiểm tra hợp lệ.
5. Xây dựng dữ liệu qua mock API / LocalStorage / MockAPI (entity + db.json).
6. Thiết kế ít nhất 3 cách truyền đạt kiến thức trực quan (trình soạn thảo tô màu cú pháp, chạy test ca đạt/không đạt, giải thích từng dòng).

## Yêu cầu bắt buộc:

### Bắt buộc phải có những trang static html sau:

- visitor-problem-overview.html
- student-code-editor.html
- student-test-result.html
- student-code-explain.html
- student-program-quiz.html
- student-dashboard.html
- teacher-problem-manage.html
- teacher-test-case-build.html
- teacher-grading.html
- teacher-analysis.html
- admin-user-management.html
- admin-problem-config.html

Các trang khác có thể được dynamically generated

## Tìm hiểu đối tượng:

### Giáo viên:

- Cần một giao diện linh hoạt để thiết kế trang lớp học và soạn bài giảng theo nhu cầu, tránh việc chỉ đăng slide bài giảng, tạo văn bản nhiều dòng, và giao nhiệm vụ bằng đoạn văn.

- Tập trung vào việc để giáo viên tuỳ chỉnh không gian học phù hợp cho bản thân và học sinh của mình: ví dụ như tạo trang bài giảng với theme trò chơi điện tử, thêm các mục câu đố tuỳ ý.

- Có mẫu soạn bài giảng / bài tập khi cần phải làm nhanh.

- Lên lịch, lập nhóm, gửi thông báo. Có thể thêm chức năng tạo cuộc họp online như zoom.

- Hỗ trợ quản lí học sinh:

  - Biết được dữ liệu về tiến độ và khả năng học tập của cả lớp cũng như từng học sinh.
  - Dễ dàng xác định những chỗ mà học sinh đang gặp nhiều khó khăn nhất để điều chỉnh bài giảng.
  - Chống gian lận, lạm dụng AI.
  - Chống spam, tài khoản giả.

- Có trang hồ sơ để đăng thông tin về bản thân.

- Tương thích với các loại tài liệu khác nhau để giáo viên có thể đăng và tái sử dụng

- Tất cả những điều trên phải được đáp ứng trên một UI dễ dùng, không tốn thời gian nghiên cứu không thì sẽ khó tiếp cận được với giáo viên.

### Học sinh:

- Khả năng tương tác trực tiếp qua LMS thay vì dựa vào một công cụ chat bên ngoài:

  - Đặt câu hỏi hay gửi ý kiến tới giáo viên

  - Editor nhúng: nên lấy ý tưởng chủ yếu từ vscode vì nó dễ dùng và free

    - Tính năng cần thiết: syntax highlight, debugger, xác định lỗi cú pháp trước chạy, tin báo lỗi được format dễ đọc hơn, một giả lập termial, một hệ thống quản lí file, chạy code cho các ngôn ngữ hỗ trợ. (Tuỳ chọn) Một chatbot đưa ra gợi ý cho người dùng, cho tuỳ chỉnh editor theo nhu cầu.
    - Bảo mật: Tránh khả năng user dùng nó để thao túng trang
    - **Quan trọng**: Cần phải làm sao để sau khi hoàn thành khoá học người dùng có thể tự setup editor trên máy họ mà không bị phụ thuộc vào editor web -> Nên có hướng dẫn sử dụng và setup đơn giản

  - Không gian học:

    - Quản lí note, khoá học, thậm chí lưu lại một đoạn / file cụ thể trong một bài học
    - Tạo lịch, lập lộ trình cá nhân
    - Tuỳ chọn: Tạo API cho người dùng thiết kế hồ sơ, không gian học của họ bằng code

  - Có tính năng chạy code của giáo viên trực tiếp trong bài giảng để tăng trải nghiệm người dùng

- Có cách khích lệ, vd: thông báo nhắc nhở kiểu duolingo

### Khách:

- Đăng nhập với tư cách là khách (không tên đăng nhập với email)

- Cũng có mục editor

- Xem thử nội dung khoá học, bài tập ( tuỳ vào giáo viên để phần nào public )

### Quản trị viên quản lí app:

- Có admin panel để thay đổi trang chủ mà ko cần động vào code
- Bảo mật không gian admin
- trang quản lí cho mỗi trang chính như login page

## Tham khảo:

