# CodeskillDB — gói cơ sở dữ liệu (LocalStorage + db.json)

Thư mục này chứa dữ liệu mẫu và Mock API cho đồ án Codeskill, sử dụng **Database\*: LocalStorage + `db.json`** thay cho SQL Server.

## Nội dung

| Tệp | Mô tả |
|---|---|
| `db.json` | Dữ liệu mẫu của 11 bảng (chuyển đổi từ SQL sang JSON, mỗi bảng có ít nhất 20 bản ghi) |
| `mockApi.js` | Mock API đọc/ghi dữ liệu trên `localStorage`, tự động nạp dữ liệu khởi tạo từ `db.json` |
| `report/BAO_CAO_CSDL_Chuong_2_3.md` | Chương 2: phân tích, thiết kế, ER, BCNF; Chương 3: cài đặt và khai thác |
| `report/erd-codeskill.png` | Sơ đồ ER dạng ảnh |
| `report/erd-codeskill.svg` | Sơ đồ ER dạng vector |

## Cách sử dụng Mock API

```js
import { initDatabase, resetDatabase, mockApi } from './mockApi.js';

// 1. Khởi tạo dữ liệu vào LocalStorage từ db.json (chỉ nạp nếu chưa có)
await initDatabase('./db.json');

// 2. Truy vấn dữ liệu
const users = await mockApi.getAll('Users');
const learners = await mockApi.getAll('Users', { AccountType: 'LEARNER' });
const course = await mockApi.getById('Courses', 1);

// 3. Thêm / sửa / xóa (lưu trực tiếp vào LocalStorage)
await mockApi.create('Users', { Email: 'new@sv.edu.vn', FullName: 'Sinh viên Mới', AccountType: 'LEARNER', Status: 'ACTIVE' });
await mockApi.update('Users', 1, { Status: 'ACTIVE' });
await mockApi.remove('Users', 20);

// 4. Khôi phục dữ liệu ban đầu từ db.json
await resetDatabase('./db.json');
```

## Dữ liệu mẫu trong `db.json`

| Bảng | Số bản ghi |
|---|---:|
| Users | 20 |
| InstructorGroups | 20 |
| InstructorGroupMembers | 40 |
| Courses | 20 |
| Chapters | 24 |
| CoursePages | 30 |
| Enrollments | 36 |
| Exercises | 22 |
| TestCases | 30 |
| Submissions | 30 |
| Reviews | 25 |

## Đăng nhập và vai trò

Không có đăng ký tài khoản. Người dùng đăng nhập bằng email trường và mật khẩu. Trong bản demo, `database/db.json` có trường `Password` (mặc định `Codeskill@123`); bản chạy thật phải băm mật khẩu hoặc dùng SSO.

| Email | Vai trò |
|---|---|
| `*@gv.edu.vn` | `INSTRUCTOR` |
| `*@sv.edu.vn` | `LEARNER` |
| `*@codeskill.edu.vn` | `APP_ADMIN` |

## Lưu ý

- Dữ liệu thay đổi được lưu trong `localStorage` dưới khóa `codeskill_db`. Gọi `resetDatabase()` để đưa về trạng thái ban đầu của `db.json`.
- Không có mật khẩu, khóa API hay chuỗi kết nối thật trong thư mục này.
- Báo cáo dùng ảnh tương đối `erd-codeskill.png`; giữ nguyên cấu trúc thư mục khi di chuyển.
