# Codeskill: LMS cho giảng viên và học sinh nhập môn lập trình:

## Understanding:

Đây là mục tìm hiểu thêm về đề tài bổ sung thêm cho mục 1 đến 7 của đề bài

### Tìm hiểu đề tài:

#### LMS là gì:

Nền tảng để cung cấp và quản lí nội dung học tập

Có thể thuộc về tổ chức cá nhân như LMS riêng của các trường đại học hoặc nền tảng công cộng như coursea. Nhóm mình sẽ đi theo kiểu nền tảng công cộng: nơi các giáo viên có thể tạo khoá học và người học có thể chọn khoá theo nhu cầu.

Chủ đề này không phải là về việc thiết kế bài giảng cho học sinh hay tài liệu cho giáo viên mà là về việc tạo một môi trường linh hoạt cho giáo viên và học sinh tương tác

#### Phạm vi của "Lập trình":

**Lập trình là gì**: không phải là biết và dùng được các ngôn ngữ lập trình mà là về giải quyết vấn đề -> Project này nên phản ánh điều đó.

**Ngôn ngữ**: Có rất nhiều ngôn ngữ lập trình, cần chọn gia vài ngôn ngữ hỗ trợ ban đầu hợp lí cho người mới.

### Xác định chức năng phục vụ từng đối tượng:

#### 1. Giảng viên:

- Bảo mật thông tin.

- Cần một giao diện linh hoạt để thiết kế trang lớp học và soạn bài giảng theo nhu cầu, tránh việc chỉ đăng slide bài giảng, tạo văn bản nhiều dòng, và giao nhiệm vụ bằng đoạn văn.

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

#### 2. Người học:

- Bảo mật thông tin.

- Phần đông người học chủ đề này ở Việt Nam là giới trẻ nên sẽ tập trung vào họ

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

#### 3. Khách:

- Có phần đánh giá khoá học

- Xem thử nội dung khoá học ( tuỳ vào giáo viên để phần nào public )

- Dễ dàng tìm và tham gia khoá học theo nhu cầu -> cần có thuật toán recommend khoá học một các hợp lí

- Nên có chức năng đăng kí học thử (bản thân giáo viên là người phê duyệt)

#### 4. Quản trị viên quản lí app:

- Có admin panel để thay đổi trang chủ mà ko cần động vào code
- Bảo mật không gian admin
