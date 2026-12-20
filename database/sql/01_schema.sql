/* ============================================================
   CODESKILL DB - SQL SERVER
   File 01: Tao database, bang, khoa va rang buoc
   Chay trong SQL Server Management Studio (SSMS)
   ============================================================ */

IF DB_ID(N'CodeskillDB') IS NULL
BEGIN
    CREATE DATABASE CodeskillDB;
END;
GO

USE CodeskillDB;
GO

/* Xoa theo thu tu con -> cha de chay lai nhieu lan */
IF OBJECT_ID(N'dbo.Reviews', N'U') IS NOT NULL DROP TABLE dbo.Reviews;
IF OBJECT_ID(N'dbo.Submissions', N'U') IS NOT NULL DROP TABLE dbo.Submissions;
IF OBJECT_ID(N'dbo.TestCases', N'U') IS NOT NULL DROP TABLE dbo.TestCases;
IF OBJECT_ID(N'dbo.Exercises', N'U') IS NOT NULL DROP TABLE dbo.Exercises;
IF OBJECT_ID(N'dbo.Enrollments', N'U') IS NOT NULL DROP TABLE dbo.Enrollments;
IF OBJECT_ID(N'dbo.CoursePages', N'U') IS NOT NULL DROP TABLE dbo.CoursePages;
IF OBJECT_ID(N'dbo.Chapters', N'U') IS NOT NULL DROP TABLE dbo.Chapters;
IF OBJECT_ID(N'dbo.Courses', N'U') IS NOT NULL DROP TABLE dbo.Courses;
IF OBJECT_ID(N'dbo.InstructorGroupMembers', N'U') IS NOT NULL DROP TABLE dbo.InstructorGroupMembers;
IF OBJECT_ID(N'dbo.InstructorGroups', N'U') IS NOT NULL DROP TABLE dbo.InstructorGroups;
IF OBJECT_ID(N'dbo.Users', N'U') IS NOT NULL DROP TABLE dbo.Users;
GO

/* 1. Nguoi dung */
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
        ),
    CONSTRAINT CK_Users_FullName
        CHECK (LEN(LTRIM(RTRIM(FullName))) >= 2)
);
GO

/* 2. Nhom giang vien */
CREATE TABLE dbo.InstructorGroups (
    GroupID         INT             NOT NULL,
    GroupName       NVARCHAR(100)   NOT NULL,
    Description     NVARCHAR(500)   NULL,
    CreatedBy       INT             NOT NULL,
    CreatedAt       DATETIME2(0)    NOT NULL CONSTRAINT DF_Groups_CreatedAt DEFAULT (SYSDATETIME()),

    CONSTRAINT PK_InstructorGroups PRIMARY KEY (GroupID),
    CONSTRAINT UQ_InstructorGroups_Name UNIQUE (GroupName),
    CONSTRAINT FK_InstructorGroups_Users
        FOREIGN KEY (CreatedBy) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_InstructorGroups_Name
        CHECK (LEN(LTRIM(RTRIM(GroupName))) >= 3)
);
GO

/* 3. Thanh vien nhom giang vien (quan he N-N) */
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

/* 4. Khoa hoc */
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
        CHECK (Status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    CONSTRAINT CK_Courses_Title
        CHECK (LEN(LTRIM(RTRIM(Title))) >= 5)
);
GO

/* 5. Chuong */
CREATE TABLE dbo.Chapters (
    ChapterID       INT             NOT NULL,
    CourseID        INT             NOT NULL,
    Title           NVARCHAR(200)   NOT NULL,
    OrderIndex      INT             NOT NULL,

    CONSTRAINT PK_Chapters PRIMARY KEY (ChapterID),
    CONSTRAINT UQ_Chapters_CourseOrder UNIQUE (CourseID, OrderIndex),
    CONSTRAINT FK_Chapters_Courses
        FOREIGN KEY (CourseID) REFERENCES dbo.Courses(CourseID),
    CONSTRAINT CK_Chapters_Order CHECK (OrderIndex > 0),
    CONSTRAINT CK_Chapters_Title CHECK (LEN(LTRIM(RTRIM(Title))) >= 3)
);
GO

/* 6. Trang noi dung */
CREATE TABLE dbo.CoursePages (
    PageID          INT             NOT NULL,
    ChapterID       INT             NOT NULL,
    Title           NVARCHAR(200)   NOT NULL,
    OrderIndex      INT             NOT NULL,
    Visibility      VARCHAR(20)     NOT NULL CONSTRAINT DF_Pages_Visibility DEFAULT ('ENROLLED_ONLY'),

    CONSTRAINT PK_CoursePages PRIMARY KEY (PageID),
    CONSTRAINT UQ_CoursePages_ChapterOrder UNIQUE (ChapterID, OrderIndex),
    CONSTRAINT FK_CoursePages_Chapters
        FOREIGN KEY (ChapterID) REFERENCES dbo.Chapters(ChapterID),
    CONSTRAINT CK_CoursePages_Visibility
        CHECK (Visibility IN ('PUBLIC', 'ENROLLED_ONLY')),
    CONSTRAINT CK_CoursePages_Order CHECK (OrderIndex > 0)
);
GO

/* 7. Ghi danh khoa hoc */
CREATE TABLE dbo.Enrollments (
    EnrollmentID    INT             NOT NULL,
    UserID          INT             NOT NULL,
    CourseID        INT             NOT NULL,
    EnrollType      VARCHAR(20)     NOT NULL,
    Status          VARCHAR(20)     NOT NULL CONSTRAINT DF_Enrollments_Status DEFAULT ('PENDING'),
    RequestedAt     DATETIME2(0)    NOT NULL,
    ReviewedBy      INT             NULL,
    ReviewedAt      DATETIME2(0)    NULL,

    CONSTRAINT PK_Enrollments PRIMARY KEY (EnrollmentID),
    CONSTRAINT UQ_Enrollments_UserCourse UNIQUE (UserID, CourseID),
    CONSTRAINT FK_Enrollments_Users
        FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
    CONSTRAINT FK_Enrollments_Courses
        FOREIGN KEY (CourseID) REFERENCES dbo.Courses(CourseID),
    CONSTRAINT FK_Enrollments_Reviewer
        FOREIGN KEY (ReviewedBy) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_Enrollments_Type
        CHECK (EnrollType IN ('GUEST', 'STUDENT')),
    CONSTRAINT CK_Enrollments_Status
        CHECK (Status IN ('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED', 'DROPPED', 'EXPIRED')),
    CONSTRAINT CK_Enrollments_Review
        CHECK (Status = 'PENDING' OR ReviewedBy IS NOT NULL)
);
GO

/* 8. Bai tap code */
CREATE TABLE dbo.Exercises (
    ExerciseID      INT             NOT NULL,
    PageID          INT             NOT NULL,
    Title           NVARCHAR(200)   NOT NULL,
    Statement       NVARCHAR(MAX)   NOT NULL,
    LanguageName    VARCHAR(30)     NOT NULL,
    MaxScore        DECIMAL(5,2)    NOT NULL CONSTRAINT DF_Exercises_MaxScore DEFAULT (10),
    TimeLimitMs     INT             NOT NULL CONSTRAINT DF_Exercises_TimeLimit DEFAULT (2000),

    CONSTRAINT PK_Exercises PRIMARY KEY (ExerciseID),
    CONSTRAINT UQ_Exercises_Page UNIQUE (PageID),
    CONSTRAINT FK_Exercises_Pages
        FOREIGN KEY (PageID) REFERENCES dbo.CoursePages(PageID),
    CONSTRAINT CK_Exercises_Language
        CHECK (LanguageName IN ('Python', 'C', 'C++', 'JavaScript', 'SQL', 'Java')),
    CONSTRAINT CK_Exercises_Score CHECK (MaxScore > 0 AND MaxScore <= 100),
    CONSTRAINT CK_Exercises_Time CHECK (TimeLimitMs BETWEEN 100 AND 60000)
);
GO

/* 9. Test case */
CREATE TABLE dbo.TestCases (
    TestCaseID      INT             NOT NULL,
    ExerciseID      INT             NOT NULL,
    InputData       NVARCHAR(MAX)   NULL,
    ExpectedOutput  NVARCHAR(MAX)   NOT NULL,
    IsHidden        BIT             NOT NULL CONSTRAINT DF_TestCases_Hidden DEFAULT (0),
    Weight          DECIMAL(5,2)    NOT NULL CONSTRAINT DF_TestCases_Weight DEFAULT (1),

    CONSTRAINT PK_TestCases PRIMARY KEY (TestCaseID),
    CONSTRAINT FK_TestCases_Exercises
        FOREIGN KEY (ExerciseID) REFERENCES dbo.Exercises(ExerciseID),
    CONSTRAINT CK_TestCases_Weight CHECK (Weight > 0),
    CONSTRAINT CK_TestCases_Output CHECK (LEN(ExpectedOutput) > 0)
);
GO

/* 10. Bai nop */
CREATE TABLE dbo.Submissions (
    SubmissionID    INT             NOT NULL,
    ExerciseID      INT             NOT NULL,
    UserID          INT             NOT NULL,
    LanguageName    VARCHAR(30)     NOT NULL,
    SourceCode      NVARCHAR(MAX)   NOT NULL,
    Status          VARCHAR(20)     NOT NULL,
    Score           DECIMAL(5,2)    NULL,
    RuntimeMs       INT             NULL,
    ErrorMessage    NVARCHAR(1000)  NULL,
    SubmittedAt     DATETIME2(0)    NOT NULL,

    CONSTRAINT PK_Submissions PRIMARY KEY (SubmissionID),
    CONSTRAINT FK_Submissions_Exercises
        FOREIGN KEY (ExerciseID) REFERENCES dbo.Exercises(ExerciseID),
    CONSTRAINT FK_Submissions_Users
        FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_Submissions_Language
        CHECK (LanguageName IN ('Python', 'C', 'C++', 'JavaScript', 'SQL', 'Java')),
    CONSTRAINT CK_Submissions_Status
        CHECK (Status IN ('PENDING', 'ACCEPTED', 'WRONG_ANSWER', 'COMPILE_ERROR', 'RUNTIME_ERROR', 'TIME_LIMIT')),
    CONSTRAINT CK_Submissions_Score
        CHECK (Score IS NULL OR (Score >= 0 AND Score <= 10)),
    CONSTRAINT CK_Submissions_Runtime
        CHECK (RuntimeMs IS NULL OR RuntimeMs >= 0)
);
GO

/* 11. Danh gia khoa hoc */
CREATE TABLE dbo.Reviews (
    ReviewID        INT             NOT NULL,
    CourseID        INT             NOT NULL,
    UserID          INT             NOT NULL,
    Rating          TINYINT         NOT NULL,
    Comment         NVARCHAR(1000)  NULL,
    CreatedAt       DATETIME2(0)    NOT NULL,

    CONSTRAINT PK_Reviews PRIMARY KEY (ReviewID),
    CONSTRAINT UQ_Reviews_CourseUser UNIQUE (CourseID, UserID),
    CONSTRAINT FK_Reviews_Courses
        FOREIGN KEY (CourseID) REFERENCES dbo.Courses(CourseID),
    CONSTRAINT FK_Reviews_Users
        FOREIGN KEY (UserID) REFERENCES dbo.Users(UserID),
    CONSTRAINT CK_Reviews_Rating CHECK (Rating BETWEEN 1 AND 5)
);
GO

/* Chi muc phuc vu truy van */
CREATE INDEX IX_Courses_Instructor ON dbo.Courses(InstructorID);
CREATE INDEX IX_Chapters_Course ON dbo.Chapters(CourseID);
CREATE INDEX IX_Pages_Chapter ON dbo.CoursePages(ChapterID);
CREATE INDEX IX_Enrollments_CourseStatus ON dbo.Enrollments(CourseID, Status);
CREATE INDEX IX_Exercises_Page ON dbo.Exercises(PageID);
CREATE INDEX IX_Submissions_ExerciseUser ON dbo.Submissions(ExerciseID, UserID);
CREATE INDEX IX_Submissions_SubmittedAt ON dbo.Submissions(SubmittedAt);
CREATE INDEX IX_Reviews_Course ON dbo.Reviews(CourseID);
GO

PRINT N'Da tao xong schema CodeskillDB.';
GO
