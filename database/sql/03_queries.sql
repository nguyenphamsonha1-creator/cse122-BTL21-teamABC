/* ============================================================
   CODESKILL DB - SQL SERVER
   File 03: Truy van khai thac + UPDATE/DELETE minh hoa
   Chay sau 01_schema.sql va 02_data.sql
   ============================================================ */
USE CodeskillDB;
GO

/* ============================================================
   MUC 1 - TRUY VAN CO BAN
   ============================================================ */

/* Q1. Hiển thị tài khoản đang hoạt động, sắp xếp theo loại và tên. */
SELECT UserID, FullName, Email, AccountType, Status, CreatedAt
FROM dbo.Users
WHERE Status = 'ACTIVE'
ORDER BY AccountType, FullName;
GO

/* Q2. Khóa học đã xuất bản kèm giảng viên phụ trách. */
SELECT c.CourseID, c.Title, u.FullName AS InstructorName, c.Level, c.Status
FROM dbo.Courses AS c
JOIN dbo.Users AS u ON u.UserID = c.InstructorID
WHERE c.Status = 'PUBLISHED'
ORDER BY c.Title;
GO

/* Q3. Bài tập Python hoặc SQL có điểm tối đa từ 10 trở lên. */
SELECT ExerciseID, Title, LanguageName, MaxScore, TimeLimitMs
FROM dbo.Exercises
WHERE LanguageName IN ('Python', 'SQL')
  AND MaxScore >= 10
ORDER BY LanguageName, Title;
GO

/* Q4. Các yêu cầu ghi danh đang chờ giảng viên duyệt. */
SELECT e.EnrollmentID, u.FullName AS LearnerName, c.Title AS CourseTitle,
       e.EnrollType, e.RequestedAt
FROM dbo.Enrollments AS e
JOIN dbo.Users AS u ON u.UserID = e.UserID
JOIN dbo.Courses AS c ON c.CourseID = e.CourseID
WHERE e.Status = 'PENDING'
ORDER BY e.RequestedAt;
GO

/* ============================================================
   MUC 2 - TRUY VAN NHIEU BANG
   ============================================================ */

/* Q5. Danh sách khóa học, nhóm giảng viên và giảng viên.
   Dùng LEFT JOIN vì CourseID = 20 chưa thuộc nhóm nào. */
SELECT c.CourseID, c.Title, c.Level, c.Status,
       u.FullName AS InstructorName,
       ISNULL(g.GroupName, N'Chưa vào nhóm') AS GroupName
FROM dbo.Courses AS c
JOIN dbo.Users AS u ON u.UserID = c.InstructorID
LEFT JOIN dbo.InstructorGroups AS g ON g.GroupID = c.GroupID
ORDER BY c.CourseID;
GO

/* Q6. Thống kê số học viên đã duyệt/hoàn thành của từng khóa. */
SELECT c.CourseID, c.Title,
       COUNT(e.EnrollmentID) AS SoHocVien
FROM dbo.Courses AS c
LEFT JOIN dbo.Enrollments AS e
       ON e.CourseID = c.CourseID
      AND e.Status IN ('APPROVED', 'COMPLETED')
GROUP BY c.CourseID, c.Title
ORDER BY SoHocVien DESC, c.Title;
GO

/* Q7. Các khóa có từ 2 trang nội dung trở lên. */
SELECT c.CourseID, c.Title,
       COUNT(DISTINCT ch.ChapterID) AS SoChuong,
       COUNT(p.PageID) AS SoTrang
FROM dbo.Courses AS c
JOIN dbo.Chapters AS ch ON ch.CourseID = c.CourseID
JOIN dbo.CoursePages AS p ON p.ChapterID = ch.ChapterID
GROUP BY c.CourseID, c.Title
HAVING COUNT(p.PageID) >= 2
ORDER BY SoTrang DESC;
GO

/* Q8. Bài tập có điểm trung bình dưới 8, chỉ tính bài đã có người nộp. */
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
GO

/* Q9. Thống kê bài nộp của từng học viên. */
SELECT u.UserID, u.FullName,
       COUNT(s.SubmissionID) AS TongLanNop,
       SUM(CASE WHEN s.Status = 'ACCEPTED' THEN 1 ELSE 0 END) AS SoLanDung,
       AVG(s.Score) AS DiemTrungBinh,
       MAX(s.Score) AS DiemCaoNhat
FROM dbo.Users AS u
JOIN dbo.Submissions AS s ON s.UserID = u.UserID
GROUP BY u.UserID, u.FullName
ORDER BY DiemCaoNhat DESC, u.FullName;
GO

/* ============================================================
   MUC 3 - NGAY THANG, CHUOI, TAP HOP, TRUY VAN LONG
   ============================================================ */

/* Q10. Bài nộp trong 30 ngày gần nhất; tính số ngày chờ và nhóm theo tháng. */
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
GO

/* Q11. Chuẩn hóa tên và tách tên miền email bằng hàm chuỗi. */
SELECT UserID,
       UPPER(LTRIM(RTRIM(FullName))) AS TenChuanHoa,
       LEN(LTRIM(RTRIM(FullName))) AS DoDaiTen,
       RIGHT(Email, LEN(Email) - CHARINDEX('@', Email)) AS TenMien
FROM dbo.Users
WHERE Email LIKE N'%@%.%'
ORDER BY TenMien, FullName;
GO

/* Q12. UNION: danh sách giảng viên và học viên trong cùng một cột loại. */
SELECT UserID, FullName, Email, N'Giảng viên' AS VaiTro
FROM dbo.Users
WHERE AccountType = 'INSTRUCTOR'
UNION
SELECT UserID, FullName, Email, N'Học viên' AS VaiTro
FROM dbo.Users
WHERE AccountType = 'LEARNER'
ORDER BY VaiTro, FullName;
GO

/* Q13. INTERSECT: người vừa nộp bài vừa đánh giá khóa học. */
SELECT UserID FROM dbo.Submissions
INTERSECT
SELECT UserID FROM dbo.Reviews;
GO

/* Q14. EXCEPT: học viên đã ghi danh nhưng chưa từng nộp bài. */
SELECT UserID FROM dbo.Enrollments
EXCEPT
SELECT UserID FROM dbo.Submissions;
GO

/* Q15. Khóa học có số ghi danh lớn hơn mức trung bình toàn hệ thống. */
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
GO

/* Q16. Bài tập chưa có bất kỳ bài nộp nào (NOT EXISTS). */
SELECT ex.ExerciseID, ex.Title
FROM dbo.Exercises AS ex
WHERE NOT EXISTS (
    SELECT 1 FROM dbo.Submissions AS s
    WHERE s.ExerciseID = ex.ExerciseID
)
ORDER BY ex.ExerciseID;
GO

/* Q17. Điểm cao nhất của từng bài tập bằng truy vấn con tương quan. */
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
GO

/* Q18. Xếp hạng học viên theo điểm cao nhất trong từng khóa (window function). */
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
GO

/* ============================================================
   MUC 4 - CAP NHAT / XOA DU LIEU
   ============================================================ */

/* U1. Chuyển khóa học 14 từ nháp sang xuất bản. */
BEGIN TRANSACTION;
    UPDATE dbo.Courses
    SET Status = 'PUBLISHED'
    WHERE CourseID = 14 AND Status = 'DRAFT';
    SELECT CourseID, Title, Status FROM dbo.Courses WHERE CourseID = 14;
COMMIT TRANSACTION;
GO

/* U2. Tăng thời gian chạy cho các bài Python lên 3000 ms. */
BEGIN TRANSACTION;
    UPDATE dbo.Exercises
    SET TimeLimitMs = 3000
    WHERE LanguageName = 'Python' AND TimeLimitMs < 3000;
    SELECT ExerciseID, Title, LanguageName, TimeLimitMs
    FROM dbo.Exercises WHERE LanguageName = 'Python';
COMMIT TRANSACTION;
GO

/* D1. Xóa một đánh giá cụ thể. */
BEGIN TRANSACTION;
    DELETE FROM dbo.Reviews WHERE ReviewID = 25;
    SELECT COUNT(*) AS ConLai FROM dbo.Reviews;
COMMIT TRANSACTION;
GO

/* D2. Xóa các ghi danh bị từ chối của khóa 16.
   Kiểm tra số dòng trước và sau khi xóa. */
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

/* ============================================================
   MUC 5 - MINH HOA RANG BUOC TOAN VEN
   Chay tung cau rieng. Cac cau duoi day du kien gay loi.
   ============================================================ */

/* L1. Trùng khóa chính -> lỗi 2627. */
-- INSERT INTO dbo.Users (UserID, Email, FullName, AccountType)
-- VALUES (1, N'khac@codeskill.edu.vn', N'Người dùng khác', 'APP_ADMIN');

/* L2. Trùng email duy nhất -> lỗi 2627. */
-- INSERT INTO dbo.Users (UserID, Email, FullName, AccountType)
-- VALUES (99, N'admin@codeskill.edu.vn', N'Trùng Email', 'APP_ADMIN');

/* L2b. Vai trò không khớp miền email -> lỗi 547. */
-- INSERT INTO dbo.Users (UserID, Email, FullName, AccountType)
-- VALUES (98, N'khac@sv.edu.vn', N'Sai vai trò', 'INSTRUCTOR');

/* L3. Khóa ngoại không tồn tại -> lỗi 547. */
-- INSERT INTO dbo.Courses (CourseID, InstructorID, Title, Slug, Level, Status)
-- VALUES (99, 999, N'Khóa học lỗi', 'khoa-hoc-loi', 'BEGINNER', 'DRAFT');

/* L4. Vi phạm CHECK số sao -> lỗi 547. */
-- INSERT INTO dbo.Reviews (ReviewID, CourseID, UserID, Rating, Comment, CreatedAt)
-- VALUES (99, 20, 20, 6, N'Sai số sao', '2026-12-01');

/* L5. Vi phạm CHECK trạng thái -> lỗi 547. */
-- INSERT INTO dbo.Submissions
-- (SubmissionID, ExerciseID, UserID, LanguageName, SourceCode, Status, SubmittedAt)
-- VALUES (99, 1, 8, 'Python', N'print(1)', 'DONE', '2026-12-01');

/* L6. Trùng cặp ghi danh -> lỗi 2627. */
-- INSERT INTO dbo.Enrollments
-- (EnrollmentID, UserID, CourseID, EnrollType, Status, RequestedAt)
-- VALUES (99, 8, 1, 'STUDENT', 'PENDING', '2026-12-01');

/* L7. Xóa khóa học đang được tham chiếu -> lỗi 547. */
-- DELETE FROM dbo.Courses WHERE CourseID = 1;
GO
