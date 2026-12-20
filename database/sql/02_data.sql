/* ============================================================
   CODESKILL DB - SQL SERVER
   File 02: Du lieu mau
   Chay sau 01_schema.sql
   Moi bang co it nhat 20 ban ghi.
   ============================================================ */
USE CodeskillDB;
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;
GO

BEGIN TRANSACTION;
GO

/* 1. Users - 20 ban ghi
   Dang nhap bang email truong (SSO), khong luu mat khau.
   Vai tro duoc xac dinh tu ten mien email:
   @gv.edu.vn = giang vien, @sv.edu.vn = hoc vien,
   @codeskill.edu.vn = quan tri vien. */
INSERT INTO dbo.Users (UserID, Email, FullName, AccountType, Status, CreatedAt, LastLoginAt) VALUES
    (1, N'admin@codeskill.edu.vn', N'Quản trị Hệ thống', 'APP_ADMIN', 'ACTIVE', '2026-01-02', '2026-12-12 08:15:00'),
    (2, N'admin2@codeskill.edu.vn', N'Nguyễn Hoàng Anh', 'APP_ADMIN', 'ACTIVE', '2026-01-03', '2026-12-11 09:20:00'),
    (3, N'anhlm@gv.edu.vn', N'Lê Minh Anh', 'INSTRUCTOR', 'ACTIVE', '2026-01-05', '2026-12-12 07:45:00'),
    (4, N'hapth@gv.edu.vn', N'Phạm Thu Hà', 'INSTRUCTOR', 'ACTIVE', '2026-01-06', '2026-12-10 14:10:00'),
    (5, N'longhd@gv.edu.vn', N'Hoàng Đức Long', 'INSTRUCTOR', 'ACTIVE', '2026-01-07', '2026-12-12 10:05:00'),
    (6, N'maivn@gv.edu.vn', N'Vũ Ngọc Mai', 'INSTRUCTOR', 'ACTIVE', '2026-01-08', '2026-12-09 16:30:00'),
    (7, N'baodq@gv.edu.vn', N'Đặng Quốc Bảo', 'INSTRUCTOR', 'ACTIVE', '2026-01-09', '2026-12-12 11:25:00'),
    (8, N'han.ng@sv.edu.vn', N'Nguyễn Gia Hân', 'LEARNER', 'ACTIVE', '2026-02-01', '2026-12-12 19:00:00'),
    (9, N'huy.tq@sv.edu.vn', N'Trần Quang Huy', 'LEARNER', 'ACTIVE', '2026-02-02', '2026-12-11 20:15:00'),
    (10, N'lan.dt@sv.edu.vn', N'Đỗ Thị Lan', 'LEARNER', 'ACTIVE', '2026-02-03', '2026-12-12 18:40:00'),
    (11, N'khoa.bm@sv.edu.vn', N'Bùi Minh Khoa', 'LEARNER', 'ACTIVE', '2026-02-04', '2026-12-10 21:05:00'),
    (12, N'truc.nt@sv.edu.vn', N'Ngô Thanh Trúc', 'LEARNER', 'ACTIVE', '2026-02-05', '2026-12-12 13:35:00'),
    (13, N'nam.dv@sv.edu.vn', N'Đinh Văn Nam', 'LEARNER', 'ACTIVE', '2026-02-06', '2026-12-08 22:10:00'),
    (14, N'chau.lb@sv.edu.vn', N'Lý Bảo Châu', 'LEARNER', 'ACTIVE', '2026-02-07', '2026-12-12 09:50:00'),
    (15, N'thinh.md@sv.edu.vn', N'Mai Đức Thịnh', 'LEARNER', 'ACTIVE', '2026-02-08', '2026-12-11 15:45:00'),
    (16, N'diep.pn@sv.edu.vn', N'Phan Ngọc Diệp', 'LEARNER', 'ACTIVE', '2026-02-09', '2026-12-12 17:20:00'),
    (17, N'quan.th@sv.edu.vn', N'Tạ Hồng Quân', 'LEARNER', 'ACTIVE', '2026-02-10', '2026-12-07 20:00:00'),
    (18, N'my.ct@sv.edu.vn', N'Cao Thị Mỹ', 'LEARNER', 'ACTIVE', '2026-02-11', '2026-12-12 12:30:00'),
    (19, N'tuan.ha@sv.edu.vn', N'Huỳnh Anh Tuấn', 'LEARNER', 'ACTIVE', '2026-02-12', '2026-12-12 08:55:00'),
    (20, N'linh.vk@sv.edu.vn', N'Võ Khánh Linh', 'LEARNER', 'UNVERIFIED', '2026-02-13', NULL);
GO

/* 2. InstructorGroups - 20 ban ghi */
INSERT INTO dbo.InstructorGroups (GroupID, GroupName, Description, CreatedBy, CreatedAt) VALUES
    (1, N'Python nhập môn', N'Nhóm phụ trách các khóa lập trình Python cho sinh viên năm nhất.', 3, '2026-03-02'),
    (2, N'Lập trình C', N'Nhóm phụ trách ngôn ngữ C và kỹ năng lập trình hệ thống.', 4, '2026-03-03'),
    (3, N'Cấu trúc dữ liệu', N'Nhóm phụ trách học phần cấu trúc dữ liệu và giải thuật.', 5, '2026-03-04'),
    (4, N'Cơ sở dữ liệu', N'Nhóm phụ trách học phần cơ sở dữ liệu quan hệ.', 6, '2026-03-05'),
    (5, N'Web frontend', N'Nhóm phụ trách HTML, CSS và JavaScript căn bản.', 7, '2026-03-06'),
    (6, N'Thuật toán', N'Nhóm phụ trách thuật toán và luyện thi lập trình.', 3, '2026-03-07'),
    (7, N'Lập trình hướng đối tượng', N'Nhóm phụ trách học phần lập trình hướng đối tượng.', 4, '2026-03-08'),
    (8, N'SQL thực hành', N'Nhóm phụ trách các khóa SQL thực hành.', 5, '2026-03-09'),
    (9, N'JavaScript nâng cao', N'Nhóm phụ trách JavaScript nâng cao và ứng dụng web.', 6, '2026-03-10'),
    (10, N'Khoa học dữ liệu', N'Nhóm phụ trách nhập môn khoa học dữ liệu.', 7, '2026-03-11'),
    (11, N'An toàn thông tin', N'Nhóm phụ trách học phần an toàn thông tin.', 3, '2026-03-12'),
    (12, N'Hệ điều hành Linux', N'Nhóm phụ trách hệ điều hành và Linux.', 4, '2026-03-13'),
    (13, N'Mạng máy tính', N'Nhóm phụ trách học phần mạng máy tính.', 5, '2026-03-14'),
    (14, N'Java Spring Boot', N'Nhóm phụ trách Java và Spring Boot.', 6, '2026-03-15'),
    (15, N'Kiểm thử phần mềm', N'Nhóm phụ trách kiểm thử phần mềm.', 7, '2026-03-16'),
    (16, N'Trí tuệ nhân tạo nhập môn', N'Nhóm phụ trách nhập môn trí tuệ nhân tạo.', 3, '2026-03-17'),
    (17, N'DevOps và Docker', N'Nhóm phụ trách DevOps, Docker và triển khai.', 4, '2026-03-18'),
    (18, N'Lập trình di động', N'Nhóm phụ trách lập trình di động.', 5, '2026-03-19'),
    (19, N'Phát triển game 2D', N'Nhóm phụ trách phát triển game 2D.', 6, '2026-03-20'),
    (20, N'Đồ án tốt nghiệp', N'Nhóm hướng dẫn đồ án tốt nghiệp.', 7, '2026-03-01');
GO

/* 3. InstructorGroupMembers - 40 ban ghi (20 admin nhom + 20 thanh vien) */
INSERT INTO dbo.InstructorGroupMembers (GroupID, UserID, GroupRole, JoinedAt) VALUES
    (1, 3, 'ADMIN', '2026-03-02'),
    (1, 4, 'MEMBER', '2026-03-03'),
    (2, 4, 'ADMIN', '2026-03-03'),
    (2, 5, 'MEMBER', '2026-03-04'),
    (3, 5, 'ADMIN', '2026-03-04'),
    (3, 6, 'MEMBER', '2026-03-05'),
    (4, 6, 'ADMIN', '2026-03-05'),
    (4, 7, 'MEMBER', '2026-03-06'),
    (5, 7, 'ADMIN', '2026-03-06'),
    (5, 3, 'MEMBER', '2026-03-07'),
    (6, 3, 'ADMIN', '2026-03-07'),
    (6, 4, 'MEMBER', '2026-03-08'),
    (7, 4, 'ADMIN', '2026-03-08'),
    (7, 5, 'MEMBER', '2026-03-09'),
    (8, 5, 'ADMIN', '2026-03-09'),
    (8, 6, 'MEMBER', '2026-03-10'),
    (9, 6, 'ADMIN', '2026-03-10'),
    (9, 7, 'MEMBER', '2026-03-11'),
    (10, 7, 'ADMIN', '2026-03-11'),
    (10, 3, 'MEMBER', '2026-03-12'),
    (11, 3, 'ADMIN', '2026-03-12'),
    (11, 4, 'MEMBER', '2026-03-13'),
    (12, 4, 'ADMIN', '2026-03-13'),
    (12, 5, 'MEMBER', '2026-03-14'),
    (13, 5, 'ADMIN', '2026-03-14'),
    (13, 6, 'MEMBER', '2026-03-15'),
    (14, 6, 'ADMIN', '2026-03-15'),
    (14, 7, 'MEMBER', '2026-03-16'),
    (15, 7, 'ADMIN', '2026-03-16'),
    (15, 3, 'MEMBER', '2026-03-17'),
    (16, 3, 'ADMIN', '2026-03-17'),
    (16, 4, 'MEMBER', '2026-03-18'),
    (17, 4, 'ADMIN', '2026-03-18'),
    (17, 5, 'MEMBER', '2026-03-19'),
    (18, 5, 'ADMIN', '2026-03-19'),
    (18, 6, 'MEMBER', '2026-03-20'),
    (19, 6, 'ADMIN', '2026-03-20'),
    (19, 7, 'MEMBER', '2026-03-21'),
    (20, 7, 'ADMIN', '2026-03-01'),
    (20, 3, 'MEMBER', '2026-03-02');
GO

/* 4. Courses - 20 ban ghi; course 20 co GroupID = NULL de kiem tra LEFT JOIN */
INSERT INTO dbo.Courses (CourseID, InstructorID, GroupID, Title, Slug, Description, Level, Status, CreatedAt) VALUES
    (1, 3, 1, N'Python cho người mới bắt đầu', 'python-cho-nguoi-moi-bat-dau', N'Khóa học python cho người mới bắt đầu dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-02'),
    (2, 4, 2, N'Lập trình C từ số 0', 'lap-trinh-c-tu-so-0', N'Khóa học lập trình c từ số 0 dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-03'),
    (3, 5, 3, N'Cấu trúc dữ liệu với Python', 'cau-truc-du-lieu-voi-python', N'Khóa học cấu trúc dữ liệu với python dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-04'),
    (4, 6, 4, N'Cơ sở dữ liệu quan hệ', 'co-so-du-lieu-quan-he', N'Khóa học cơ sở dữ liệu quan hệ dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-05'),
    (5, 7, 5, N'JavaScript và DOM', 'javascript-va-dom', N'Khóa học javascript và dom dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-06'),
    (6, 3, 6, N'Thuật toán sắp xếp', 'thuat-toan-sap-xep', N'Khóa học thuật toán sắp xếp dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-07'),
    (7, 4, 7, N'Lập trình hướng đối tượng', 'lap-trinh-huong-doi-tuong', N'Khóa học lập trình hướng đối tượng dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-08'),
    (8, 5, 8, N'SQL thực hành', 'sql-thuc-hanh', N'Khóa học sql thực hành dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-09'),
    (9, 6, 9, N'JavaScript nâng cao', 'javascript-nang-cao', N'Khóa học javascript nâng cao dành cho sinh viên Codeskill.', 'ADVANCED', 'PUBLISHED', '2026-04-10'),
    (10, 7, 10, N'Nhập môn khoa học dữ liệu', 'nhap-mon-khoa-hoc-du-lieu', N'Khóa học nhập môn khoa học dữ liệu dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-11'),
    (11, 3, 11, N'An toàn thông tin cơ bản', 'an-toan-thong-tin-co-ban', N'Khóa học an toàn thông tin cơ bản dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-12'),
    (12, 4, 12, N'Hệ điều hành Linux', 'he-dieu-hanh-linux', N'Khóa học hệ điều hành linux dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-13'),
    (13, 5, 13, N'Mạng máy tính', 'mang-may-tinh', N'Khóa học mạng máy tính dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-14'),
    (14, 6, 14, N'Java Spring Boot', 'java-spring-boot', N'Khóa học java spring boot dành cho sinh viên Codeskill.', 'ADVANCED', 'DRAFT', '2026-04-15'),
    (15, 7, 15, N'Kiểm thử phần mềm', 'kiem-thu-phan-mem', N'Khóa học kiểm thử phần mềm dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'DRAFT', '2026-04-16'),
    (16, 3, 16, N'Trí tuệ nhân tạo nhập môn', 'tri-tue-nhan-tao-nhap-mon', N'Khóa học trí tuệ nhân tạo nhập môn dành cho sinh viên Codeskill.', 'BEGINNER', 'PUBLISHED', '2026-04-17'),
    (17, 4, 17, N'DevOps và Docker', 'devops-va-docker', N'Khóa học devops và docker dành cho sinh viên Codeskill.', 'ADVANCED', 'DRAFT', '2026-04-18'),
    (18, 5, 18, N'Lập trình di động Flutter', 'lap-trinh-di-dong-flutter', N'Khóa học lập trình di động flutter dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'ARCHIVED', '2026-04-19'),
    (19, 6, 19, N'Phát triển game 2D', 'phat-trien-game-2d', N'Khóa học phát triển game 2d dành cho sinh viên Codeskill.', 'INTERMEDIATE', 'PUBLISHED', '2026-04-20'),
    (20, 7, NULL, N'Đồ án tốt nghiệp', 'do-an-tot-nghiep', N'Khóa học đồ án tốt nghiệp dành cho sinh viên Codeskill.', 'ADVANCED', 'DRAFT', '2026-04-21');
GO

/* 5. Chapters - 24 ban ghi; course 15-20 chua co chuong (du lieu bien) */
INSERT INTO dbo.Chapters (ChapterID, CourseID, Title, OrderIndex) VALUES
    (1, 1, N'Làm quen Python', 1),
    (2, 1, N'Biến, kiểu dữ liệu và nhập xuất', 2),
    (3, 2, N'Công cụ và cú pháp C', 1),
    (4, 2, N'Mảng, con trỏ và hàm', 2),
    (5, 3, N'Danh sách và ngăn xếp', 1),
    (6, 3, N'Cây và đồ thị', 2),
    (7, 4, N'Mô hình ER', 1),
    (8, 4, N'Chuẩn hóa và SQL', 2),
    (9, 5, N'HTML và CSS', 1),
    (10, 5, N'JavaScript và DOM', 2),
    (11, 6, N'Sắp xếp cơ bản', 1),
    (12, 6, N'Tìm kiếm và đệ quy', 2),
    (13, 7, N'Lớp và đối tượng', 1),
    (14, 7, N'Kế thừa và đa hình', 2),
    (15, 8, N'Truy vấn SELECT', 1),
    (16, 8, N'JOIN và hàm tổng hợp', 2),
    (17, 9, N'Xử lý bất đồng bộ', 1),
    (18, 9, N'Fetch API và module', 2),
    (19, 10, N'NumPy cơ bản', 1),
    (20, 10, N'Pandas và trực quan hóa', 2),
    (21, 11, N'Mã hóa dữ liệu', 1),
    (22, 12, N'Lệnh Linux thiết yếu', 1),
    (23, 13, N'TCP/IP và định tuyến', 1),
    (24, 14, N'Spring Boot và REST API', 1);
GO

/* 6. CoursePages - 30 ban ghi; page 23-30 khong co bai tap (du lieu bien) */
INSERT INTO dbo.CoursePages (PageID, ChapterID, Title, OrderIndex, Visibility) VALUES
    (1, 1, N'Giới thiệu', 1, 'PUBLIC'),
    (2, 1, N'Thực hành', 2, 'ENROLLED_ONLY'),
    (3, 2, N'Giới thiệu', 1, 'ENROLLED_ONLY'),
    (4, 2, N'Thực hành', 2, 'ENROLLED_ONLY'),
    (5, 3, N'Giới thiệu', 1, 'PUBLIC'),
    (6, 3, N'Thực hành', 2, 'ENROLLED_ONLY'),
    (7, 4, N'Giới thiệu', 1, 'ENROLLED_ONLY'),
    (8, 4, N'Thực hành', 2, 'ENROLLED_ONLY'),
    (9, 5, N'Giới thiệu', 1, 'PUBLIC'),
    (10, 5, N'Thực hành', 2, 'ENROLLED_ONLY'),
    (11, 6, N'Giới thiệu', 1, 'ENROLLED_ONLY'),
    (12, 6, N'Thực hành', 2, 'ENROLLED_ONLY'),
    (13, 7, N'Nội dung và bài tập', 1, 'PUBLIC'),
    (14, 8, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (15, 9, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (16, 10, N'Nội dung và bài tập', 1, 'PUBLIC'),
    (17, 11, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (18, 12, N'Nội dung và bài tập', 1, 'PUBLIC'),
    (19, 13, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (20, 14, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (21, 15, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (22, 16, N'Nội dung và bài tập', 1, 'PUBLIC'),
    (23, 17, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (24, 18, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (25, 19, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (26, 20, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (27, 21, N'Nội dung và bài tập', 1, 'PUBLIC'),
    (28, 22, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (29, 23, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY'),
    (30, 24, N'Nội dung và bài tập', 1, 'ENROLLED_ONLY');
GO

/* 7. Enrollments - 36 ban ghi; co du trang thai va ghi danh khach */
INSERT INTO dbo.Enrollments (EnrollmentID, UserID, CourseID, EnrollType, Status, RequestedAt, ReviewedBy, ReviewedAt) VALUES
    (1, 8, 1, 'STUDENT', 'COMPLETED', '2026-09-02', 3, '2026-09-03'),
    (2, 9, 1, 'STUDENT', 'APPROVED', '2026-09-03', 3, '2026-09-04'),
    (3, 10, 1, 'STUDENT', 'DROPPED', '2026-09-04', 3, '2026-09-05'),
    (4, 11, 2, 'STUDENT', 'APPROVED', '2026-09-05', 4, '2026-09-06'),
    (5, 12, 2, 'STUDENT', 'PENDING', '2026-09-06', NULL, NULL),
    (6, 8, 3, 'STUDENT', 'APPROVED', '2026-09-07', 5, '2026-09-08'),
    (7, 13, 3, 'GUEST', 'REJECTED', '2026-09-08', 5, '2026-09-09'),
    (8, 9, 4, 'STUDENT', 'COMPLETED', '2026-09-09', 6, '2026-09-10'),
    (9, 14, 4, 'STUDENT', 'APPROVED', '2026-09-10', 6, '2026-09-11'),
    (10, 10, 5, 'STUDENT', 'EXPIRED', '2026-09-11', 7, '2026-09-12'),
    (11, 15, 5, 'STUDENT', 'APPROVED', '2026-09-12', 7, '2026-09-13'),
    (12, 16, 6, 'STUDENT', 'PENDING', '2026-09-13', NULL, NULL),
    (13, 11, 7, 'STUDENT', 'APPROVED', '2026-09-14', 4, '2026-09-15'),
    (14, 17, 7, 'GUEST', 'COMPLETED', '2026-09-15', 4, '2026-09-16'),
    (15, 12, 8, 'STUDENT', 'APPROVED', '2026-10-16', 5, '2026-10-17'),
    (16, 18, 8, 'STUDENT', 'REJECTED', '2026-10-17', 5, '2026-10-18'),
    (17, 13, 9, 'STUDENT', 'APPROVED', '2026-10-18', 6, '2026-10-19'),
    (18, 19, 9, 'STUDENT', 'PENDING', '2026-10-19', NULL, NULL),
    (19, 14, 10, 'STUDENT', 'COMPLETED', '2026-10-20', 7, '2026-10-21'),
    (20, 20, 10, 'STUDENT', 'APPROVED', '2026-10-21', 7, '2026-10-22'),
    (21, 15, 11, 'GUEST', 'DROPPED', '2026-10-22', 3, '2026-10-23'),
    (22, 8, 11, 'STUDENT', 'APPROVED', '2026-10-23', 3, '2026-10-24'),
    (23, 16, 12, 'STUDENT', 'COMPLETED', '2026-10-24', 4, '2026-10-25'),
    (24, 9, 12, 'STUDENT', 'PENDING', '2026-10-25', NULL, NULL),
    (25, 17, 13, 'STUDENT', 'APPROVED', '2026-10-26', 5, '2026-10-27'),
    (26, 10, 13, 'STUDENT', 'COMPLETED', '2026-10-27', 5, '2026-10-28'),
    (27, 18, 14, 'STUDENT', 'APPROVED', '2026-10-01', 6, '2026-10-02'),
    (28, 11, 14, 'GUEST', 'PENDING', '2026-10-02', NULL, NULL),
    (29, 19, 15, 'STUDENT', 'REJECTED', '2026-10-03', 7, '2026-10-04'),
    (30, 20, 16, 'STUDENT', 'APPROVED', '2026-11-04', 3, '2026-11-05'),
    (31, 12, 15, 'STUDENT', 'APPROVED', '2026-11-05', 7, '2026-11-06'),
    (32, 13, 16, 'STUDENT', 'COMPLETED', '2026-11-06', 3, '2026-11-07'),
    (33, 14, 17, 'STUDENT', 'APPROVED', '2026-11-07', 4, '2026-11-08'),
    (34, 15, 18, 'STUDENT', 'APPROVED', '2026-11-08', 5, '2026-11-09'),
    (35, 16, 19, 'GUEST', 'APPROVED', '2026-11-09', 6, '2026-11-10'),
    (36, 17, 20, 'STUDENT', 'COMPLETED', '2026-11-10', 7, '2026-11-11');
GO

/* 8. Exercises - 22 ban ghi; page 23-30 khong co bai tap */
INSERT INTO dbo.Exercises (ExerciseID, PageID, Title, Statement, LanguageName, MaxScore, TimeLimitMs) VALUES
    (1, 1, N'In lời chào', N'Viết chương trình in lời chào theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 1500),
    (2, 2, N'Tính chu vi hình chữ nhật', N'Viết chương trình tính chu vi hình chữ nhật theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 2000),
    (3, 3, N'Tính tổng hai số nguyên', N'Viết chương trình tính tổng hai số nguyên theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'C', 10.00, 2500),
    (4, 4, N'Kiểm tra số chẵn', N'Viết chương trình kiểm tra số chẵn theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'C', 10.00, 1000),
    (5, 5, N'Tính trung bình cộng', N'Viết chương trình tính trung bình cộng theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 1500),
    (6, 6, N'Đếm số chẵn trong dãy', N'Viết chương trình đếm số chẵn trong dãy theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 2000),
    (7, 7, N'Tạo bảng sinh viên', N'Viết chương trình tạo bảng sinh viên theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'SQL', 10.00, 2500),
    (8, 8, N'Truy vấn điểm cao', N'Viết chương trình truy vấn điểm cao theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'SQL', 10.00, 1000),
    (9, 9, N'Đổi màu tiêu đề', N'Viết chương trình đổi màu tiêu đề theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'JavaScript', 10.00, 1500),
    (10, 10, N'Tính tổng mảng', N'Viết chương trình tính tổng mảng theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'JavaScript', 10.00, 2000),
    (11, 11, N'Sắp xếp nổi bọt', N'Viết chương trình sắp xếp nổi bọt theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 2500),
    (12, 12, N'Tìm số lớn thứ hai', N'Viết chương trình tìm số lớn thứ hai theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 1000),
    (13, 13, N'Khai báo lớp SinhVien', N'Viết chương trình khai báo lớp sinhvien theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Java', 10.00, 1500),
    (14, 14, N'Kế thừa lớp ConVat', N'Viết chương trình kế thừa lớp convat theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Java', 10.00, 2000),
    (15, 15, N'Liệt kê khoa học', N'Viết chương trình liệt kê khoa học theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'SQL', 10.00, 2500),
    (16, 16, N'Đếm học viên theo khóa', N'Viết chương trình đếm học viên theo khóa theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'SQL', 10.00, 1000),
    (17, 17, N'Gọi API bất đồng bộ', N'Viết chương trình gọi api bất đồng bộ theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'JavaScript', 10.00, 1500),
    (18, 18, N'Lọc danh sách theo từ khóa', N'Viết chương trình lọc danh sách theo từ khóa theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'JavaScript', 10.00, 2000),
    (19, 19, N'Tính trung bình NumPy', N'Viết chương trình tính trung bình numpy theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 2500),
    (20, 20, N'Đọc CSV bằng Pandas', N'Viết chương trình đọc csv bằng pandas theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 1000),
    (21, 21, N'Mã hóa Caesar', N'Viết chương trình mã hóa caesar theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 1500),
    (22, 22, N'Tự động sao lưu thư mục', N'Viết chương trình tự động sao lưu thư mục theo yêu cầu trong đề bài và in kết quả ra màn hình.', 'Python', 10.00, 2000);
GO

/* 9. TestCases - 30 ban ghi; bai 1-8 co 2 test, bai 9-22 co 1 test */
INSERT INTO dbo.TestCases (TestCaseID, ExerciseID, InputData, ExpectedOutput, IsHidden, Weight) VALUES
    (1, 1, NULL, N'ket_qua_1_1', 0, 0.50),
    (2, 1, NULL, N'ket_qua_1_2', 0, 0.50),
    (3, 2, N'bo_du_lieu_2_1', N'ket_qua_2_1', 0, 0.50),
    (4, 2, N'bo_du_lieu_2_2', N'ket_qua_2_2', 0, 0.50),
    (5, 3, N'bo_du_lieu_3_1', N'ket_qua_3_1', 0, 0.50),
    (6, 3, N'bo_du_lieu_3_2', N'ket_qua_3_2', 0, 0.50),
    (7, 4, N'bo_du_lieu_4_1', N'ket_qua_4_1', 0, 0.50),
    (8, 4, N'bo_du_lieu_4_2', N'ket_qua_4_2', 0, 0.50),
    (9, 5, N'bo_du_lieu_5_1', N'ket_qua_5_1', 0, 0.50),
    (10, 5, N'bo_du_lieu_5_2', N'ket_qua_5_2', 0, 0.50),
    (11, 6, N'bo_du_lieu_6_1', N'ket_qua_6_1', 1, 0.50),
    (12, 6, N'bo_du_lieu_6_2', N'ket_qua_6_2', 0, 0.50),
    (13, 7, N'bo_du_lieu_7_1', N'ket_qua_7_1', 0, 0.50),
    (14, 7, N'bo_du_lieu_7_2', N'ket_qua_7_2', 0, 0.50),
    (15, 8, N'bo_du_lieu_8_1', N'ket_qua_8_1', 1, 0.50),
    (16, 8, N'bo_du_lieu_8_2', N'ket_qua_8_2', 0, 0.50),
    (17, 9, NULL, N'ket_qua_9_1', 0, 1.00),
    (18, 10, N'bo_du_lieu_10_1', N'ket_qua_10_1', 0, 1.00),
    (19, 11, N'bo_du_lieu_11_1', N'ket_qua_11_1', 0, 1.00),
    (20, 12, N'bo_du_lieu_12_1', N'ket_qua_12_1', 0, 1.00),
    (21, 13, N'bo_du_lieu_13_1', N'ket_qua_13_1', 0, 1.00),
    (22, 14, N'bo_du_lieu_14_1', N'ket_qua_14_1', 1, 1.00),
    (23, 15, N'bo_du_lieu_15_1', N'ket_qua_15_1', 0, 1.00),
    (24, 16, N'bo_du_lieu_16_1', N'ket_qua_16_1', 0, 1.00),
    (25, 17, NULL, N'ket_qua_17_1', 0, 1.00),
    (26, 18, N'bo_du_lieu_18_1', N'ket_qua_18_1', 0, 1.00),
    (27, 19, N'bo_du_lieu_19_1', N'ket_qua_19_1', 0, 1.00),
    (28, 20, N'bo_du_lieu_20_1', N'ket_qua_20_1', 1, 1.00),
    (29, 21, N'bo_du_lieu_21_1', N'ket_qua_21_1', 0, 1.00),
    (30, 22, N'bo_du_lieu_22_1', N'ket_qua_22_1', 1, 1.00);
GO

/* 10. Submissions - 30 ban ghi; bai 1-15 moi bai 2 lan nop */
INSERT INTO dbo.Submissions (SubmissionID, ExerciseID, UserID, LanguageName, SourceCode, Status, Score, RuntimeMs, ErrorMessage, SubmittedAt) VALUES
    (1, 1, 9, 'Python', N'# Bai nop 1: In lời chào\nprint(''ket_qua'')', 'WRONG_ANSWER', 4.00, 35, NULL, '2026-12-02 09:11:00'),
    (2, 1, 12, 'Python', N'# Bai nop 2: In lời chào\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 28, NULL, '2026-12-03 10:12:00'),
    (3, 2, 10, 'Python', N'# Bai nop 3: Tính chu vi hình chữ nhật\nprint(''ket_qua'')', 'WRONG_ANSWER', 4.00, 35, NULL, '2026-12-04 11:13:00'),
    (4, 2, 13, 'Python', N'# Bai nop 4: Tính chu vi hình chữ nhật\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 28, NULL, '2026-12-05 12:14:00'),
    (5, 3, 11, 'C', N'# Bai nop 5: Tính tổng hai số nguyên\nprint(''ket_qua'')', 'WRONG_ANSWER', 4.00, 35, NULL, '2026-12-06 13:15:00'),
    (6, 3, 14, 'C', N'# Bai nop 6: Tính tổng hai số nguyên\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 28, NULL, '2026-12-07 14:16:00'),
    (7, 4, 12, 'C', N'# Bai nop 7: Kiểm tra số chẵn\nprint(''ket_qua'')', 'COMPILE_ERROR', NULL, NULL, N'SyntaxError: invalid syntax', '2026-12-08 15:17:00'),
    (8, 4, 15, 'C', N'# Bai nop 8: Kiểm tra số chẵn\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 42, NULL, '2026-12-09 16:18:00'),
    (9, 5, 13, 'Python', N'# Bai nop 9: Tính trung bình cộng\nprint(''ket_qua'')', 'COMPILE_ERROR', NULL, NULL, N'SyntaxError: invalid syntax', '2026-12-10 17:19:00'),
    (10, 5, 16, 'Python', N'# Bai nop 10: Tính trung bình cộng\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 42, NULL, '2026-12-11 08:20:00'),
    (11, 6, 14, 'Python', N'# Bai nop 11: Đếm số chẵn trong dãy\nprint(''ket_qua'')', 'COMPILE_ERROR', NULL, NULL, N'SyntaxError: invalid syntax', '2026-12-12 09:21:00'),
    (12, 6, 17, 'Python', N'# Bai nop 12: Đếm số chẵn trong dãy\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 42, NULL, '2026-12-01 10:22:00'),
    (13, 7, 15, 'SQL', N'# Bai nop 13: Tạo bảng sinh viên\nprint(''ket_qua'')', 'WRONG_ANSWER', 7.50, 51, NULL, '2026-12-02 11:23:00'),
    (14, 7, 18, 'SQL', N'# Bai nop 14: Tạo bảng sinh viên\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 44, NULL, '2026-12-03 12:24:00'),
    (15, 8, 16, 'SQL', N'# Bai nop 15: Truy vấn điểm cao\nprint(''ket_qua'')', 'WRONG_ANSWER', 7.50, 51, NULL, '2026-12-04 13:25:00'),
    (16, 8, 19, 'SQL', N'# Bai nop 16: Truy vấn điểm cao\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 44, NULL, '2026-12-05 14:26:00'),
    (17, 9, 17, 'JavaScript', N'# Bai nop 17: Đổi màu tiêu đề\nprint(''ket_qua'')', 'WRONG_ANSWER', 7.50, 51, NULL, '2026-12-06 15:27:00'),
    (18, 9, 20, 'JavaScript', N'# Bai nop 18: Đổi màu tiêu đề\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 44, NULL, '2026-12-07 16:28:00'),
    (19, 10, 18, 'JavaScript', N'# Bai nop 19: Tính tổng mảng\nprint(''ket_qua'')', 'TIME_LIMIT', 0.00, 3000, N'Time limit exceeded', '2026-12-08 17:29:00'),
    (20, 10, 8, 'JavaScript', N'# Bai nop 20: Tính tổng mảng\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 61, NULL, '2026-12-09 08:30:00'),
    (21, 11, 19, 'Python', N'# Bai nop 21: Sắp xếp nổi bọt\nprint(''ket_qua'')', 'TIME_LIMIT', 0.00, 3000, N'Time limit exceeded', '2026-12-10 09:31:00'),
    (22, 11, 9, 'Python', N'# Bai nop 22: Sắp xếp nổi bọt\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 61, NULL, '2026-12-11 10:32:00'),
    (23, 12, 20, 'Python', N'# Bai nop 23: Tìm số lớn thứ hai\nprint(''ket_qua'')', 'TIME_LIMIT', 0.00, 3000, N'Time limit exceeded', '2026-12-12 11:33:00'),
    (24, 12, 10, 'Python', N'# Bai nop 24: Tìm số lớn thứ hai\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 61, NULL, '2026-12-01 12:34:00'),
    (25, 13, 8, 'Java', N'# Bai nop 25: Khai báo lớp SinhVien\nprint(''ket_qua'')', 'RUNTIME_ERROR', 0.00, 18, N'IndexError: list index out of range', '2026-12-02 13:35:00'),
    (26, 13, 11, 'Java', N'# Bai nop 26: Khai báo lớp SinhVien\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 33, NULL, '2026-12-03 14:36:00'),
    (27, 14, 9, 'Java', N'# Bai nop 27: Kế thừa lớp ConVat\nprint(''ket_qua'')', 'RUNTIME_ERROR', 0.00, 18, N'IndexError: list index out of range', '2026-12-04 15:37:00'),
    (28, 14, 12, 'Java', N'# Bai nop 28: Kế thừa lớp ConVat\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 33, NULL, '2026-12-05 16:38:00'),
    (29, 15, 10, 'SQL', N'# Bai nop 29: Liệt kê khoa học\nprint(''ket_qua'')', 'RUNTIME_ERROR', 0.00, 18, N'IndexError: list index out of range', '2026-12-06 17:39:00'),
    (30, 15, 13, 'SQL', N'# Bai nop 30: Liệt kê khoa học\nprint(''ket_qua'')', 'ACCEPTED', 10.00, 33, NULL, '2026-12-07 08:40:00');
GO

/* 11. Reviews - 25 ban ghi; moi nguoi danh gia mot khoa mot lan */
INSERT INTO dbo.Reviews (ReviewID, CourseID, UserID, Rating, Comment, CreatedAt) VALUES
    (1, 1, 8, 5, N'Nội dung rõ ràng, ví dụ dễ hiểu.', '2026-12-02'),
    (2, 1, 9, 4, N'Bài tập sát thực tế và có ích.', '2026-12-03'),
    (3, 2, 11, 5, N'Giảng viên giải thích kỹ.', '2026-12-04'),
    (4, 3, 8, 3, N'Khóa học phù hợp cho người mới.', '2026-12-05'),
    (5, 4, 9, 4, N'Phần bài tập cần thêm thời gian.', '2026-12-06'),
    (6, 4, 14, 5, N'Tài liệu đầy đủ, dễ theo dõi.', '2026-12-07'),
    (7, 5, 15, 4, N'Mình thích phần thực hành trên trình duyệt.', '2026-12-08'),
    (8, 7, 11, 2, N'Cần bổ sung thêm ví dụ nâng cao.', '2026-12-09'),
    (9, 7, 17, 5, N'Khóa học đáng để học.', '2026-12-10'),
    (10, 8, 12, 4, N'Giải thích từng dòng rất dễ hiểu.', '2026-12-11'),
    (11, 9, 13, 5, N'Nội dung rõ ràng, ví dụ dễ hiểu.', '2026-12-12'),
    (12, 10, 14, 4, N'Bài tập sát thực tế và có ích.', '2026-12-01'),
    (13, 10, 20, 5, N'Giảng viên giải thích kỹ.', '2026-12-02'),
    (14, 11, 8, 3, N'Khóa học phù hợp cho người mới.', '2026-12-03'),
    (15, 12, 16, 4, N'Phần bài tập cần thêm thời gian.', '2026-12-04'),
    (16, 13, 17, 5, N'Tài liệu đầy đủ, dễ theo dõi.', '2026-12-05'),
    (17, 13, 10, 4, N'Mình thích phần thực hành trên trình duyệt.', '2026-12-06'),
    (18, 14, 18, 2, N'Cần bổ sung thêm ví dụ nâng cao.', '2026-12-07'),
    (19, 16, 20, 5, N'Khóa học đáng để học.', '2026-12-08'),
    (20, 15, 12, 4, N'Giải thích từng dòng rất dễ hiểu.', '2026-12-09'),
    (21, 16, 13, 5, N'Nội dung rõ ràng, ví dụ dễ hiểu.', '2026-12-10'),
    (22, 17, 14, 4, N'Bài tập sát thực tế và có ích.', '2026-12-11'),
    (23, 18, 15, 5, N'Giảng viên giải thích kỹ.', '2026-12-12'),
    (24, 19, 16, 3, N'Khóa học phù hợp cho người mới.', '2026-12-01'),
    (25, 20, 17, 4, N'Phần bài tập cần thêm thời gian.', '2026-12-02');
GO

COMMIT TRANSACTION;
GO

PRINT N'Da nap du lieu mau.';
GO

/* Kiem tra so ban ghi tung bang */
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
