# Các thành phần giao diện dành cho user role học sinh:

## Các nội dung có ở mọi trang:

### Skip link

### Main nav:

1. Logo trang: link trỏ về student-dashboard

2. Dashboard: link trỏ về student-dashboard

3. Thông báo: kèm chữ nhỏ hiển thị số lượng chưa đọc

4. Bài tập: link trỏ đến trang bài tập

5. Lớp: link trỏ đến trang lớp

6. Code space: link trỏ đến trang code space

8. Khác

9. Cụm role học sinh, avatar kèm dropdown có link đến 'không gian cá nhân', 'cài đặt chung', 'hướng dẫn sử dụng' và nút đăng xuất

## student-dashboard.html:

### Biểu đồ Thông số / kết quả học tập:

- Tiến độ, thời gian đọc bài trong 1 tuần, tháng
- Tiến độ, số lượng hoàn thành bài tập trước hạn trong 1 tuần, tháng
- Có một cái cây (hoặc thú cưng; người dùng điều chỉnh được) biểu thị kết quả học tập: học càng nhiều thì cây càng khoẻ, ít thì cây sẽ héo úa dần

### Bài giảng đang đọc giở + tiến độ đọc:

Sắp xếp theo lần gần nhất mà học sinh đó đọc

Ấn vào sẽ đưa tới /class/:\<classname-id\>/lesson?name=lessonName\>

API: MSW (Mock Service Worker) chặn post request, xác thực xem học sinh có học lớp mà bài giảng thuộc về không (không cần với bài giảng public) rồi mới điều hướng hoặc 404

### Các lớp học recommend (được giáo viên public)

## Thông báo: /announcements

Trang hiển thị các thông báo và việc cần làm

Có thanh filter theo: tất cả thông báo, thông báo hôm nay (mặc định), thông báo đã đánh dấu hoàn thành

Mỗi thông báo sẽ là 1 thẻ có nguồn từ ai (và lớp nào đối với giáo viên), tiêu đề, thời gian đăng, hạn hoàn thành ("không có hạn" nếu không được đặt) và một đoạn ngắn của thông báo

Gồm 2 hạng mục: thông báo trường học (quản trị viên) trên cùng và thông báo lớp của các giáo viên ở dưới:

- Được nhóm và sắp xếp theo lớp mà học sinh đó tham gia cùng thời gian tạo
- Gồm những thông báo, lịch, công việc, bình chọn mà giáo viên đăng
- Ấn vào chuyển tới /announcements/:\<id\> và hiện đầy đủ thông báo như kiểu gmail.
- Thông báo có thể kèm link tới bên thứ ba hoặc tới bài học, bài tập của giáo viên giao.

Api: MSW (Mock Service Worker) chặn post request, xác thực xem học sinh có học lớp mà thông báo thuộc về không (không cần với thông báo admin) rồi mới điều hướng hoặc 404

### Bài tập: 

Có thanh filter theo: tất cả, chưa hoàn thành (mặc định), đã đánh dấu hoàn thành, bài tập chung (bài tập do admin đăng hoặc giáo viên công khai mà ai cũng xem được)

Được nhóm và sắp xếp theo lớp mà học sinh đó tham gia cùng thời gian tạo

Mỗi bài tập sẽ là 1 thẻ có nguồn từ ai lớp nào, tên bài, thời gian đăng, hạn hoàn thành ("không có hạn" nếu không được đặt) và một đoạn ngắn của đề bài

ấn vào sẽ chuyển tới '/class/:\<classname-id\>/excercise?name=excerciseName\>' hiển thị đầy đủ nội dung bài tập

Một '/class/:\<classname-id\>/excercise?name=excerciseName\>' cũng sẽ có nút 'làm bài' điều hướng đến codespace của học sinh cùng tạo thêm folder có tên là tên bài tập ở root (của codespace học sinh). Trong đó có problem.md chứa đề bài bài.

API: MSW (Mock Service Worker) chặn post request, xác thực xem học sinh có học lớp mà bài tập thuộc về không (không cần với bài tập chung) rồi mới điều hướng hoặc 404

### Lớp:

Hiển thị các lớp học

Có filter:

- Đang học (mặc định), tất cả
- Thanh tìm kiếm theo tên hoặc mã lớp

Mỗi lớp là một thẻ có bìa lớp (mặc định hoặc giáo viên đặt), Tên lớp, các ngôn ngữ lập trình chính, một đoạn ngắn của mô tả lớp.

ấn vào sẽ chuyển tới '/class/:\<classname-id\>/about' hiển thị đầy đủ nội thông tin lớp do giáo viên đặt cùng nút 'tham gia lớp' gửi yêu cầu vào lớp đến giáo viên trừ khi đó là lớp public.

### Code space:

Nếu học sinh chưa liên kết với một tài khoản GitHub, yêu cầu học sinh liên kết (có nút 'hướng dẫn' mở một modal hoặc tương tự để cho học sinh biết cơ bản)

Mô phỏng vscode mà Harvard's CS50 sử dụng với các tính năng cơ bản:

- file explorer với root là tên học sinh
- syntax highlighting theo file extension
- terminal emulator: terminal gần giống thật đầy đủ chức năng nhưng bị sandbox để không có vấn đề bảo mật. Đủ các command line tools như check50, python interpreter, clang (or any c / c++ compiler) ...
- chạy code qua terminal
- Có một nút 'đề bài' ở trên terminal. Nó sẽ quét folder mà terminal đang mở và tạo một 'split window' bên trái hiển thị đề bài. Người dùng có thể kéo để tuỳ chỉnh độ rộng của 'split window' này
- một command line ultility như sau: người dùng nhập "check \<tenlop-id\>/"
- Hướng dẫn sử dụng giao diện, biên dịch / thông dịch, chạy code qua terminal

Expose một python api hơi hướng neovim để người dùng tuỳ chỉnh toàn bộ giao diện hiển thị đối với bản thân bằng code, nó nên được đặt ở root với tên là config.py. Phải đảm bảo bảo mật. Ví dụ:
```
code_editor.font_size = 10
all.theme.list # this list all the themes avalable
all.theme.set = 'blossom' # set theme for all pages to be blossom style.
```
#### Code check:

Check code sử dụng check50
