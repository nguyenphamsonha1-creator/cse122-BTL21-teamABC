# Cơ sở dữ liệu mô phỏng cho app Codeskill

## 1. Mục đích của hệ thống

Codeskill là một LMS **công khai** (kiểu Coursera) dành cho việc dạy và học **lập trình nhập môn**. Giảng viên tự tạo khoá học, người học tự chọn khoá theo nhu cầu. Hệ thống không chỉ đăng tài liệu mà tạo môi trường để giảng viên và học sinh tương tác, thực hành code và giải quyết vấn đề ngay trên nền tảng.

Cơ sở dữ liệu được xây để quản lí:

- **Tài khoản và phân quyền**: người dùng, hồ sơ, nhóm giảng viên, quản trị viên.
- **Khoá học và nội dung**: khoá học, chương, page, các khối nội dung linh hoạt, mẫu soạn bài, tài nguyên đính kèm.
- **Ghi danh**: người học tham gia khoá với tư cách khách (xem thử, học thử) hoặc học sinh chính thức.
- **Thực hành code**: bài tập, test case, bài nộp, ngôn ngữ lập trình được hỗ trợ.
- **Tiến độ học tập**: dữ liệu để giảng viên biết học sinh nào đang học đến đâu và chỗ nào nhiều người gặp khó.
- **Tương tác**: hỏi đáp, thông báo, lịch học và cuộc họp trực tuyến.
- **Không gian học cá nhân**: ghi chú, đoạn code đã lưu, file trong editor, lộ trình cá nhân, chuỗi ngày học.
- **Đánh giá và khám phá khoá học**: đánh giá, thẻ phân loại, dữ liệu phục vụ gợi ý khoá học.
- **Quản trị**: nội dung trang chủ chỉnh được từ admin panel, báo cáo vi phạm (spam, tài khoản giả, gian lận).

**Ngoài phạm vi**: hệ thống không tự lưu file video lớn (chỉ lưu đường dẫn hoặc dùng dịch vụ ngoài) và không thay thế hệ thống quản lí điểm chính thức của trường.

---

## 2. Các nghiệp vụ chính

### 2.1. Tài khoản và phân quyền

- Người dùng tự tạo tài khoản và **chọn loại tài khoản** khi đăng ký (riêng admin app do hệ thống cấp, không cho tự chọn).
- Có **5 role** chia thành **3 nhóm tài khoản**, mỗi tài khoản chỉ thuộc **một** nhóm:

  | Nhóm tài khoản | Role gồm | Ghi chú |
  |---|---|---|
  | Giảng viên | Giảng viên, admin nhóm giảng viên | Một người có thể vừa là giảng viên vừa là admin nhóm |
  | Người học | Học sinh, khách | Role phụ thuộc vào **từng khoá học**: vừa là khách của khoá A, vừa là học sinh của khoá B |
  | Quản trị | Admin app | Quản lí toàn hệ thống |

- Role học sinh/khách **không lưu trên tài khoản** mà lưu trong bản ghi ghi danh (Enrollment) của từng khoá.
- Role admin nhóm **không lưu trên tài khoản** mà lưu trong bảng thành viên của nhóm giảng viên.
- Mỗi người dùng có một hồ sơ cá nhân (giới thiệu bản thân, ảnh đại diện, liên kết).

### 2.2. Khoá học và nội dung

- Giảng viên có thể tạo **nhiều khoá học**, nhưng mỗi khoá chỉ thuộc về **một** giảng viên.
- Một khoá học có thể (không bắt buộc) thuộc một **nhóm giảng viên**; admin nhóm xem và hỗ trợ quản lí các khoá của nhóm.
- Nội dung khoá học tổ chức theo cấu trúc: **Khoá học → Chương → Page → Block**.
  - Mọi trang nội dung của khoá gọi là **page**; các page được nhóm lại thành **chương**.
  - Trong page, giảng viên tuỳ chỉnh bằng các **block** có thể sắp xếp tự do: văn bản, video, file đính kèm, đoạn code chạy được ngay trong bài giảng, bài tập code, nhúng bên ngoài.
- Giảng viên có thể dùng **mẫu page** có sẵn (của hệ thống hoặc của chính họ) để soạn nhanh.
- Mỗi page có chế độ hiển thị: **công khai** (khách xem thử được) hoặc **chỉ học sinh**. Giảng viên quyết định page nào public.
- Mỗi khoá có trạng thái: nháp, đã xuất bản, lưu trữ. Chỉ khoá đã xuất bản mới xuất hiện khi tìm kiếm.
- Khoá học gắn với một hoặc nhiều **ngôn ngữ lập trình** (trong danh sách hệ thống hỗ trợ) và nhiều **thẻ** để phân loại, tìm kiếm.

### 2.3. Ghi danh, khách và học thử

- Một khoá có nhiều học sinh, một học sinh tham gia nhiều khoá (quan hệ nhiều–nhiều).
- Một người có thể là khách của nhiều khoá, một khoá có nhiều khách (quan hệ nhiều–nhiều).
- Hai quan hệ trên dùng chung **một bảng ghi danh** với trường loại (`GUEST` hoặc `STUDENT`), vì một người không thể vừa là khách vừa là học sinh của **cùng một khoá**. Mỗi cặp (người dùng, khoá) chỉ có **một** bản ghi.
- Quy trình: người học xem thử (khách) → gửi yêu cầu học thử hoặc tham gia → **giảng viên duyệt** → trở thành học sinh. Khi bị từ chối, bỏ học hoặc hết hạn học thử thì trạng thái được ghi lại, không xoá dữ liệu.
- Chỉ người học (nhóm Người học) mới được ghi danh; giảng viên không ghi danh vào khoá của chính mình.

### 2.4. Học và thực hành code

- Học sinh học theo từng page; hệ thống ghi nhận trạng thái hoàn thành mỗi page.
- Bài tập code gồm đề bài, code khởi tạo, ngôn ngữ và nhiều **test case** (có test case ẩn). Học sinh nộp code, hệ thống chạy và ghi lại kết quả, điểm, thời gian chạy, thông báo lỗi.
- Mỗi lần nộp là một bản ghi riêng (giữ **lịch sử** nhiều lần nộp) để theo dõi quá trình giải quyết vấn đề, không chỉ kết quả cuối.
- Mỗi người học có không gian file riêng trong editor nhúng (thư mục và file) để tự thực hành.

### 2.5. Theo dõi tiến độ

- Giảng viên xem được tiến độ và kết quả của cả lớp và từng học sinh trong **khoá của mình**.
- Dữ liệu bài nộp được tổng hợp theo bài tập/page để phát hiện chỗ nhiều học sinh gặp khó (tỉ lệ nộp sai cao, số lần nộp trung bình lớn, bỏ dở nhiều) và điều chỉnh bài giảng.
- Bài nộp có thể bị đánh dấu nghi ngờ gian lận (ví dụ giống bài khác quá mức) để giảng viên xem xét.
- Hệ thống ghi **chuỗi ngày học liên tiếp** để gửi nhắc nhở và khích lệ kiểu Duolingo.

### 2.6. Tương tác trong LMS

- Học sinh và khách đặt câu hỏi gắn với khoá hoặc một page cụ thể; có thể gửi **công khai** (cả lớp thấy) hoặc **riêng cho giảng viên**. Giảng viên và người khác trả lời trong cùng luồng.
- Giảng viên đăng **thông báo** cho khoá; hệ thống phát sinh **thông báo cá nhân** cho từng người (có trả lời mới, được duyệt, sắp đến hạn, nhắc học...).
- **Lịch**: giảng viên tạo sự kiện cho khoá (buổi học, hạn nộp, cuộc họp online kèm đường dẫn); người học tạo sự kiện cá nhân.

### 2.7. Không gian học cá nhân

- Người học tạo **ghi chú** gắn với khoá/page, hoặc lưu lại một đoạn code/file trong bài học.
- Người học lập **lộ trình cá nhân**: gồm các mục cần làm (khoá, page hoặc việc tự đặt) có hạn và trạng thái.

### 2.8. Đánh giá và khám phá khoá học

- Người học đánh giá khoá (số sao và nhận xét); mỗi người đánh giá **một lần** cho mỗi khoá.
- Việc tìm kiếm và gợi ý khoá học dựa trên: thẻ, ngôn ngữ, mức độ, đánh giá, lượt ghi danh và lịch sử học của người dùng.

### 2.9. Quản trị và chống lạm dụng

- Admin app chỉnh sửa **các khu vực trên trang chủ** (banner, khoá nổi bật, ...) mà không cần sửa code.
- Người dùng có thể **báo cáo** tài khoản, khoá học hoặc bình luận vi phạm (spam, tài khoản giả, nội dung xấu); admin xử lí và ghi lại người xử lí.
- Admin app khoá được tài khoản; mọi thay đổi quan trọng nên có nhật ký.

### 2.10. Bảng tóm tắt quyền

| Hành động | Khách | Học sinh | Giảng viên | Admin nhóm | Admin app |
|---|:-:|:-:|:-:|:-:|:-:|
| Xem page công khai của khoá | ✔ | ✔ | ✔ | ✔ | ✔ |
| Xem page chỉ dành cho học sinh | | ✔ | ✔ (khoá của mình) | ✔ (khoá của nhóm) | ✔ |
| Nộp bài tập | | ✔ | | | |
| Hỏi đáp, đánh giá khoá | ✔ | ✔ | | | |
| Tạo và sửa khoá học | | | ✔ (khoá của mình) | | ✔ |
| Duyệt yêu cầu học thử/tham gia | | | ✔ (khoá của mình) | | |
| Xem thống kê tiến độ | | | ✔ (khoá của mình) | ✔ (khoá của nhóm) | ✔ |
| Quản lí thành viên nhóm giảng viên | | | | ✔ | ✔ |
| Sửa trang chủ, xử lí báo cáo | | | | | ✔ |

---

## 3. Các thực thể

> Quy ước: `PK` khoá chính, `FK` khoá ngoại, `UQ` ràng buộc duy nhất. Thuộc tính liệt kê là các trường chính, có thể bổ sung thêm khi cài đặt. Cột **Ưu tiên**: **Lõi** = cần cho bản nộp, **Mở rộng** = làm thêm nếu còn thời gian.

### 3.1. Tài khoản và nhóm

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `users` | Tài khoản đăng nhập | `id` PK, `email` UQ, `password_hash`, `full_name`, `account_group` (`INSTRUCTOR` / `LEARNER` / `APP_ADMIN`), `status` (hoạt động / bị khoá / chưa xác minh), `created_at` | Lõi |
| `user_profiles` | Hồ sơ công khai | `user_id` PK/FK, `avatar_url`, `headline`, `bio`, `links` (JSON), `is_public` | Lõi |
| `instructor_groups` | Nhóm giảng viên | `id` PK, `name`, `description`, `created_by` FK→users, `created_at` | Lõi |
| `instructor_group_members` | Thành viên của nhóm | `group_id` FK, `user_id` FK, `group_role` (`ADMIN` / `MEMBER`), `joined_at`; PK (`group_id`, `user_id`) | Lõi |

### 3.2. Khoá học và nội dung

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `courses` | Khoá học | `id` PK, `instructor_id` FK→users, `group_id` FK→instructor_groups (có thể null), `title`, `slug` UQ, `description`, `thumbnail_url`, `level`, `status` (nháp / xuất bản / lưu trữ), `created_at` | Lõi |
| `chapters` | Chương, nhóm các page | `id` PK, `course_id` FK, `title`, `order_index` | Lõi |
| `pages` | Trang nội dung | `id` PK, `chapter_id` FK, `title`, `order_index`, `visibility` (`PUBLIC` / `ENROLLED_ONLY`), `template_id` FK (null) | Lõi |
| `page_blocks` | Khối nội dung trong page | `id` PK, `page_id` FK, `block_type` (`TEXT` / `VIDEO` / `FILE` / `RUNNABLE_CODE` / `EXERCISE` / `EMBED`), `content` (JSON), `order_index` | Lõi |
| `page_templates` | Mẫu soạn page | `id` PK, `owner_id` FK→users (null nếu của hệ thống), `name`, `kind`, `structure` (JSON) | Mở rộng |
| `resources` | File tài liệu giảng viên tải lên, tái sử dụng được | `id` PK, `owner_id` FK, `file_url`, `file_type`, `size`, `uploaded_at` | Mở rộng |
| `tags` | Thẻ phân loại | `id` PK, `name` UQ | Lõi |
| `course_tags` | Nối khoá học và thẻ | `course_id` FK, `tag_id` FK; PK ghép | Lõi |
| `programming_languages` | Ngôn ngữ được hỗ trợ | `id` PK, `name`, `version`, `runtime_config`, `is_active` | Lõi |
| `course_languages` | Nối khoá học và ngôn ngữ | `course_id` FK, `language_id` FK; PK ghép | Lõi |

### 3.3. Ghi danh và tiến độ

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `enrollments` | Quan hệ người học–khoá (khách hoặc học sinh) | `id` PK, `user_id` FK, `course_id` FK, `enroll_type` (`GUEST` / `STUDENT`), `status` (`PENDING` / `APPROVED` / `REJECTED` / `COMPLETED` / `DROPPED` / `EXPIRED`), `requested_at`, `reviewed_by` FK→users, `reviewed_at`, `trial_expires_at`; UQ (`user_id`, `course_id`) | Lõi |
| `page_progress` | Tiến độ từng page của từng người | `user_id` FK, `page_id` FK, `status` (chưa học / đang học / xong), `completed_at`, `time_spent`; PK (`user_id`, `page_id`) | Lõi |
| `learning_streaks` | Chuỗi ngày học | `user_id` PK/FK, `current_streak`, `longest_streak`, `last_active_date` | Mở rộng |

### 3.4. Bài tập code

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `exercises` | Bài tập code | `id` PK, `page_block_id` FK UQ, `title`, `statement`, `starter_code`, `language_id` FK, `max_score`, `time_limit_ms`, `memory_limit_mb` | Lõi |
| `test_cases` | Test case của bài tập | `id` PK, `exercise_id` FK, `input`, `expected_output`, `is_hidden`, `weight` | Lõi |
| `submissions` | Mỗi lần nộp bài | `id` PK, `exercise_id` FK, `user_id` FK, `language_id` FK, `source_code`, `status` (đang chạy / đúng / sai / lỗi biên dịch / quá thời gian), `score`, `runtime_ms`, `error_message`, `similarity_flag`, `submitted_at` | Lõi |

### 3.5. Tương tác và lịch

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `threads` | Câu hỏi/chủ đề thảo luận | `id` PK, `course_id` FK, `page_id` FK (có thể null), `author_id` FK, `title`, `content`, `visibility` (`PUBLIC` / `PRIVATE_TO_INSTRUCTOR`), `is_resolved`, `created_at` | Lõi |
| `comments` | Trả lời trong một thread | `id` PK, `thread_id` FK, `author_id` FK, `content`, `created_at` | Lõi |
| `announcements` | Thông báo của giảng viên cho khoá | `id` PK, `course_id` FK, `author_id` FK, `title`, `content`, `created_at` | Lõi |
| `notifications` | Thông báo gửi cho từng người | `id` PK, `user_id` FK, `type`, `content`, `link`, `is_read`, `created_at` | Lõi |
| `calendar_events` | Sự kiện lịch | `id` PK, `owner_id` FK, `course_id` FK (null nếu cá nhân), `title`, `event_type` (buổi học / hạn nộp / họp online / cá nhân), `start_at`, `end_at`, `meeting_url` | Lõi |

### 3.6. Không gian học cá nhân

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `notes` | Ghi chú hoặc đoạn code đã lưu | `id` PK, `user_id` FK, `course_id` FK, `page_id` FK (null), `note_type` (`NOTE` / `SNIPPET`), `content`, `language_id` FK (null), `created_at` | Lõi |
| `workspace_files` | Cây thư mục/file trong editor | `id` PK, `user_id` FK, `parent_id` FK→chính nó (null = gốc), `name`, `is_folder`, `content`, `language_id` FK (null), `updated_at` | Lõi |
| `study_plans` | Lộ trình cá nhân | `id` PK, `user_id` FK, `title`, `goal`, `target_date` | Mở rộng |
| `study_plan_items` | Mục trong lộ trình | `id` PK, `plan_id` FK, `course_id` FK (null), `page_id` FK (null), `title`, `due_date`, `is_done`, `order_index` | Mở rộng |

### 3.7. Đánh giá và quản trị

| Thực thể | Mô tả | Thuộc tính chính | Ưu tiên |
|---|---|---|---|
| `reviews` | Đánh giá khoá học | `id` PK, `course_id` FK, `user_id` FK, `rating` (1–5), `comment`, `created_at`; UQ (`course_id`, `user_id`) | Lõi |
| `homepage_sections` | Khu vực trang chủ chỉnh từ admin panel | `id` PK, `section_type` (banner / khoá nổi bật / ...), `title`, `config` (JSON), `order_index`, `is_active`, `updated_by` FK→users, `updated_at` | Lõi |
| `reports` | Báo cáo vi phạm | `id` PK, `reporter_id` FK, `target_type` (user / course / comment / ...), `target_id`, `reason`, `status`, `handled_by` FK→users (null), `created_at` | Mở rộng |
| `audit_logs` | Nhật ký thao tác quan trọng | `id` PK, `actor_id` FK, `action`, `target_type`, `target_id`, `created_at` | Mở rộng |

---

## 4. Các mối quan hệ

### 4.1. Bảng quan hệ

| # | Quan hệ | Loại | Diễn giải / cài đặt |
|---|---|---|---|
| 1 | `users` – `user_profiles` | 1 – 1 | Mỗi người có một hồ sơ; `user_profiles.user_id` vừa là PK vừa là FK |
| 2 | `users` – `instructor_groups` | N – N | Qua `instructor_group_members`, kèm `group_role` để phân biệt admin nhóm và thành viên (một người vừa là giảng viên vừa là admin nhóm) |
| 3 | `users` (giảng viên) – `courses` | 1 – N | Mỗi khoá chỉ thuộc **một** giảng viên (`courses.instructor_id`); một giảng viên có nhiều khoá |
| 4 | `instructor_groups` – `courses` | 1 – N (tuỳ chọn) | `courses.group_id` có thể null; khoá không bắt buộc thuộc nhóm |
| 5 | `courses` – `chapters` | 1 – N | Một khoá có nhiều chương |
| 6 | `chapters` – `pages` | 1 – N | Một chương gồm nhiều page |
| 7 | `pages` – `page_blocks` | 1 – N | Một page gồm nhiều block có thứ tự |
| 8 | `page_templates` – `pages` | 1 – N (tuỳ chọn) | Page có thể tạo từ một mẫu |
| 9 | `page_blocks` – `exercises` | 1 – 0..1 | Block loại `EXERCISE` gắn với một bài tập |
| 10 | `exercises` – `test_cases` | 1 – N | Một bài tập có nhiều test case |
| 11 | `exercises` – `submissions` | 1 – N | Một bài tập nhận nhiều bài nộp |
| 12 | `users` – `submissions` | 1 – N | Một học sinh nộp nhiều lần, nhiều bài |
| 13 | `courses` – `tags` | N – N | Qua `course_tags` |
| 14 | `courses` – `programming_languages` | N – N | Qua `course_languages` |
| 15 | `programming_languages` – `exercises`, `submissions`, `notes`, `workspace_files` | 1 – N | Mỗi bài tập, bài nộp, ghi chú code, file đều chỉ ra ngôn ngữ |
| 16 | `users` (người học) – `courses` | N – N | Qua `enrollments`, với `enroll_type` = `STUDENT` (học sinh) hoặc `GUEST` (khách). UQ (`user_id`, `course_id`) |
| 17 | `users` – `page_progress` – `pages` | N – N | Tiến độ của mỗi người trên mỗi page |
| 18 | `users` – `learning_streaks` | 1 – 1 | Chuỗi ngày học của mỗi người |
| 19 | `courses` – `threads` | 1 – N | Câu hỏi thuộc một khoá, có thể gắn thêm một page (`page_id`) |
| 20 | `threads` – `comments` | 1 – N | Một câu hỏi có nhiều trả lời |
| 21 | `users` – `threads`, `comments` | 1 – N | Mỗi bài viết có một tác giả |
| 22 | `courses` – `announcements` | 1 – N | Thông báo của giảng viên cho khoá |
| 23 | `users` – `notifications` | 1 – N | Mỗi người nhận nhiều thông báo |
| 24 | `users` – `calendar_events` | 1 – N | Sự kiện có chủ sở hữu; `course_id` có giá trị nếu là lịch của khoá |
| 25 | `courses` – `calendar_events` | 1 – N (tuỳ chọn) | Lịch buổi học, hạn nộp, họp online của khoá |
| 26 | `users` – `notes` | 1 – N | Ghi chú gắn với khoá/page (`course_id`, `page_id`) |
| 27 | `users` – `workspace_files` | 1 – N | Mỗi người có cây file riêng |
| 28 | `workspace_files` – `workspace_files` | 1 – N (tự tham chiếu) | `parent_id` biểu diễn thư mục cha–con |
| 29 | `users` – `study_plans` | 1 – N | Một người có nhiều lộ trình |
| 30 | `study_plans` – `study_plan_items` | 1 – N | Lộ trình gồm nhiều mục |
| 31 | `users` – `reviews` – `courses` | N – N | Mỗi người đánh giá mỗi khoá tối đa một lần |
| 32 | `users` (admin app) – `homepage_sections` | 1 – N | Ghi lại người chỉnh sửa gần nhất (`updated_by`) |
| 33 | `users` – `reports` | 1 – N | Người báo cáo (`reporter_id`) và admin xử lí (`handled_by`) |
| 34 | `users` – `audit_logs` | 1 – N | Người thực hiện thao tác |

### 4.2. Sơ đồ quan hệ thực thể (ERD)

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : has
    USERS ||--o{ INSTRUCTOR_GROUP_MEMBERS : joins
    INSTRUCTOR_GROUPS ||--o{ INSTRUCTOR_GROUP_MEMBERS : has
    USERS ||--o{ COURSES : teaches
    INSTRUCTOR_GROUPS |o--o{ COURSES : includes

    COURSES ||--o{ CHAPTERS : contains
    CHAPTERS ||--o{ PAGES : contains
    PAGES ||--o{ PAGE_BLOCKS : composed_of
    PAGE_TEMPLATES |o--o{ PAGES : used_by
    COURSES ||--o{ COURSE_TAGS : tagged
    TAGS ||--o{ COURSE_TAGS : labels
    COURSES ||--o{ COURSE_LANGUAGES : uses
    PROGRAMMING_LANGUAGES ||--o{ COURSE_LANGUAGES : supports

    PAGE_BLOCKS ||--o| EXERCISES : defines
    EXERCISES ||--o{ TEST_CASES : has
    EXERCISES ||--o{ SUBMISSIONS : receives
    USERS ||--o{ SUBMISSIONS : submits

    USERS ||--o{ ENROLLMENTS : has
    COURSES ||--o{ ENROLLMENTS : has
    USERS ||--o{ PAGE_PROGRESS : tracks
    PAGES ||--o{ PAGE_PROGRESS : tracked_in
    USERS ||--o| LEARNING_STREAKS : has

    COURSES ||--o{ THREADS : has
    THREADS ||--o{ COMMENTS : has
    USERS ||--o{ THREADS : writes
    USERS ||--o{ COMMENTS : writes
    COURSES ||--o{ ANNOUNCEMENTS : has
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ CALENDAR_EVENTS : owns
    COURSES |o--o{ CALENDAR_EVENTS : schedules

    USERS ||--o{ NOTES : writes
    USERS ||--o{ WORKSPACE_FILES : owns
    WORKSPACE_FILES |o--o{ WORKSPACE_FILES : parent_of
    USERS ||--o{ STUDY_PLANS : plans
    STUDY_PLANS ||--o{ STUDY_PLAN_ITEMS : contains

    USERS ||--o{ REVIEWS : writes
    COURSES ||--o{ REVIEWS : receives
    USERS ||--o{ HOMEPAGE_SECTIONS : edits
    USERS ||--o{ REPORTS : files
    USERS ||--o{ AUDIT_LOGS : performs
```

### 4.3. Ràng buộc quan trọng cần nhớ khi cài đặt

- `enrollments`: UQ (`user_id`, `course_id`); chỉ cho phép `user_id` thuộc nhóm tài khoản `LEARNER`.
- `courses.instructor_id`: chỉ cho phép `users` thuộc nhóm `INSTRUCTOR`.
- `reviews`: UQ (`course_id`, `user_id`); `rating` trong khoảng 1–5; chỉ người có bản ghi ghi danh mới được đánh giá.
- `pages.visibility = ENROLLED_ONLY`: chỉ trả về nội dung cho người có `enrollments` hợp lệ (`STUDENT`, `APPROVED`) của khoá đó, hoặc giảng viên chủ khoá.
- `instructor_group_members`: mỗi nhóm nên có ít nhất một `ADMIN`.
- Khi xoá khoá/page/người dùng, ưu tiên **xoá mềm** (đổi trạng thái) để không mất lịch sử bài nộp và tiến độ.
