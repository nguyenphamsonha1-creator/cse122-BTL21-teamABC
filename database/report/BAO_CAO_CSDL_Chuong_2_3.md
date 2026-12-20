# BÁO CÁO BÀI TẬP LỚN MÔN CƠ SỞ DỮ LIỆU

## Hệ thống quản lý khóa học trực tuyến Codeskill

**Chương 2. Phân tích và thiết kế cơ sở dữ liệu**

**Chương 3. Cài đặt và khai thác cơ sở dữ liệu**

> Tài liệu này được xây dựng từ ba tệp định hướng của nhóm: `planning.md`, `planning_2.md`, `database_draft.md`, và đối chiếu với giao diện website Codeskill trong thư mục `public/`.
>
> Script SQL Server đi kèm:
> - `../sql/01_schema.sql` — tạo database, bảng, khóa, ràng buộc.
> - `../sql/02_data.sql` — nạp dữ liệu mẫu, mỗi bảng từ 20 bản ghi.
> - `../sql/03_queries.sql` — 18 truy vấn khai thác, UPDATE, DELETE và minh họa ràng buộc.
>
> Sơ đồ ER: `erd-codeskill.png` (bản SVG: `erd-codeskill.svg`).

---

# CHƯƠNG 2. PHÂN TÍCH VÀ THIẾT KẾ CƠ SỞ DỮ LIỆU

## 2.1. Giới thiệu bài toán

### 2.1.1. Mục đích của hệ thống

Codeskill là hệ thống quản lý học tập (LMS) phục vụ việc dạy và học lập trình trực tuyến. Hệ thống cho phép giảng viên tạo khóa học, tổ chức nội dung theo chương và trang, giao bài tập lập trình, chấm bài tự động; cho phép người học tìm khóa học, ghi danh, học bài, nộp code và theo dõi kết quả; cho phép quản trị viên quản lý tài khoản, khóa học và chất lượng nội dung.

Cơ sở dữ liệu CodeskillDB được xây dựng nhằm:

1. Lưu trữ tập trung tài khoản, hồ sơ và vai trò người dùng.
2. Quản lý khóa học, chương, trang nội dung và bài tập code.
3. Quản lý ghi danh của người học vào từng khóa.
4. Lưu lịch sử nộp bài, kết quả chấm và bộ test của bài tập.
5. Lưu đánh giá khóa học để hỗ trợ tìm kiếm, gợi ý và đánh giá chất lượng.
6. Cung cấp dữ liệu cho trang chủ, trang học tập, trang giảng viên và trang quản trị.
7. Bảo đảm tính đúng đắn của dữ liệu bằng khóa chính, khóa ngoại, ràng buộc duy nhất và ràng buộc kiểm tra.

Phạm vi của bài tập lớn tập trung vào các nghiệp vụ lõi nêu trên. Các chức năng mở rộng như diễn đàn, thông báo, lịch học, ghi chú cá nhân và điểm danh chưa đưa vào mô hình quan hệ của bản này; nếu triển khai đầy đủ, chúng được bổ sung thành các bảng độc lập mà không thay đổi các quan hệ lõi.

### 2.1.1b. Cơ chế đăng nhập bằng email trường

Codeskill không có chức năng tự tạo tài khoản và không lưu mật khẩu. Người dùng đăng nhập bằng **email do trường cấp** thông qua dịch vụ xác thực của trường (SSO hoặc OTP gửi về email). Sau khi xác thực, hệ thống đọc email và xác định vai trò:

| Dạng email | Vai trò | Ghi chú |
|---|---|---|
| `*@gv.edu.vn` | `INSTRUCTOR` | Giảng viên |
| `*@sv.edu.vn` | `LEARNER` | Học viên |
| `*@codeskill.edu.vn` | `APP_ADMIN` | Quản trị viên do trường chỉ định |

Vai trò không do người dùng chọn. Nếu email không thuộc các miền hợp lệ, hệ thống từ chối đăng nhập. Tài khoản có thể được đồng bộ từ danh sách email của trường; lần đăng nhập đầu tiên cập nhật họ tên và thời điểm đăng nhập, không tạo mật khẩu. Quy tắc này được kiểm tra ở tầng ứng dụng và được củng cố bằng ràng buộc `CK_Users_EmailRole` trong CSDL.

### 2.1.2. Đối tượng quản lý

Hệ thống quản lý các đối tượng chính sau:

| Nhóm đối tượng | Đối tượng cụ thể |
|---|---|
| Người dùng | Quản trị viên, giảng viên, học viên |
| Tổ chức giảng dạy | Nhóm giảng viên, thành viên nhóm, vai trò trong nhóm |
| Nội dung đào tạo | Khóa học, chương, trang nội dung |
| Học tập | Ghi danh, trạng thái ghi danh, loại ghi danh |
| Thực hành | Bài tập code, ngôn ngữ lập trình, bộ test |
| Kết quả | Bài nộp, điểm, thời gian chạy, lỗi |
| Phản hồi | Đánh giá khóa học, số sao, nhận xét |

### 2.1.3. Các nghiệp vụ chính

1. **Quản lý tài khoản:** đăng nhập bằng email trường, xác định vai trò từ email, khóa tài khoản; không có đăng ký và không lưu mật khẩu.
2. **Quản lý nhóm giảng viên:** tạo nhóm, thêm thành viên, phân vai trò quản trị nhóm.
3. **Quản lý khóa học:** tạo khóa, gán giảng viên phụ trách, gán nhóm, đặt cấp độ và trạng thái xuất bản.
4. **Quản lý nội dung:** tạo chương, tạo trang, sắp xếp thứ tự, đặt chế độ công khai hoặc chỉ học viên.
5. **Quản lý ghi danh:** người học gửi yêu cầu, giảng viên duyệt hoặc từ chối, theo dõi trạng thái học.
6. **Quản lý bài tập:** tạo bài tập gắn với trang, chọn ngôn ngữ, điểm tối đa và giới hạn thời gian.
7. **Quản lý bộ test:** thêm dữ liệu vào, kết quả mong đợi, cờ ẩn và trọng số.
8. **Quản lý bài nộp:** lưu mã nguồn, trạng thái chấm, điểm, thời gian chạy và thông báo lỗi.
9. **Quản lý đánh giá:** mỗi học viên đánh giá mỗi khóa tối đa một lần.
10. **Tra cứu và thống kê:** tìm khóa, xem tiến độ, thống kê số học viên, điểm trung bình, bài tập khó.

### 2.1.4. Các quy tắc nghiệp vụ

Các quy tắc dưới đây là cơ sở để xác định thực thể, mối liên kết và ràng buộc toàn vẹn.

| Mã | Quy tắc nghiệp vụ |
|---|---|
| BR-01 | Mỗi tài khoản có một email trường duy nhất. Vai trò suy ra từ email: `@gv.edu.vn` → `INSTRUCTOR`, `@sv.edu.vn` → `LEARNER`, `@codeskill.edu.vn` → `APP_ADMIN`. Người dùng không tự chọn vai trò. |
| BR-01b | Không có chức năng đăng ký tài khoản. Người dùng đăng nhập bằng email trường qua SSO/OTP; CSDL không lưu mật khẩu. Email ngoài miền trường bị từ chối. |
| BR-02 | Mỗi khóa học do đúng một giảng viên phụ trách; một giảng viên có thể phụ trách nhiều khóa. |
| BR-03 | Một khóa học có thể thuộc một nhóm giảng viên hoặc chưa thuộc nhóm nào. |
| BR-04 | Một khóa học gồm nhiều chương; mỗi chương thuộc đúng một khóa; thứ tự chương trong một khóa là duy nhất. |
| BR-05 | Một chương gồm nhiều trang; mỗi trang thuộc đúng một chương; thứ tự trang trong một chương là duy nhất. |
| BR-06 | Một trang có thể có tối đa một bài tập code; mỗi bài tập thuộc đúng một trang. |
| BR-07 | Một bài tập có nhiều test case; mỗi test case thuộc đúng một bài tập. |
| BR-08 | Một học viên có thể ghi danh nhiều khóa; một khóa có nhiều học viên. Mỗi cặp (người dùng, khóa) chỉ có một bản ghi ghi danh. |
| BR-09 | Ghi danh có hai loại: khách (`GUEST`) và học viên (`STUDENT`). Trạng thái gồm chờ duyệt, đã duyệt, từ chối, hoàn thành, bỏ học, hết hạn. |
| BR-10 | Một bài tập nhận nhiều bài nộp; mỗi bài nộp thuộc đúng một bài tập và một người dùng. |
| BR-11 | Điểm bài nộp nằm trong khoảng 0–10; điểm tối đa của bài tập lớn hơn 0 và không quá 100. |
| BR-12 | Mỗi người dùng đánh giá mỗi khóa tối đa một lần; số sao từ 1 đến 5. |
| BR-13 | Chỉ khóa ở trạng thái `PUBLISHED` mới hiển thị cho người học trên trang chủ và trang tìm kiếm. |
| BR-14 | Trang `PUBLIC` cho phép khách xem thử; trang `ENROLLED_ONLY` chỉ dành cho người đã ghi danh. |
| BR-15 | Ghi danh ở trạng thái khác `PENDING` phải có người duyệt. |
| BR-16 | Không xóa cứng khóa học, bài tập hoặc người dùng đang được tham chiếu; phải xử lý dữ liệu con trước. |

## 2.2. Xác định thực thể và thuộc tính

### 2.2.1. Danh sách thực thể

Mô hình có 11 thực thể, vượt yêu cầu tối thiểu 8 thực thể cho nhóm 5 sinh viên.

| # | Thực thể | Ý nghĩa | Thuộc tính chính | Khóa chính |
|---|---|---|---|---|
| 1 | `Users` | Tài khoản người dùng | `UserID`, `Email`, `FullName`, `AccountType`, `Status`, `CreatedAt`, `LastLoginAt` | `UserID` |
| 2 | `InstructorGroups` | Nhóm giảng viên | `GroupID`, `GroupName`, `Description`, `CreatedBy`, `CreatedAt` | `GroupID` |
| 3 | `InstructorGroupMembers` | Thành viên của nhóm giảng viên | `GroupID`, `UserID`, `GroupRole`, `JoinedAt` | (`GroupID`, `UserID`) |
| 4 | `Courses` | Khóa học | `CourseID`, `InstructorID`, `GroupID`, `Title`, `Slug`, `Description`, `Level`, `Status`, `CreatedAt` | `CourseID` |
| 5 | `Chapters` | Chương của khóa học | `ChapterID`, `CourseID`, `Title`, `OrderIndex` | `ChapterID` |
| 6 | `CoursePages` | Trang nội dung | `PageID`, `ChapterID`, `Title`, `OrderIndex`, `Visibility` | `PageID` |
| 7 | `Enrollments` | Ghi danh khóa học | `EnrollmentID`, `UserID`, `CourseID`, `EnrollType`, `Status`, `RequestedAt`, `ReviewedBy`, `ReviewedAt` | `EnrollmentID` |
| 8 | `Exercises` | Bài tập code | `ExerciseID`, `PageID`, `Title`, `Statement`, `LanguageName`, `MaxScore`, `TimeLimitMs` | `ExerciseID` |
| 9 | `TestCases` | Bộ test của bài tập | `TestCaseID`, `ExerciseID`, `InputData`, `ExpectedOutput`, `IsHidden`, `Weight` | `TestCaseID` |
| 10 | `Submissions` | Bài nộp của người dùng | `SubmissionID`, `ExerciseID`, `UserID`, `LanguageName`, `SourceCode`, `Status`, `Score`, `RuntimeMs`, `ErrorMessage`, `SubmittedAt` | `SubmissionID` |
| 11 | `Reviews` | Đánh giá khóa học | `ReviewID`, `CourseID`, `UserID`, `Rating`, `Comment`, `CreatedAt` | `ReviewID` |

### 2.2.2. Thuộc tính phức hợp, đa trị và thuộc tính dẫn xuất

- **Thuộc tính phức hợp:** `FullName` (họ và tên) có thể tách thành họ, tên đệm, tên. Trong mô hình quan hệ, `FullName` được lưu thành một thuộc tính nguyên tố để đơn giản hóa hiển thị và tìm kiếm; ứng dụng có thể tách khi cần.
- **Thuộc tính đa trị:** mô hình ER mở rộng ban đầu có `Tags` (thẻ) và `Links` (liên kết cá nhân). Khi chuyển sang mô hình quan hệ, các thuộc tính này được tách thành bảng nối nếu cần. Bản giới hạn của bài tập chưa triển khai hai thuộc tính này để giữ phạm vi lõi.
- **Thuộc tính dẫn xuất:** `SoHocVien` của khóa học, `DiemTrungBinh` của bài tập, `TongLanNop` của học viên. Các giá trị này không lưu trong bảng mà tính bằng `COUNT`, `AVG`, `SUM` khi truy vấn để tránh dư thừa. `AccountType` được suy ra từ `Email` khi đăng nhập và lưu lại để truy vấn; ràng buộc `CK_Users_EmailRole` bảo đảm giá trị lưu khớp với miền email.
- **Thuộc tính khóa:** `Email`, `Slug`, `GroupName` là các thuộc tính duy nhất, tạo khóa dự phòng ngoài khóa chính.
- **Thuộc tính đa trị dưới dạng quan hệ:** quan hệ nhiều–nhiều như người dùng–nhóm, người dùng–khóa, bài tập–bài nộp được biểu diễn bằng bảng trung gian thay vì nhét nhiều giá trị vào một cột.

### 2.2.3. Miền giá trị của các thuộc tính quan trọng

| Thuộc tính | Kiểu dữ liệu | Miền giá trị / ràng buộc |
|---|---|---|
| `Email` | `NVARCHAR(120)` | Email trường, duy nhất, thuộc miền `gv.edu.vn`, `sv.edu.vn` hoặc `codeskill.edu.vn` |
| `AccountType` | `VARCHAR(20)` | `APP_ADMIN`, `INSTRUCTOR`, `LEARNER`; phải khớp với miền email |
| `Status` (Users) | `VARCHAR(20)` | `ACTIVE`, `LOCKED`, `UNVERIFIED` |
| `Level` | `VARCHAR(20)` | `BEGINNER`, `INTERMEDIATE`, `ADVANCED` |
| `Status` (Courses) | `VARCHAR(20)` | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| `Visibility` | `VARCHAR(20)` | `PUBLIC`, `ENROLLED_ONLY` |
| `EnrollType` | `VARCHAR(20)` | `GUEST`, `STUDENT` |
| `Status` (Enrollments) | `VARCHAR(20)` | `PENDING`, `APPROVED`, `REJECTED`, `COMPLETED`, `DROPPED`, `EXPIRED` |
| `LanguageName` | `VARCHAR(30)` | `Python`, `C`, `C++`, `JavaScript`, `SQL`, `Java` |
| `Status` (Submissions) | `VARCHAR(20)` | `PENDING`, `ACCEPTED`, `WRONG_ANSWER`, `COMPILE_ERROR`, `RUNTIME_ERROR`, `TIME_LIMIT` |
| `Rating` | `TINYINT` | 1–5 |
| `Score` | `DECIMAL(5,2)` | 0–10 hoặc `NULL` |
| `MaxScore` | `DECIMAL(5,2)` | Lớn hơn 0, không quá 100 |

## 2.3. Xác định các mối liên kết

### 2.3.1. Bảng mối liên kết

| # | Mối liên kết | Bản số | Diễn giải |
|---|---|---|---|
| 1 | `Users` – `InstructorGroups` | 1 – N | Một người tạo nhiều nhóm; mỗi nhóm có một người tạo. |
| 2 | `Users` – `InstructorGroups` (thành viên) | N – N | Một giảng viên thuộc nhiều nhóm; một nhóm có nhiều giảng viên. Bảng nối `InstructorGroupMembers` có thuộc tính `GroupRole`, `JoinedAt`. |
| 3 | `Users` (giảng viên) – `Courses` | 1 – N | Một giảng viên phụ trách nhiều khóa; mỗi khóa có đúng một giảng viên. |
| 4 | `InstructorGroups` – `Courses` | 1 – N (tùy chọn) | Một nhóm có nhiều khóa; khóa có thể chưa thuộc nhóm (`GroupID` NULL). |
| 5 | `Courses` – `Chapters` | 1 – N | Một khóa có nhiều chương; mỗi chương thuộc một khóa. |
| 6 | `Chapters` – `CoursePages` | 1 – N | Một chương có nhiều trang; mỗi trang thuộc một chương. |
| 7 | `CoursePages` – `Exercises` | 1 – 0..1 | Mỗi trang có tối đa một bài tập; mỗi bài tập thuộc đúng một trang. |
| 8 | `Exercises` – `TestCases` | 1 – N | Một bài tập có nhiều test case. |
| 9 | `Exercises` – `Submissions` | 1 – N | Một bài tập nhận nhiều bài nộp. |
| 10 | `Users` – `Submissions` | 1 – N | Một người dùng nộp nhiều bài. |
| 11 | `Users` – `Courses` (ghi danh) | N – N | Một người học ghi danh nhiều khóa; một khóa có nhiều người học. Bảng nối `Enrollments`. |
| 12 | `Users` – `Courses` (đánh giá) | N – N | Một người đánh giá nhiều khóa; một khóa có nhiều đánh giá. Bảng nối `Reviews`, mỗi cặp chỉ một lần. |

Mô hình có 12 mối liên kết, vượt yêu cầu tối thiểu 7 mối liên kết.

### 2.3.2. Thuộc tính của mối liên kết

- `InstructorGroupMembers`: `GroupRole`, `JoinedAt`.
- `Enrollments`: `EnrollType`, `Status`, `RequestedAt`, `ReviewedBy`, `ReviewedAt`.
- `Reviews`: `Rating`, `Comment`, `CreatedAt`.
- `Submissions`: là thực thể yếu phụ thuộc vào `Exercises` và `Users`, có các thuộc tính riêng `SourceCode`, `Status`, `Score`, `RuntimeMs`, `ErrorMessage`, `SubmittedAt`.
- `TestCases`: là thực thể yếu phụ thuộc vào `Exercises`, có `InputData`, `ExpectedOutput`, `IsHidden`, `Weight`.

## 2.4. Xây dựng mô hình ER

### 2.4.1. Mô hình ER mở rộng

Ở bước phân tích ban đầu, nhóm xác định thêm một số thuộc tính và quan hệ mở rộng:

1. `Users` có thuộc tính đa trị `Links` (liên kết mạng xã hội) và thuộc tính phức hợp `FullName`.
2. `Courses` có thuộc tính đa trị `Tags` (thẻ chủ đề) và `Languages` (nhiều ngôn ngữ lập trình).
3. `Courses` có thuộc tính dẫn xuất `TotalStudents`.
4. `Exercises` có quan hệ 1–N với `TestCases`.
5. `Enrollments` là thực thể kết hợp giữa `Users` và `Courses`, có thuộc tính riêng.

Mô hình mở rộng giúp nhìn rõ nghiệp vụ nhưng có các thuộc tính đa trị chưa chuẩn hóa. Ví dụ, nếu lưu `Tags` dưới dạng chuỗi `"Python, SQL, Cơ sở dữ liệu"` trong một cột thì việc tìm kiếm và kiểm soát trùng lặp sẽ khó.

### 2.4.2. Tinh chỉnh thành mô hình ER hạn chế

Nhóm thực hiện các bước tinh chỉnh:

- **Bước 1 — Loại bỏ thuộc tính dẫn xuất khỏi lưu trữ.** `TotalStudents`, `AverageRating` được tính từ `Enrollments` và `Reviews`.
- **Bước 2 — Xử lý thuộc tính đa trị.** Nếu cần thẻ và ngôn ngữ, tạo `Tags`, `CourseTags`, `ProgrammingLanguages`, `CourseLanguages`. Bản giới hạn chưa đưa các bảng này vào vì phạm vi đồ án tập trung vào luồng học và chấm bài; các thuộc tính này không ảnh hưởng đến khóa ngoại lõi.
- **Bước 3 — Chuyển quan hệ N–N thành thực thể kết hợp.** `InstructorGroupMembers`, `Enrollments`, `Reviews` trở thành bảng riêng.
- **Bước 4 — Xác định thực thể yếu.** `TestCases` phụ thuộc vào `Exercises`; `Submissions` phụ thuộc vào `Exercises` và `Users`.
- **Bước 5 — Chuẩn hóa tên và kiểu dữ liệu.** Dùng mã số nguyên cho khóa chính, `NVARCHAR` cho chuỗi tiếng Việt, `VARCHAR` cho mã trạng thái.

Kết quả là mô hình ER hạn chế gồm 11 thực thể và 12 mối liên kết. Mô hình này bảo đảm mỗi thuộc tính là nguyên tố, không còn nhóm lặp, và mọi quan hệ nhiều–nhiều đều có bảng nối.

### 2.4.3. Sơ đồ ER

![Sơ đồ ER Codeskill](erd-codeskill.png)

**Hình 2.1. Sơ đồ ER của hệ thống Codeskill**

Giải thích các quan hệ chính:

- `Users` 1–N `Courses`: một giảng viên tạo nhiều khóa, mỗi khóa có một giảng viên. Khóa ngoại `Courses.InstructorID`.
- `Courses` 1–N `Chapters`: một khóa gồm nhiều chương. Khóa ngoại `Chapters.CourseID`.
- `Chapters` 1–N `CoursePages`: một chương gồm nhiều trang. Khóa ngoại `CoursePages.ChapterID`.
- `CoursePages` 1–0..1 `Exercises`: một trang có tối đa một bài tập. Ràng buộc duy nhất trên `Exercises.PageID`.
- `Exercises` 1–N `TestCases`: một bài tập có nhiều bộ test.
- `Users` N–N `Courses` qua `Enrollments`: một người học ghi danh nhiều khóa, một khóa có nhiều người học.
- `Users` N–N `Courses` qua `Reviews`: mỗi người đánh giá mỗi khóa một lần.
- `Users` N–N `InstructorGroups` qua `InstructorGroupMembers`: một giảng viên có thể ở nhiều nhóm, một nhóm có nhiều giảng viên.

### 2.4.4. Giải thích quá trình tinh chỉnh

Ví dụ, ban đầu có thể gộp thông tin giảng viên vào khóa học:

`KhoaHocNhap(MaKhoaHoc, TieuDe, MaGiangVien, EmailGiangVien, MaNhom, TenNhom)`

Cách lưu này gây dư thừa: email giảng viên lặp lại ở mỗi khóa, tên nhóm lặp lại ở mỗi khóa. Khi giảng viên đổi email, phải sửa nhiều dòng và có nguy cơ không nhất quán. Mô hình hạn chế tách thành:

- `Courses(CourseID, Title, InstructorID, GroupID, ...)`
- `Users(UserID, Email, ...)`
- `InstructorGroups(GroupID, GroupName, ...)`

Nhờ đó mỗi thông tin chỉ được lưu một lần. Đây cũng là cơ sở cho phần kiểm tra BCNF ở mục 2.7.

## 2.5. Chuyển mô hình ER sang mô hình quan hệ

### 2.5.1. Các quan hệ kết quả

Ký hiệu: **PK** là khóa chính, *FK* là khóa ngoại, **UQ** là ràng buộc duy nhất.

1. **Users**(**UserID**, **UQ** Email, FullName, AccountType, Status, CreatedAt, LastLoginAt)
2. **InstructorGroups**(**GroupID**, **UQ** GroupName, Description, *CreatedBy*, CreatedAt)
3. **InstructorGroupMembers**(**PK** GroupID, **PK** UserID, GroupRole, JoinedAt)
   - *GroupID* → `InstructorGroups(GroupID)`
   - *UserID* → `Users(UserID)`
4. **Courses**(**CourseID**, *InstructorID*, *GroupID*, Title, **UQ** Slug, Description, Level, Status, CreatedAt)
   - *InstructorID* → `Users(UserID)`
   - *GroupID* → `InstructorGroups(GroupID)`, cho phép NULL
5. **Chapters**(**ChapterID**, *CourseID*, Title, OrderIndex, **UQ**(CourseID, OrderIndex))
   - *CourseID* → `Courses(CourseID)`
6. **CoursePages**(**PageID**, *ChapterID*, Title, OrderIndex, Visibility, **UQ**(ChapterID, OrderIndex))
   - *ChapterID* → `Chapters(ChapterID)`
7. **Enrollments**(**EnrollmentID**, *UserID*, *CourseID*, EnrollType, Status, RequestedAt, *ReviewedBy*, ReviewedAt, **UQ**(UserID, CourseID))
   - *UserID* → `Users(UserID)`
   - *CourseID* → `Courses(CourseID)`
   - *ReviewedBy* → `Users(UserID)`
8. **Exercises**(**ExerciseID**, *PageID*, Title, Statement, LanguageName, MaxScore, TimeLimitMs, **UQ** PageID)
   - *PageID* → `CoursePages(PageID)`
9. **TestCases**(**TestCaseID**, *ExerciseID*, InputData, ExpectedOutput, IsHidden, Weight)
   - *ExerciseID* → `Exercises(ExerciseID)`
10. **Submissions**(**SubmissionID**, *ExerciseID*, *UserID*, LanguageName, SourceCode, Status, Score, RuntimeMs, ErrorMessage, SubmittedAt)
    - *ExerciseID* → `Exercises(ExerciseID)`
    - *UserID* → `Users(UserID)`
11. **Reviews**(**ReviewID**, *CourseID*, *UserID*, Rating, Comment, CreatedAt, **UQ**(CourseID, UserID))
    - *CourseID* → `Courses(CourseID)`
    - *UserID* → `Users(UserID)`

### 2.5.2. Bảng khóa và ràng buộc

| Quan hệ | Khóa chính | Khóa ngoại | Ràng buộc duy nhất / kiểm tra |
|---|---|---|---|
| Users | UserID | — | Email; AccountType; Status; Email có `@` và `.`; AccountType khớp miền email |
| InstructorGroups | GroupID | CreatedBy → Users | GroupName |
| InstructorGroupMembers | GroupID, UserID | GroupID → Groups; UserID → Users | GroupRole ∈ {ADMIN, MEMBER} |
| Courses | CourseID | InstructorID → Users; GroupID → Groups | Slug; Level; Status |
| Chapters | ChapterID | CourseID → Courses | (CourseID, OrderIndex); OrderIndex > 0 |
| CoursePages | PageID | ChapterID → Chapters | (ChapterID, OrderIndex); Visibility |
| Enrollments | EnrollmentID | UserID → Users; CourseID → Courses; ReviewedBy → Users | (UserID, CourseID); EnrollType; Status; trạng thái khác PENDING phải có ReviewedBy |
| Exercises | ExerciseID | PageID → CoursePages | PageID; LanguageName; MaxScore; TimeLimitMs |
| TestCases | TestCaseID | ExerciseID → Exercises | Weight > 0; ExpectedOutput khác rỗng |
| Submissions | SubmissionID | ExerciseID → Exercises; UserID → Users | Status; Score 0–10; RuntimeMs ≥ 0 |
| Reviews | ReviewID | CourseID → Courses; UserID → Users | (CourseID, UserID); Rating 1–5 |

### 2.5.3. Quan hệ 1–1 và 1–N

- `CoursePages` – `Exercises` là quan hệ 1–0..1. Trong mô hình quan hệ, khóa ngoại `PageID` nằm ở `Exercises` và có ràng buộc `UNIQUE`, nên mỗi trang chỉ có tối đa một bài tập.
- `Users` – `Courses` là 1–N. Khóa ngoại `InstructorID` nằm ở `Courses`, nên mỗi khóa chỉ thuộc một giảng viên.
- `Courses` – `Chapters` và `Chapters` – `CoursePages` là 1–N. Khóa ngoại nằm ở phía "N".
- `InstructorGroupMembers`, `Enrollments`, `Reviews` là các bảng nối cho quan hệ N–N, có khóa chính riêng hoặc khóa chính ghép.

## 2.6. Xác định các phụ thuộc hàm

### 2.6.1. Ký hiệu

Với quan hệ `R(A, B, C, ...)`, `X → Y` nghĩa là mỗi giá trị của `X` xác định duy nhất một giá trị của `Y`. `X` là **determinant** (vế trái). `X⁺` là bao đóng của `X`.

### 2.6.2. Danh sách phụ thuộc hàm

1. **Users**
   - `UserID → Email, FullName, AccountType, Status, CreatedAt, LastLoginAt`
   - `Email → UserID, FullName, AccountType, Status, CreatedAt, LastLoginAt`
2. **InstructorGroups**
   - `GroupID → GroupName, Description, CreatedBy, CreatedAt`
   - `GroupName → GroupID, Description, CreatedBy, CreatedAt`
3. **InstructorGroupMembers**
   - `(GroupID, UserID) → GroupRole, JoinedAt`
4. **Courses**
   - `CourseID → InstructorID, GroupID, Title, Slug, Description, Level, Status, CreatedAt`
   - `Slug → CourseID, InstructorID, GroupID, Title, Description, Level, Status, CreatedAt`
5. **Chapters**
   - `ChapterID → CourseID, Title, OrderIndex`
   - `(CourseID, OrderIndex) → ChapterID, Title`
6. **CoursePages**
   - `PageID → ChapterID, Title, OrderIndex, Visibility`
   - `(ChapterID, OrderIndex) → PageID, Title, Visibility`
7. **Enrollments**
   - `EnrollmentID → UserID, CourseID, EnrollType, Status, RequestedAt, ReviewedBy, ReviewedAt`
   - `(UserID, CourseID) → EnrollmentID, EnrollType, Status, RequestedAt, ReviewedBy, ReviewedAt`
8. **Exercises**
   - `ExerciseID → PageID, Title, Statement, LanguageName, MaxScore, TimeLimitMs`
   - `PageID → ExerciseID, Title, Statement, LanguageName, MaxScore, TimeLimitMs`
9. **TestCases**
   - `TestCaseID → ExerciseID, InputData, ExpectedOutput, IsHidden, Weight`
10. **Submissions**
    - `SubmissionID → ExerciseID, UserID, LanguageName, SourceCode, Status, Score, RuntimeMs, ErrorMessage, SubmittedAt`
11. **Reviews**
    - `ReviewID → CourseID, UserID, Rating, Comment, CreatedAt`
    - `(CourseID, UserID) → ReviewID, Rating, Comment, CreatedAt`

### 2.6.3. Khóa dự phòng

| Quan hệ | Khóa chính | Khóa dự phòng |
|---|---|---|
| Users | UserID | Email |
| InstructorGroups | GroupID | GroupName |
| Courses | CourseID | Slug |
| Chapters | ChapterID | (CourseID, OrderIndex) |
| CoursePages | PageID | (ChapterID, OrderIndex) |
| Enrollments | EnrollmentID | (UserID, CourseID) |
| Exercises | ExerciseID | PageID |
| Reviews | ReviewID | (CourseID, UserID) |
| InstructorGroupMembers | (GroupID, UserID) | Không có |
| TestCases | TestCaseID | Không có |
| Submissions | SubmissionID | Không có |

### 2.6.4. Ví dụ tính bao đóng

Xét `Users` với tập phụ thuộc hàm:

- `UserID → Email, FullName, AccountType, Status`
- `Email → UserID`

Tính `UserID⁺`:

1. Khởi tạo `UserID⁺ = {UserID}`.
2. Áp dụng `UserID → Email, FullName, AccountType, Status`, thêm các thuộc tính này.
3. `UserID⁺ = {UserID, Email, FullName, AccountType, Status}`.
4. Không còn phụ thuộc hàm nào thêm thuộc tính mới.

Vì `UserID⁺` chứa toàn bộ thuộc tính của `Users`, `UserID` là khóa. Tương tự, `Email⁺` cũng chứa toàn bộ thuộc tính nhờ `Email → UserID` và `UserID → ...`, nên `Email` là khóa dự phòng.

Với `Enrollments`:

- `EnrollmentID → UserID, CourseID`
- `(UserID, CourseID) → EnrollmentID`

`(UserID, CourseID)⁺` chứa `EnrollmentID`, sau đó chứa toàn bộ thuộc tính còn lại. Vậy `(UserID, CourseID)` là khóa dự phòng. Ràng buộc `UNIQUE(UserID, CourseID)` bảo đảm điều này trong CSDL.

### 2.6.5. Phụ thuộc hàm bắc cầu cần loại bỏ

Trong bảng nháp `KhoaHocNhap`:

- `CourseID → InstructorID, GroupID, Title`
- `InstructorID → InstructorEmail`
- `GroupID → GroupName`

Ta có `CourseID → InstructorID → InstructorEmail`, nên `InstructorEmail` phụ thuộc bắc cầu vào `CourseID`. Tương tự, `GroupName` phụ thuộc bắc cầu qua `GroupID`. Các phụ thuộc bắc cầu này là nguyên nhân gây dư thừa và dị thường cập nhật. Mục 2.7 trình bày cách phân rã.

## 2.7. Kiểm tra chuẩn BCNF

### 2.7.1. Định nghĩa

Quan hệ `R` đạt **BCNF** nếu với mọi phụ thuộc hàm không tầm thường `X → Y`, `X` là siêu khóa của `R`. Nói cách khác, mọi determinant phải xác định toàn bộ bản ghi.

Quy trình kiểm tra:

1. Xác định tất cả phụ thuộc hàm không tầm thường.
2. Xác định các khóa của quan hệ.
3. Với mỗi phụ thuộc hàm, kiểm tra vế trái có phải siêu khóa không.
4. Nếu có phụ thuộc hàm vi phạm, phân rã quan hệ.
5. Kiểm tra phân rã không mất thông tin và bảo toàn phụ thuộc.

### 2.7.2. Kết quả kiểm tra các quan hệ cuối

| Quan hệ | Phụ thuộc hàm chính | Determinant có phải siêu khóa? | Kết luận |
|---|---|---|---|
| Users | UserID → …; Email → … | Có (UserID, Email đều là khóa) | BCNF |
| InstructorGroups | GroupID → …; GroupName → … | Có | BCNF |
| InstructorGroupMembers | (GroupID, UserID) → GroupRole, JoinedAt | Có | BCNF |
| Courses | CourseID → …; Slug → … | Có | BCNF |
| Chapters | ChapterID → …; (CourseID, OrderIndex) → … | Có | BCNF |
| CoursePages | PageID → …; (ChapterID, OrderIndex) → … | Có | BCNF |
| Enrollments | EnrollmentID → …; (UserID, CourseID) → … | Có | BCNF |
| Exercises | ExerciseID → …; PageID → … | Có | BCNF |
| TestCases | TestCaseID → … | Có | BCNF |
| Submissions | SubmissionID → … | Có | BCNF |
| Reviews | ReviewID → …; (CourseID, UserID) → … | Có | BCNF |

Các quan hệ cuối đều đạt BCNF vì mọi determinant đều là khóa chính hoặc khóa dự phòng. Các thuộc tính không khóa như `FullName`, `Title`, `Status` chỉ phụ thuộc vào khóa, không xác định thuộc tính khác.

### 2.7.3. Phân rã quan hệ nháp vi phạm BCNF

Xét quan hệ nháp:

`KhoaHocNhap(CourseID, Title, InstructorID, InstructorEmail, GroupID, GroupName)`

Phụ thuộc hàm:

- `CourseID → Title, InstructorID, GroupID`
- `InstructorID → InstructorEmail`
- `GroupID → GroupName`

Khóa của quan hệ là `CourseID`. Các determinant `InstructorID` và `GroupID` không phải siêu khóa, nên `KhoaHocNhap` không đạt BCNF.

**Phân rã 1:** tách thông tin giảng viên.

`R1(CourseID, Title, InstructorID, GroupID)`  
`R2(InstructorID, InstructorEmail)`

Giao của `R1` và `R2` là `InstructorID`; `InstructorID → InstructorEmail` nên phép nối không mất thông tin.

**Phân rã 2:** tách thông tin nhóm.

`R11(CourseID, Title, InstructorID, GroupID)`  
`R12(GroupID, GroupName)`

Giao là `GroupID`; `GroupID → GroupName` nên phép nối không mất thông tin.

**Kết quả cuối:**

- `Courses(CourseID, Title, InstructorID, GroupID)`
- `Users(UserID, Email, ...)` — chứa `InstructorID` và email
- `InstructorGroups(GroupID, GroupName, ...)`

Các quan hệ này đạt BCNF. Việc tách giúp email giảng viên và tên nhóm chỉ lưu một lần, tránh dị thường khi cập nhật hoặc xóa.

### 2.7.4. Kiểm tra phân rã không mất thông tin

Với phân rã `R = R1 ⋈ R2`, điều kiện không mất thông tin là giao của hai lược đồ phải chứa khóa của ít nhất một lược đồ con.

- `R1 ∩ R2 = {InstructorID}` và `InstructorID → R2` (trong `Users`), nên `R1 ⋈ R2` khôi phục đúng dữ liệu ban đầu.
- `R11 ∩ R12 = {GroupID}` và `GroupID → R12` (trong `InstructorGroups`), nên phép nối cũng không mất thông tin.

Phân rã cũng bảo toàn phụ thuộc vì mỗi phụ thuộc hàm ban đầu nằm trọn trong một quan hệ con hoặc suy ra được từ các quan hệ con.

### 2.7.5. Nhận xét

Mô hình cuối đạt BCNF nhưng không ép buộc một số quy tắc nghiệp vụ phức tạp ở mức CSDL, ví dụ:

- Chỉ người có `AccountType = 'INSTRUCTOR'` mới được làm `Courses.InstructorID`.
- Chỉ học viên mới được ghi danh.
- Không cho giảng viên ghi danh khóa của chính mình.

Các quy tắc này cần được kiểm tra ở tầng ứng dụng hoặc bằng trigger. Trong phạm vi bài tập, các ràng buộc khóa ngoại, `CHECK`, `UNIQUE` đã xử lý phần lớn lỗi dữ liệu cơ bản.

## 2.8. Đối chiếu mô hình với website Codeskill

Mô hình dữ liệu được thiết kế bám theo các khu vực chức năng của website trong `public/`, đặc biệt là trang chủ `index.html`, trang học tập và trang giảng viên.

| Khu vực trên website | Dữ liệu sử dụng | Bảng / cột tương ứng |
|---|---|---|
| Trang chủ: khóa học nổi bật | Danh sách khóa đã xuất bản | `Courses` lọc `Status = 'PUBLISHED'` |
| Trang chủ: thống kê | Số khóa, số người học, số bài nộp | `COUNT` trên `Courses`, `Users`, `Enrollments`, `Submissions` |
| Trang chủ: đánh giá | Sao và nhận xét | `Reviews` |
| Đăng nhập bằng email trường / phân quyền | Email trường, vai trò suy ra từ email | `Users.Email`, `Users.AccountType`, `Users.Status` |
| Hồ sơ cá nhân | Tên, email, ảnh, giới thiệu | `Users` (bản đầy đủ có thêm hồ sơ mở rộng) |
| Bài giảng / lộ trình | Chương và trang | `Chapters`, `CoursePages` |
| Trang học bài | Trạng thái công khai | `CoursePages.Visibility` |
| Soạn thảo và nộp bài | Đề bài, ngôn ngữ, bộ test | `Exercises`, `TestCases` |
| Chấm bài | Kết quả từng lần nộp | `Submissions` |
| Giảng viên: quản lý khóa | Khóa theo giảng viên | `Courses.InstructorID` |
| Giảng viên: nhóm | Nhóm và thành viên | `InstructorGroups`, `InstructorGroupMembers` |
| Giảng viên: ghi danh | Duyệt học viên | `Enrollments` |
| Quản trị viên | Tài khoản, trạng thái khóa | `Users`, `Courses.Status` |

**Nguyên tắc đồng bộ:**

1. Website không có form đăng ký. Người dùng đăng nhập bằng email trường; ứng dụng ánh xạ `@gv.edu.vn` → giảng viên, `@sv.edu.vn` → học viên, `@codeskill.edu.vn` → quản trị viên. CSDL không lưu mật khẩu.
2. Website chỉ hiển thị khóa `PUBLISHED`; CSDL lưu cả `DRAFT` và `ARCHIVED` để giảng viên soạn trước.
3. Người chưa ghi danh chỉ xem được trang `PUBLIC`; trang `ENROLLED_ONLY` cần bản ghi `Enrollments` hợp lệ.
4. Nút nộp bài chỉ ghi vào `Submissions` khi có `ExerciseID` và `UserID` hợp lệ.
5. Điểm hiển thị trên giao diện lấy từ `Submissions.Score`; điểm cao nhất dùng `MAX(Score)`.
6. Đánh giá trên trang chủ lấy từ `Reviews`; mỗi người chỉ đánh giá một lần nhờ `UNIQUE(CourseID, UserID)`.
7. Dữ liệu demo trên GitHub Pages dùng `localStorage`; khi có backend, các API sẽ đọc/ghi đúng các bảng trong mô hình này.
8. Khi demo tĩnh, nút chọn vai trò chỉ là mô phỏng. Bản có backend phải bỏ chọn vai trò thủ công và lấy vai trò từ email trường.

---

# CHƯƠNG 3. CÀI ĐẶT VÀ KHAI THÁC CƠ SỞ DỮ LIỆU

## 3.1. Môi trường cài đặt

- Hệ quản trị CSDL: **Microsoft SQL Server 2019** hoặc mới hơn.
- Công cụ: **SQL Server Management Studio (SSMS)** hoặc Azure Data Studio.
- Collation đề nghị: `Vietnamese_CI_AS` hoặc `SQL_Latin1_General_CP1_CI_AS`; các cột tiếng Việt dùng `NVARCHAR`.
- Thứ tự chạy:
  1. `../sql/01_schema.sql`
  2. `../sql/02_data.sql`
  3. `../sql/03_queries.sql`

> Các script đã được chạy thử trên **Microsoft SQL Server 2025 Express (17.0)** bằng `sqlcmd`. Schema, dữ liệu và 18 truy vấn chạy thành công; các câu kiểm tra ràng buộc trả đúng lỗi 2627 và 547. Khi nộp báo cáo, vẫn nên chạy lại trong SSMS và chụp ảnh kết quả để làm minh chứng trực quan.

## 3.2. Tạo cơ sở dữ liệu

```sql
IF DB_ID(N'CodeskillDB') IS NULL
BEGIN
    CREATE DATABASE CodeskillDB;
END;
GO

USE CodeskillDB;
GO
```

Đoạn lệnh kiểm tra database đã tồn tại hay chưa. Cách này cho phép chạy lại script mà không báo lỗi "database already exists".

## 3.3. Tạo các bảng

### 3.3.1. Thứ tự tạo bảng

Phải tạo bảng cha trước bảng con:

1. `Users`
2. `InstructorGroups`
3. `InstructorGroupMembers`
4. `Courses`
5. `Chapters`
6. `CoursePages`
7. `Enrollments`
8. `Exercises`
9. `TestCases`
10. `Submissions`
11. `Reviews`

Khi xóa, dùng thứ tự ngược lại để tránh vi phạm khóa ngoại.

### 3.3.2. Ví dụ tạo bảng Users

```sql
CREATE TABLE dbo.Users (
    UserID          INT             NOT NULL,
    Email           NVARCHAR(120)   NOT NULL,
    FullName        NVARCHAR(100)   NOT NULL,
    AccountType     VARCHAR(20)     NOT NULL,
    Status          VARCHAR(20)     NOT NULL CONSTRAINT DF_Users_Status DEFAULT ('ACTIVE'),
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT (SYSDATETIME()),
    LastLoginAt     DATETIME2(0)    NULL,

    CONSTRAINT PK_Users PRIMARY KEY (UserID),
    CONSTRAINT UQ_Users_Email UNIQUE (Email),
    CONSTRAINT CK_Users_AccountType
        CHECK (AccountType IN ('APP_ADMIN', 'INSTRUCTOR', 'LEARNER')),
    CONSTRAINT CK_Users_Status
        CHECK (Status IN ('ACTIVE', 'LOCKED', 'UNVERIFIED')),
    CONSTRAINT CK_Users_Email
        CHECK (Email LIKE N'%@%.%'),
    CONSTRAINT CK_Users_EmailRole
        CHECK (
            (Email LIKE N'%@gv.edu.vn' AND AccountType = 'INSTRUCTOR')
            OR (Email LIKE N'%@sv.edu.vn' AND AccountType = 'LEARNER')
            OR (Email LIKE N'%@codeskill.edu.vn' AND AccountType IN ('APP_ADMIN', 'INSTRUCTOR'))
        )
);
GO
```

Bảng không có cột mật khẩu. Ứng dụng xác thực với dịch vụ email trường, sau đó ghi `Email`, `FullName`, `AccountType`, `LastLoginAt`. Ràng buộc `CK_Users_EmailRole` bảo đảm không thể gán sai vai trò bằng tay.

### 3.3.3. Ví dụ tạo bảng có khóa ngoại

```sql
CREATE TABLE dbo.Courses (
    CourseID        INT             NOT NULL,
    InstructorID    INT             NOT NULL,
    GroupID         INT             NULL,
    Title           NVARCHAR(200)   NOT NULL,
    Slug            VARCHAR(160)    NOT NULL,
    Description     NVARCHAR(1000)  NULL,
    Level           VARCHAR(20)     NOT NULL,
    Status          VARCHAR(20)     NOT NULL CONSTRAINT DF_Courses_Status DEFAULT ('DRAFT'),
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Courses_CreatedAt DEFAULT (SYSDATETIME()),

    CONSTRAINT PK_Courses PRIMARY KEY (CourseID),
    CONSTRAINT UQ_Courses_Slug UNIQUE (Slug),
    CONSTRAINT FK_Courses_Instructors
        FOREIGN KEY (InstructorID) REFERENCES dbo.Users(UserID),
    CONSTRAINT FK_Courses_Groups
        FOREIGN KEY (GroupID) REFERENCES dbo.InstructorGroups(GroupID),
    CONSTRAINT CK_Courses_Level
        CHECK (Level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    CONSTRAINT CK_Courses_Status
        CHECK (Status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);
GO
```

`GroupID` cho phép `NULL` vì quy tắc BR-03: khóa học có thể chưa thuộc nhóm.

### 3.3.4. Khóa chính ghép

Bảng `InstructorGroupMembers` dùng khóa chính ghép để mỗi giảng viên chỉ thuộc một nhóm một lần:

```sql
CREATE TABLE dbo.InstructorGroupMembers (
    GroupID         INT             NOT NULL,
    UserID          INT             NOT NULL,
    GroupRole       VARCHAR(20)     NOT NULL,
    JoinedAt        DATETIME2(0)    NOT NULL CONSTRAINT DF_GroupMembers_JoinedAt DEFAULT (SYSDATETIME()),

    CONSTRAINT PK_InstructorGroupMembers PRIMARY KEY (GroupID, UserID),
    CONSTRAINT FK_GroupMembers_Groups
        FOREIGN KEY (GroupID) REFERENCES dbo.InstructorGroups(GroupID),
    CONSTRAINT FK_GroupMembers_Users
        FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_GroupMembers_Role
        CHECK (GroupRole IN ('ADMIN', 'MEMBER'))
);
GO
```

### 3.3.5. Ràng buộc duy nhất và ràng buộc kiểm tra

Các ràng buộc quan trọng:

| Ràng buộc | Bảng | Ý nghĩa |
|---|---|---|
| `UQ_Users_Email` | Users | Không trùng email |
| `UQ_Courses_Slug` | Courses | Đường dẫn khóa học không trùng |
| `UQ_Chapters_CourseOrder` | Chapters | Thứ tự chương không trùng trong một khóa |
| `UQ_CoursePages_ChapterOrder` | CoursePages | Thứ tự trang không trùng trong một chương |
| `UQ_Enrollments_UserCourse` | Enrollments | Một người chỉ ghi danh một khóa một lần |
| `UQ_Exercises_Page` | Exercises | Một trang có tối đa một bài tập |
| `UQ_Reviews_CourseUser` | Reviews | Một người đánh giá một khóa một lần |
| `CK_Enrollments_Review` | Enrollments | Trạng thái khác PENDING phải có người duyệt |
| `CK_Submissions_Score` | Submissions | Điểm từ 0 đến 10 |
| `CK_Reviews_Rating` | Reviews | Số sao từ 1 đến 5 |

### 3.3.6. Chỉ mục

Các chỉ mục hỗ trợ truy vấn theo khóa ngoại và lọc trạng thái:

```sql
CREATE INDEX IX_Courses_Instructor ON dbo.Courses(InstructorID);
CREATE INDEX IX_Chapters_Course ON dbo.Chapters(CourseID);
CREATE INDEX IX_Pages_Chapter ON dbo.CoursePages(ChapterID);
CREATE INDEX IX_Enrollments_CourseStatus ON dbo.Enrollments(CourseID, Status);
CREATE INDEX IX_Exercises_Page ON dbo.Exercises(PageID);
CREATE INDEX IX_Submissions_ExerciseUser ON dbo.Submissions(ExerciseID, UserID);
CREATE INDEX IX_Submissions_SubmittedAt ON dbo.Submissions(SubmittedAt);
CREATE INDEX IX_Reviews_Course ON dbo.Reviews(CourseID);
GO
```

## 3.4. Nhập dữ liệu

### 3.4.1. Số lượng bản ghi

Script `02_data.sql` nạp dữ liệu với số lượng như sau:

| Bảng | Số bản ghi | Ghi chú |
|---|---:|---|
| Users | 20 | 2 quản trị, 5 giảng viên, 13 học viên |
| InstructorGroups | 20 | Mỗi nhóm có mô tả |
| InstructorGroupMembers | 40 | Mỗi nhóm có 1 admin và 1 thành viên |
| Courses | 20 | Nhiều cấp độ, nhiều trạng thái |
| Chapters | 24 | 10 khóa đầu có 2 chương |
| CoursePages | 30 | 6 chương đầu có 2 trang |
| Enrollments | 36 | Đủ 6 trạng thái, có ghi danh khách |
| Exercises | 22 | 6 ngôn ngữ |
| TestCases | 30 | Có test ẩn, có trọng số |
| Submissions | 30 | Nhiều trạng thái chấm |
| Reviews | 25 | Số sao 2–5, có nhận xét |

Tất cả bảng đều có ít nhất 20 bản ghi, đáp ứng yêu cầu.

### 3.4.2. Dữ liệu biên và dữ liệu trùng

Script cố ý tạo các trường hợp đặc biệt:

- `Courses.CourseID = 20` có `GroupID = NULL`: khóa chưa thuộc nhóm.
- Khóa 15–20 chưa có chương: kiểm tra truy vấn `LEFT JOIN` và khóa không có nội dung.
- Trang 23–30 chưa có bài tập: kiểm tra quan hệ 1–0..1.
- Bài tập 16–22 chưa có bài nộp: kiểm tra `NOT EXISTS`.
- Ghi danh `PENDING` có `ReviewedBy = NULL`; các trạng thái khác có người duyệt.
- Nhiều người cùng `AccountType`, nhiều khóa cùng `Level`, nhiều bài nộp cùng `Status`: dữ liệu trùng ở thuộc tính không khóa để kiểm thử `GROUP BY`.
- Có ghi danh `GUEST`, `STUDENT`; có bài nộp `COMPILE_ERROR`, `TIME_LIMIT`, `RUNTIME_ERROR`.
- Có đánh giá 2 sao và 5 sao để kiểm tra `MIN`, `MAX`, `AVG`.

### 3.4.3. Ví dụ câu lệnh INSERT

```sql
INSERT INTO dbo.Users
(UserID, Email, FullName, AccountType, Status, CreatedAt, LastLoginAt)
VALUES
(1, N'admin@codeskill.edu.vn', N'Quản trị Hệ thống', 'APP_ADMIN', 'ACTIVE', '2026-01-02', '2026-12-12 08:15:00'),
(3, N'anhlm@gv.edu.vn', N'Lê Minh Anh', 'INSTRUCTOR', 'ACTIVE', '2026-01-05', '2026-12-12 07:45:00'),
(8, N'han.ng@sv.edu.vn', N'Nguyễn Gia Hân', 'LEARNER', 'ACTIVE', '2026-02-01', '2026-12-12 19:00:00');
GO
```

Ba email thuộc ba miền khác nhau, tương ứng ba vai trò. Không có câu lệnh tạo mật khẩu.

```sql
INSERT INTO dbo.Enrollments
(EnrollmentID, UserID, CourseID, EnrollType, Status, RequestedAt, ReviewedBy, ReviewedAt)
VALUES
(1, 8, 1, 'STUDENT', 'COMPLETED', '2026-09-02', 3, '2026-09-03'),
(5, 12, 2, 'STUDENT', 'PENDING', '2026-09-06', NULL, NULL),
(7, 13, 3, 'GUEST', 'REJECTED', '2026-09-08', 5, '2026-09-09');
GO
```

### 3.4.4. Kiểm tra sau khi nạp

```sql
SELECT 'Users' AS TableName, COUNT(*) AS SoBanGhi FROM dbo.Users
UNION ALL SELECT 'InstructorGroups', COUNT(*) FROM dbo.InstructorGroups
UNION ALL SELECT 'InstructorGroupMembers', COUNT(*) FROM dbo.InstructorGroupMembers
UNION ALL SELECT 'Courses', COUNT(*) FROM dbo.Courses
UNION ALL SELECT 'Chapters', COUNT(*) FROM dbo.Chapters
UNION ALL SELECT 'CoursePages', COUNT(*) FROM dbo.CoursePages
UNION ALL SELECT 'Enrollments', COUNT(*) FROM dbo.Enrollments
UNION ALL SELECT 'Exercises', COUNT(*) FROM dbo.Exercises
UNION ALL SELECT 'TestCases', COUNT(*) FROM dbo.TestCases
UNION ALL SELECT 'Submissions', COUNT(*) FROM dbo.Submissions
UNION ALL SELECT 'Reviews', COUNT(*) FROM dbo.Reviews;
GO
```

## 3.5. Kiểm tra ràng buộc toàn vẹn

Phần này minh họa việc CSDL ngăn dữ liệu không hợp lệ. Các câu lệnh gây lỗi được để trong dấu chú thích trong `03_queries.sql`; khi chạy thử, bỏ chú thích từng câu.

| Mã | Hành vi sai | Ràng buộc | Lỗi SQL Server dự kiến |
|---|---|---|---|
| L1 | Thêm `UserID = 1` lần nữa | `PK_Users` | 2627: vi phạm khóa chính |
| L2 | Thêm email `admin@codeskill.edu.vn` | `UQ_Users_Email` | 2627: vi phạm ràng buộc duy nhất |
| L2b | Gán email `@sv.edu.vn` cho tài khoản `INSTRUCTOR` | `CK_Users_EmailRole` | 547: vai trò không khớp email |
| L3 | Thêm khóa với `InstructorID = 999` | `FK_Courses_Instructors` | 547: vi phạm khóa ngoại |
| L4 | Đánh giá 6 sao | `CK_Reviews_Rating` | 547: vi phạm CHECK |
| L5 | Bài nộp có trạng thái `DONE` | `CK_Submissions_Status` | 547: vi phạm CHECK |
| L6 | Ghi danh trùng cặp (8, 1) | `UQ_Enrollments_UserCourse` | 2627: vi phạm ràng buộc duy nhất |
| L7 | Xóa khóa học đang có chương | `FK_Chapters_Courses` | 547: vi phạm khóa ngoại |

Ví dụ kiểm tra trùng khóa chính:

```sql
-- Chạy câu này sẽ lỗi 2627
INSERT INTO dbo.Users
(UserID, Email, FullName, AccountType)
VALUES
(1, N'khac@sv.edu.vn', N'Người dùng khác', 'LEARNER');
```

Ví dụ kiểm tra khóa ngoại:

```sql
-- Chạy câu này sẽ lỗi 547
INSERT INTO dbo.Courses
(CourseID, InstructorID, Title, Slug, Level, Status)
VALUES
(99, 999, N'Khóa học lỗi', 'khoa-hoc-loi', 'BEGINNER', 'DRAFT');
```

Ví dụ kiểm tra CHECK:

```sql
-- Chạy câu này sẽ lỗi 547
INSERT INTO dbo.Reviews
(ReviewID, CourseID, UserID, Rating, Comment, CreatedAt)
VALUES
(99, 1, 8, 6, N'Sai số sao', '2026-12-01');
```

Nhờ các ràng buộc này, dữ liệu sai không thể vào bảng, kể cả khi ứng dụng gửi yêu cầu không hợp lệ.

## 3.6. Cập nhật và xóa dữ liệu

### 3.6.1. Cập nhật trạng thái khóa học

```sql
BEGIN TRANSACTION;
    UPDATE dbo.Courses
    SET Status = 'PUBLISHED'
    WHERE CourseID = 14 AND Status = 'DRAFT';

    SELECT CourseID, Title, Status
    FROM dbo.Courses
    WHERE CourseID = 14;
COMMIT TRANSACTION;
GO
```

Câu lệnh có điều kiện `Status = 'DRAFT'` để tránh xuất bản nhầm khóa đã lưu trữ.

### 3.6.2. Cập nhật giới hạn thời gian

```sql
BEGIN TRANSACTION;
    UPDATE dbo.Exercises
    SET TimeLimitMs = 3000
    WHERE LanguageName = 'Python' AND TimeLimitMs < 3000;

    SELECT ExerciseID, Title, LanguageName, TimeLimitMs
    FROM dbo.Exercises
    WHERE LanguageName = 'Python';
COMMIT TRANSACTION;
GO
```

### 3.6.3. Xóa một đánh giá

```sql
BEGIN TRANSACTION;
    DELETE FROM dbo.Reviews WHERE ReviewID = 25;
    SELECT COUNT(*) AS ConLai FROM dbo.Reviews;
COMMIT TRANSACTION;
GO
```

### 3.6.4. Xóa ghi danh bị từ chối

```sql
BEGIN TRANSACTION;
    SELECT COUNT(*) AS TruocKhiXoa
    FROM dbo.Enrollments
    WHERE CourseID = 16 AND Status = 'REJECTED';

    DELETE FROM dbo.Enrollments
    WHERE CourseID = 16 AND Status = 'REJECTED';

    SELECT COUNT(*) AS SauKhiXoa
    FROM dbo.Enrollments
    WHERE CourseID = 16 AND Status = 'REJECTED';
COMMIT TRANSACTION;
GO
```

Dùng `BEGIN TRANSACTION` và `COMMIT` để nhóm thao tác. Nếu cần hoàn tác khi thử nghiệm, dùng `ROLLBACK`.

### 3.6.5. Xóa có kiểm soát khóa ngoại

Không thể xóa khóa học khi còn chương tham chiếu. Muốn xóa, phải xóa theo thứ tự:

1. `Reviews`, `Enrollments`, `Submissions` liên quan.
2. `TestCases`, `Exercises`.
3. `CoursePages`, `Chapters`.
4. `Courses`.

Trong thực tế nên dùng `Status = 'ARCHIVED'` thay vì xóa cứng để giữ lịch sử học tập.

## 3.7. Khai thác cơ sở dữ liệu bằng truy vấn SQL

Chương này trình bày 18 truy vấn, chia thành 3 mức. Toàn bộ mã nguồn nằm trong `../sql/03_queries.sql`.

### 3.7.1. Mức 1 — Truy vấn cơ bản

#### Q1. Hiển thị tài khoản đang hoạt động

```sql
SELECT UserID, FullName, Email, AccountType, Status, CreatedAt
FROM dbo.Users
WHERE Status = 'ACTIVE'
ORDER BY AccountType, FullName;
```

**Mục đích:** kiểm tra danh sách tài khoản và sắp xếp theo loại, tên. **Kết quả mong đợi:** chỉ các dòng `ACTIVE`, không có tài khoản `LOCKED` hoặc `UNVERIFIED`.

#### Q2. Khóa học đã xuất bản kèm giảng viên

```sql
SELECT c.CourseID, c.Title, u.FullName AS InstructorName, c.Level, c.Status
FROM dbo.Courses AS c
JOIN dbo.Users AS u ON u.UserID = c.InstructorID
WHERE c.Status = 'PUBLISHED'
ORDER BY c.Title;
```

**Mục đích:** lấy dữ liệu cho trang chủ và trang tìm kiếm. **Kết quả mong đợi:** không có khóa `DRAFT` hoặc `ARCHIVED`.

#### Q3. Bài tập Python hoặc SQL có điểm tối đa từ 10

```sql
SELECT ExerciseID, Title, LanguageName, MaxScore, TimeLimitMs
FROM dbo.Exercises
WHERE LanguageName IN ('Python', 'SQL')
  AND MaxScore >= 10
ORDER BY LanguageName, Title;
```

**Mục đích:** lọc bài tập theo ngôn ngữ và điểm. **Kết quả mong đợi:** các bài Python/SQL có `MaxScore = 10`.

#### Q4. Yêu cầu ghi danh đang chờ duyệt

```sql
SELECT e.EnrollmentID, u.FullName AS LearnerName, c.Title AS CourseTitle,
       e.EnrollType, e.RequestedAt
FROM dbo.Enrollments AS e
JOIN dbo.Users AS u ON u.UserID = e.UserID
JOIN dbo.Courses AS c ON c.CourseID = e.CourseID
WHERE e.Status = 'PENDING'
ORDER BY e.RequestedAt;
```

**Mục đích:** cung cấp danh sách cho giảng viên duyệt ghi danh. **Kết quả mong đợi:** các dòng `PENDING`, có `ReviewedBy` NULL.

### 3.7.2. Mức 2 — Truy vấn nhiều bảng

#### Q5. Khóa học, nhóm giảng viên và giảng viên

```sql
SELECT c.CourseID, c.Title, c.Level, c.Status,
       u.FullName AS InstructorName,
       ISNULL(g.GroupName, N'Chưa vào nhóm') AS GroupName
FROM dbo.Courses AS c
JOIN dbo.Users AS u ON u.UserID = c.InstructorID
LEFT JOIN dbo.InstructorGroups AS g ON g.GroupID = c.GroupID
ORDER BY c.CourseID;
```

**Mục đích:** hiển thị khóa kể cả khi chưa thuộc nhóm. **Kết quả mong đợi:** khóa 20 có `GroupName = N'Chưa vào nhóm'`.

#### Q6. Thống kê số học viên đã duyệt/hoàn thành

```sql
SELECT c.CourseID, c.Title,
       COUNT(e.EnrollmentID) AS SoHocVien
FROM dbo.Courses AS c
LEFT JOIN dbo.Enrollments AS e
       ON e.CourseID = c.CourseID
      AND e.Status IN ('APPROVED', 'COMPLETED')
GROUP BY c.CourseID, c.Title
ORDER BY SoHocVien DESC, c.Title;
```

**Mục đích:** đếm học viên hợp lệ của từng khóa. **Kết quả mong đợi:** khóa không có học viên vẫn xuất hiện với `SoHocVien = 0` nhờ `LEFT JOIN`.

#### Q7. Khóa có từ 2 trang nội dung trở lên

```sql
SELECT c.CourseID, c.Title,
       COUNT(DISTINCT ch.ChapterID) AS SoChuong,
       COUNT(p.PageID) AS SoTrang
FROM dbo.Courses AS c
JOIN dbo.Chapters AS ch ON ch.CourseID = c.CourseID
JOIN dbo.CoursePages AS p ON p.ChapterID = ch.ChapterID
GROUP BY c.CourseID, c.Title
HAVING COUNT(p.PageID) >= 2
ORDER BY SoTrang DESC;
```

**Mục đích:** kiểm tra khóa có nội dung. **Kết quả mong đợi:** các khóa 1–6 có 4 trang; khóa không có chương bị loại.

#### Q8. Bài tập có điểm trung bình dưới 8

```sql
SELECT ex.ExerciseID, ex.Title,
       COUNT(s.SubmissionID) AS SoLanNop,
       AVG(s.Score) AS DiemTrungBinh,
       MIN(s.Score) AS DiemThapNhat,
       MAX(s.Score) AS DiemCaoNhat
FROM dbo.Exercises AS ex
JOIN dbo.Submissions AS s ON s.ExerciseID = ex.ExerciseID
WHERE s.Score IS NOT NULL
GROUP BY ex.ExerciseID, ex.Title
HAVING AVG(s.Score) < 8
ORDER BY DiemTrungBinh;
```

**Mục đích:** tìm bài tập khó. **Kết quả mong đợi:** chỉ bài có ít nhất một bài nộp có điểm; bài toàn lỗi biên dịch bị loại bởi `WHERE Score IS NOT NULL`.

#### Q9. Thống kê bài nộp của từng học viên

```sql
SELECT u.UserID, u.FullName,
       COUNT(s.SubmissionID) AS TongLanNop,
       SUM(CASE WHEN s.Status = 'ACCEPTED' THEN 1 ELSE 0 END) AS SoLanDung,
       AVG(s.Score) AS DiemTrungBinh,
       MAX(s.Score) AS DiemCaoNhat
FROM dbo.Users AS u
JOIN dbo.Submissions AS s ON s.UserID = u.UserID
GROUP BY u.UserID, u.FullName
ORDER BY DiemCaoNhat DESC, u.FullName;
```

**Mục đích:** tổng hợp kết quả học tập. **Kết quả mong đợi:** mỗi học viên một dòng; `SoLanDung` đếm bài `ACCEPTED`.

### 3.7.3. Mức 3 — Gom nhóm, hàm ngày tháng, chuỗi, tập hợp, truy vấn lồng

#### Q10. Bài nộp trong 30 ngày gần nhất

```sql
DECLARE @Today DATE = '2026-12-13';

SELECT s.SubmissionID, u.FullName, ex.Title,
       s.SubmittedAt,
       DATEDIFF(DAY, CAST(s.SubmittedAt AS DATE), @Today) AS SoNgayTruoc,
       FORMAT(s.SubmittedAt, 'MM/yyyy') AS ThangNop
FROM dbo.Submissions AS s
JOIN dbo.Users AS u ON u.UserID = s.UserID
JOIN dbo.Exercises AS ex ON ex.ExerciseID = s.ExerciseID
WHERE s.SubmittedAt >= DATEADD(DAY, -30, @Today)
ORDER BY s.SubmittedAt DESC;
```

**Mục đích:** lọc theo thời gian, dùng `DATEDIFF` và `FORMAT`. **Kết quả mong đợi:** các bài nộp từ 13/11/2026 đến 13/12/2026.

#### Q11. Chuẩn hóa tên và tách tên miền email

```sql
SELECT UserID,
       UPPER(LTRIM(RTRIM(FullName))) AS TenChuanHoa,
       LEN(LTRIM(RTRIM(FullName))) AS DoDaiTen,
       RIGHT(Email, LEN(Email) - CHARINDEX('@', Email)) AS TenMien
FROM dbo.Users
WHERE Email LIKE N'%@%.%'
ORDER BY TenMien, FullName;
```

**Mục đích:** dùng hàm chuỗi `UPPER`, `LTRIM`, `RTRIM`, `LEN`, `RIGHT`, `CHARINDEX`. **Kết quả mong đợi:** tên viết hoa, tên miền tách sau ký tự `@`.

#### Q15. Khóa học có số ghi danh lớn hơn trung bình

```sql
WITH ThongKe AS (
    SELECT CourseID, COUNT(*) AS SoGhiDanh
    FROM dbo.Enrollments
    GROUP BY CourseID
)
SELECT c.CourseID, c.Title, t.SoGhiDanh
FROM ThongKe AS t
JOIN dbo.Courses AS c ON c.CourseID = t.CourseID
WHERE t.SoGhiDanh > (SELECT AVG(SoGhiDanh * 1.0) FROM ThongKe)
ORDER BY t.SoGhiDanh DESC;
```

**Mục đích:** dùng CTE và truy vấn con trong `WHERE`. **Kết quả mong đợi:** các khóa có lượng ghi danh trên mức trung bình.

#### Q17. Điểm cao nhất của từng bài tập

```sql
SELECT ex.ExerciseID, ex.Title,
       (SELECT MAX(s.Score)
        FROM dbo.Submissions AS s
        WHERE s.ExerciseID = ex.ExerciseID) AS DiemCaoNhat
FROM dbo.Exercises AS ex
WHERE EXISTS (
    SELECT 1 FROM dbo.Submissions AS s
    WHERE s.ExerciseID = ex.ExerciseID
)
ORDER BY DiemCaoNhat DESC;
```

**Mục đích:** truy vấn con tương quan và `EXISTS`. **Kết quả mong đợi:** mỗi bài tập có ít nhất một bài nộp, kèm điểm cao nhất.

#### Q18. Xếp hạng học viên theo khóa

```sql
WITH DiemTheoKhoa AS (
    SELECT c.CourseID, c.Title AS CourseTitle, u.UserID, u.FullName,
           MAX(s.Score) AS DiemCaoNhat
    FROM dbo.Courses AS c
    JOIN dbo.Chapters AS ch ON ch.CourseID = c.CourseID
    JOIN dbo.CoursePages AS p ON p.ChapterID = ch.ChapterID
    JOIN dbo.Exercises AS ex ON ex.PageID = p.PageID
    JOIN dbo.Submissions AS s ON s.ExerciseID = ex.ExerciseID
    JOIN dbo.Users AS u ON u.UserID = s.UserID
    WHERE s.Score IS NOT NULL
    GROUP BY c.CourseID, c.Title, u.UserID, u.FullName
)
SELECT CourseID, CourseTitle, FullName, DiemCaoNhat,
       RANK() OVER (PARTITION BY CourseID ORDER BY DiemCaoNhat DESC) AS XepHang
FROM DiemTheoKhoa
ORDER BY CourseID, XepHang;
```

**Mục đích:** dùng hàm cửa sổ `RANK()` để xếp hạng trong từng khóa. **Kết quả mong đợi:** mỗi khóa có danh sách học viên và thứ hạng theo điểm cao nhất.

### 3.7.4. Các truy vấn còn lại

| Mã | Nội dung | Kỹ thuật |
|---|---|---|
| Q12 | Danh sách giảng viên và học viên trong cùng một cột loại | `UNION` |
| Q13 | Người vừa nộp bài vừa đánh giá | `INTERSECT` |
| Q14 | Học viên đã ghi danh nhưng chưa nộp bài | `EXCEPT` |
| Q16 | Bài tập chưa có bài nộp | `NOT EXISTS` |

Mã đầy đủ của Q12–Q16 nằm trong `../sql/03_queries.sql`. Các truy vấn này đáp ứng yêu cầu sử dụng `UNION`, `INTERSECT`, `EXCEPT` và truy vấn lồng.

## 3.8. Kết quả và nhận xét

Kết quả đã kiểm chứng khi chạy đúng thứ tự ba script trên SQL Server 2025 Express:

1. Tạo được database `CodeskillDB` với 11 bảng.
2. Nạp đủ số bản ghi: Users 20, InstructorGroups 20, InstructorGroupMembers 40, Courses 20, Chapters 24, CoursePages 30, Enrollments 36, Exercises 22, TestCases 30, Submissions 30, Reviews 25. Tất cả bảng đạt mức tối thiểu 20 bản ghi.
3. Các khóa ngoại chặn được dữ liệu mồ côi; thử xóa khóa học đang được tham chiếu trả lỗi 547.
4. Các ràng buộc `CHECK`, `UNIQUE`, `PRIMARY KEY` chặn được dữ liệu sai; thử trùng khóa/trùng email trả lỗi 2627, sai số sao hoặc sai vai trò email trả lỗi 547.
5. 18 truy vấn chạy thành công, trả về dữ liệu theo đúng mục đích, từ cơ bản đến nâng cao.
6. Các thao tác `UPDATE`, `DELETE` chạy trong transaction và không phá vỡ liên kết.

**Nhận xét về mô hình:**

- Mô hình chuẩn hóa đến BCNF, tránh dư thừa email giảng viên, tên nhóm, tên khóa.
- Khóa chính dạng số nguyên giúp nối bảng nhanh và ổn định khi đổi tên.
- Ràng buộc duy nhất trên các cặp (UserID, CourseID) và (CourseID, UserID) bảo vệ nghiệp vụ ghi danh và đánh giá.
- Quan hệ 1–0..1 giữa trang và bài tập được cài bằng `UNIQUE(PageID)`, tránh hai bài tập cùng một trang.
- Dữ liệu biên giúp kiểm tra `LEFT JOIN`, `NOT EXISTS`, `AVG` với `NULL`.

**Hạn chế:**

- Chưa có bảng riêng cho thẻ, ngôn ngữ lập trình, diễn đàn, thông báo, lịch học, điểm danh.
- Chưa có trigger kiểm tra vai trò giảng viên khi gán khóa học.
- Chưa có phân quyền mức dòng (row-level security).
- Chưa có bảng lưu lịch sử thay đổi.

Các hạn chế này có thể bổ sung mà không phá vỡ mô hình lõi.

## 3.9. Kết luận chương

Chương 3 đã cài đặt mô hình quan hệ của Codeskill trên SQL Server: tạo database, 11 bảng, khóa chính, khóa ngoại, ràng buộc duy nhất, ràng buộc kiểm tra và chỉ mục. Dữ liệu mẫu có đủ 20 bản ghi mỗi bảng, kèm các trường hợp biên. Các thao tác DDL, DML và 18 truy vấn khai thác được viết đầy đủ trong ba script. Kết quả kiểm thử ràng buộc cho thấy CSDL ngăn được dữ liệu trùng khóa, khóa ngoại không tồn tại và giá trị vi phạm miền.

---

## Phụ lục A. Danh sách tệp

| Tệp | Nội dung |
|---|---|
| `../sql/01_schema.sql` | Tạo database, 11 bảng, khóa, ràng buộc, chỉ mục |
| `../sql/02_data.sql` | Dữ liệu mẫu, mỗi bảng từ 20 bản ghi |
| `../sql/03_queries.sql` | 18 truy vấn, UPDATE, DELETE, minh họa lỗi ràng buộc |
| `erd-codeskill.png` | Sơ đồ ER dạng ảnh |
| `erd-codeskill.svg` | Sơ đồ ER dạng vector |
| `BAO_CAO_CSDL_Chuong_2_3.md` | Nội dung Chương 2 và Chương 3 |

## Phụ lục B. Đối chiếu yêu cầu đề bài

| Yêu cầu | Đáp ứng |
|---|---|
| Nêu bài toán, mục đích, đối tượng, nghiệp vụ, quy tắc | Mục 2.1 |
| Ít nhất 8 thực thể | 11 thực thể |
| Ít nhất 7 mối liên kết | 12 mối liên kết |
| Mô hình ER, tinh chỉnh ER mở rộng → hạn chế | Mục 2.4 |
| Chuyển ER sang mô hình quan hệ, PK/FK | Mục 2.5 |
| Phụ thuộc hàm | Mục 2.6 |
| Kiểm tra BCNF, phân rã | Mục 2.7 |
| Tạo database, bảng, PK, FK | Mục 3.2, 3.3 |
| Mỗi quan hệ ít nhất 20 bản ghi | Mục 3.4 |
| Dữ liệu bình thường, biên, trùng | Mục 3.4.2 |
| UPDATE, DELETE | Mục 3.6 |
| Minh họa ràng buộc toàn vẹn | Mục 3.5 |
| Tối thiểu 10 truy vấn, 3 mức | 18 truy vấn, mục 3.7 |
| GROUP BY, HAVING, COUNT, SUM, AVG, MIN, MAX | Q6–Q9, Q15, Q17 |
| Hàm ngày tháng, chuỗi | Q10, Q11 |
| UNION, INTERSECT, EXCEPT | Q12–Q14 |
| Truy vấn lồng | Q15–Q17 |
