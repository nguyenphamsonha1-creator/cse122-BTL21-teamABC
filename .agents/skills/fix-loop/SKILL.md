---
name: fix-loop
description: Quy trình sửa dự án CodeSkill từng việc một theo git workflow. Dùng khi được giao bất kỳ việc sửa lỗi, refactor hay thêm tính năng nào trong repo này.
---

# Quy trình sửa CodeSkill (BẢN NHÁP v0.2)

Ưu tiên: khi mâu thuẫn với `AGENTS.md` hoặc skill `git-workflow`, làm theo file này. Không bắt buộc ký commit hay DCO.

## 1. Luật cứng
- Mỗi lần một việc trong mục 5: một issue, một nhánh từ `main`, một PR.
- KHÔNG code trước khi người dùng trả lời đồng ý với kế hoạch.
- KHÔNG merge, push `main`, dùng `--force`, hay xóa nhánh.
- KHÔNG xóa, skip hay nới lỏng test để cho xanh. Test cũ sai thì giải thích trong kế hoạch.
- Không thêm dependency ngoài những gì đã nêu trong kế hoạch.
- Không nói "đã chạy được" nếu không dán output.
- Gặp điều mơ hồ, phát sinh ngoài kế hoạch, hoặc sửa hai lần vẫn đỏ: dừng và hỏi.

## 2. Vòng lặp cho mỗi việc
1. `git fetch origin && git switch main && git pull --ff-only`. Working tree bẩn thì dừng.
2. Lấy việc chưa xong đầu tiên ở mục 5. Kiểm tra lỗi còn tồn tại không; không còn thì báo lại và dừng.
3. Gửi kế hoạch (mẫu mục 3), rồi DỪNG chờ duyệt.
4. Tạo issue (`gh issue create`) và nhánh `<type>/<issue>-<mo-ta-tieng-anh>`.
5. Sửa lỗi: viết test tái hiện, chạy cho thấy đỏ, rồi sửa. Tính năng: viết test theo tiêu chí hoàn thành.
6. `npm test && npm run build`. Thay đổi giao diện thì mở trình duyệt thử ở 1280px và 375px.
7. Đọc lại `git diff`; bỏ mọi thay đổi không thuộc việc này.
8. Chia thành các commit nhỏ theo Conventional Commits (mô tả tiếng Việt). `git fetch && git rebase origin/main`, chạy lại test, push.
9. Mở PR (mẫu mục 4), đưa link, rồi DỪNG. Chỉ sang việc mới khi người dùng báo đã merge.

Có review: sửa bằng commit mới trên cùng nhánh. Đã push mà phải rebase lại thì hỏi trước khi dùng `--force-with-lease`.

## 3. Mẫu kế hoạch (tối đa khoảng 15 dòng)
- Việc: mã và tên
- Tái hiện: các bước, kết quả hiện tại
- Cách sửa và file sẽ đụng
- Kiểm thử
- Rủi ro, câu hỏi

## 4. Mẫu mô tả PR
- `## Chức năng`
- `## Vì sao lỗi xảy ra` (2–3 câu dễ hiểu, để người phụ trách giải thích lại được)
- `## Kết quả đạt được` (output test, build, cách thử tay)
- `Closes #<issue>`

## 5. Backlog (làm đúng thứ tự, đánh dấu `[x]` ngay trong PR của việc đó)

### Giai đoạn 0: dọn PR tồn đọng (agent chuẩn bị, người bấm)
Cũng gửi kế hoạch và chờ duyệt. Không áp dụng "một nhánh từ main" cho P0.1 và P0.2.
- [x] P0.1 Agent thử merge #241 trên nhánh cục bộ, chạy test và build, báo cáo. **Người merge.**
- [x] P0.2 Agent thử gộp đỉnh chuỗi (#243), chạy test, build, mở thử các trang, báo cáo. **Người đổi base của #243 sang `main` và merge bằng merge commit.** Sau đó agent được đóng các PR đã nằm trong đó, kèm ghi chú, khi người dùng đồng ý.
- [x] P0.3 Agent viết workflow CI chạy `npm ci`, test, build và mở PR. **Người merge và bật branch protection** (cần quyền admin repo).

### Giai đoạn 1: lỗi đúng sai
- [x] P1.1 Đổi bài hoặc bấm "Mở trên IDE" không làm mất code (lưu theo từng user và từng bài)
- [x] P1.2 Bài nộp ghi đúng người đang đăng nhập, lưu cả code, assignmentId, thời gian thật
- [x] P1.3 Cảnh báo dán code hiện ngay; bấm "Ẩn" không xóa cờ
- [x] P1.4 Test case giảng viên nhập chạy đúng; bỏ danh sách `rule` viết cứng
- [x] P1.5 Code khởi đầu không chứa đáp án
- [x] P1.6 Menu sinh viên không còn link chết hay menu con bị cắt
- [x] P1.7 "Kiểm tra cú pháp" và thanh trạng thái không báo sai

### Giai đoạn 2: đăng nhập và quyền (giả lập)
- [x] P2.1 Đăng nhập bằng email và mật khẩu, vai trò theo đúng domain
- [x] P2.2 Chặn trang theo vai trò, dùng `403.html`; bỏ việc trang tự gán vai trò
- [x] P2.3 Gỡ đăng ký; chỉ admin tạo tài khoản bằng email trường; tài khoản bị khóa không đăng nhập được
- [x] P2.4 Sinh viên chỉ thấy bài nộp của mình
- [x] P2.5 README ghi rõ đây là xác thực giả lập

### Giai đoạn 3: layout chung
- [x] P3.1 Tạo `src/components/layout.js` (navbar, toast, 3 cỡ bề rộng)
- [x] P3.2 Chuyển trang admin sang layout chung
- [x] P3.3 Chuyển trang giảng viên sang layout chung
- [x] P3.4 Chuyển trang sinh viên sang layout chung
- [x] P3.5 Chuyển trang khách sang layout chung

### Giai đoạn 4: dữ liệu qua json-server
- [x] P4.1 `src/lib/api.js` là nơi duy nhất gọi dữ liệu; địa chỉ lấy từ `VITE_API_URL`; script `npm run api`
- [x] P4.2 Chuẩn hóa `db.json`: 8 thực thể, mỗi thực thể 5–8 bản ghi, liên kết bằng id
- [x] P4.3 Khung trạng thái tải/rỗng/lỗi dùng chung + `quizQuestions` (qua `src/lib/data/quiz.js`, không fallback dữ liệu cũ)
- [x] P4.4 `notes` (lọc theo `userId`, sửa lỗi thấy ghi chú của nhau)
- [x] P4.5 `topics`, `languages` (bảng tham chiếu)
- [x] P4.6 `assignments` + `testCases` (PR lớn nhất, hai bảng phải đi cùng)
- [x] P4.7 `users` và đăng nhập (thử lại cả chặn quyền và tài khoản khóa)
- [x] P4.8 `submissions` + `submissionResults` (lưu dở dang thì phải báo lỗi)
- [ ] P4.9 Các bảng phụ: bài giảng, khóa học, điểm danh, thông báo... (chia 2–3 PR) — PR1+PR2 đã mở (#309); còn questions/feedbacks/attendance/leaderboard (PR3)
- [ ] P4.10 Xóa `hydrateDB()` và `db.js` (chỉ làm khi không còn ai import)

Luật chung cho P4.3–P4.10:
- Một PR chuyển **toàn bộ** chỗ đọc và ghi của một thực thể.
- Trang không gọi `api.js` trực tiếp mà qua module riêng trong `src/lib/data/`.
- Mỗi màn hình có đủ trạng thái tải, rỗng, lỗi (kèm nút thử lại); khi API lỗi không âm thầm quay về dữ liệu cũ.
- Session và code đang viết dở vẫn nằm ở `localStorage`.
- Luôn thử cú pháp lọc/xóa trực tiếp trên `json-server` bản đang cài trước khi viết code.

### Giai đoạn 5: hoàn thiện MVP (mục 11 của đề xuất)
- [ ] P5.1 CRUD đủ 8 thực thể, xóa thì lưu trữ và có xác nhận
- [ ] P5.2 Giảng viên chấm: xem code, cho điểm, nhận xét, trả lời câu hỏi, xử lý góp ý
- [ ] P5.3 Thay dữ liệu giả (chạy ví dụ, XP, tỉ lệ gặp khó) bằng tính toán thật
- [ ] P5.4 Terminal giả lập: `ls`, `cd`, `mkdir`, `touch`, `cat`, chạy file Python/C++
- [ ] P5.5 Hướng dẫn cài đặt cục bộ xuất ra được

### Giai đoạn 6: mục 8 của đề xuất
Mỗi việc phải được chia nhỏ và duyệt phạm vi trước khi làm.
- [ ] P6.1 Giảng viên: mẫu soạn bài, theme, câu đố, tải tài liệu, hồ sơ
- [ ] P6.2 Lịch, lập nhóm, thông báo
- [ ] P6.3 Phân tích tiến độ lớp và từng sinh viên
- [ ] P6.4 Ghi chú, đoạn mã đã lưu, lộ trình cá nhân
- [ ] P6.5 Admin Panel cấu hình nội dung các trang
- [ ] P6.6 Tùy biến giao diện bằng `config.py`: chỉ cho phép danh sách thiết lập an toàn
- [ ] P6.7 Debugger, Git và `live-server` trong terminal
- [ ] P6.8 Chống gian lận, lạm dụng AI, spam, tài khoản giả

## 6. Giới hạn
- Ngoài phạm vi: họp trực tuyến. Không làm; nút hoặc thông báo giả về phòng họp thì gỡ bỏ (gộp vào P5.3).
- json-server không xác thực được ai. KHÔNG đưa nó công khai lên VPS khi chưa có lớp xác thực phía trước; đó là một việc riêng phải lên kế hoạch.
- Tính năng nào chỉ giả lập phải ghi nhãn "mô phỏng" trên giao diện. Không tạo kết quả bịa.
