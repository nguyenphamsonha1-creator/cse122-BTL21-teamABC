var e={siteConfig:{heroTitle:`Làm chủ Tư duy Lập trình ngay trên Trình duyệt`,heroSubtitle:`Nền tảng LMS chuyên biệt cho sinh viên và giảng viên Khoa Công nghệ Thông tin: Bài giảng tương tác, IDE chuẩn VS Code và Chấm bài tự động.`,announcement:`Tuần 6: Mở bài tập thực hành Vòng lặp & Mảng 1 chiều. Hạn nộp: 23:59 Chủ Nhật.`,primaryColor:`#2563eb`},users:[{id:`sv01`,name:`Nguyễn Minh Khoa`,password:`12345678912`,email:`khoa.nm24@sv.edu.vn`,majorClass:`KTPM-K19A`,studentCode:`SV24001`,phone:`0912345678`,role:`student`,streak:12,xp:1450,githubLinked:!1,githubUsername:``},{id:`gv01`,name:`TS. Trần Hoàng Nam`,email:`nam.th@gv.edu.vn`,department:`Bộ môn Kỹ thuật Phần mềm`,bio:`10 năm giảng dạy Nhập môn Lập trình, Cấu trúc dữ liệu & Giải thuật.`,role:`lecturer`},{id:`ad01`,name:`Quản trị Hệ thống`,email:`admin123@edu.vn`,role:`admin`}],classes:[{id:`cs101`,code:`CS101-K19A`,name:`Nhập môn Lập trình C++`,teacherName:`TS. Trần Hoàng Nam`,languages:[`C++`,`C`],coverColor:`linear-gradient(135deg, #2563eb, #1e40af)`,description:`Trang bị tư duy giải thuật, cấu trúc rẽ nhánh, vòng lặp, hàm và mảng 1 chiều với ngôn ngữ C/C++.`,isPublic:!1,enrolled:!0,pendingRequest:!1,schedule:`Thứ 2 & Thứ 5 (07:30 - 09:30) · Phòng B204`},{id:`py102`,code:`PY102-K19A`,name:`Lập trình Python Cơ bản`,teacherName:`ThS. Lê Minh Tuấn`,languages:[`Python`],coverColor:`linear-gradient(135deg, #059669, #047857)`,description:`Làm quen cú pháp Python hiện đại, xử lý chuỗi, danh sách, hàm và lập trình giải quyết vấn đề.`,isPublic:!0,enrolled:!0,pendingRequest:!1,schedule:`Thứ 4 (13:30 - 16:00) · Phòng Lab C102`},{id:`web201`,code:`WEB201-PUB`,name:`HTML, CSS & JavaScript Thực chiến`,teacherName:`ThS. Phạm Ngọc Lan`,languages:[`HTML`,`CSS`,`JavaScript`],coverColor:`linear-gradient(135deg, #d97706, #b45309)`,description:`Khóa học mở (Public) giúp sinh viên xây dựng giao diện web responsive với Bootstrap và Vanilla JS.`,isPublic:!0,enrolled:!1,pendingRequest:!1,schedule:`Tự học theo tiến độ · Public`},{id:`dsa301`,code:`DSA301-K18`,name:`Cấu trúc Dữ liệu & Giải thuật Nâng cao`,teacherName:`TS. Trần Hoàng Nam`,languages:[`C++`,`Python`],coverColor:`linear-gradient(135deg, #7c3aed, #5b21b6)`,description:`Cây nhị phân, đồ thị, quy hoạch động và phân tích độ phức tạp thuật toán.`,isPublic:!1,enrolled:!1,pendingRequest:!1,schedule:`Thứ 6 (09:30 - 11:30) · Yêu cầu duyệt vào lớp`}],lessons:[{id:`les-1`,classId:`cs101`,className:`Nhập môn Lập trình C++`,name:`vong-lap-for`,title:`Bài 1: Vòng lặp for & Tư duy tích lũy`,topic:`Cấu trúc lặp`,theme:`rpg`,isPublic:!0,progress:75,lastReadAt:`2026-12-09T20:15:00`,summary:`Khám phá cách sử dụng vòng lặp for để tính tổng, đếm phần tử và giải cứu Vương quốc Thuật toán.`,theory:`Vòng lặp for gồm 3 thành phần: Khởi tạo biến đếm, Điều kiện dừng và Bước nhảy. Khi điều kiện còn đúng, khối lệnh bên trong tiếp tục thực thi.`,exampleCode:`#include <iostream>
using namespace std;

int main() {
    int sum = 0;
    for (int i = 1; i <= 4; i++) {
        sum += i;
    }
    cout << "Tong = " << sum;
    return 0;
}`,exampleOutput:`Tong = 10`,lineByLine:[{line:5,code:`int sum = 0;`,explain:`Khởi tạo biến tích lũy sum = 0 trước khi vào vòng lặp.`,state:`sum = 0`},{line:6,code:`for (int i = 1; i <= 4; i++)`,explain:`Bắt đầu vòng lặp với i = 1, kiểm tra i <= 4 (Đúng).`,state:`i = 1, sum = 0`},{line:7,code:`sum += i;`,explain:`Cộng dồn giá trị i vào sum. Lặp lại cho i = 2, 3, 4.`,state:`i = 4 -> sum = 10`},{line:9,code:`cout << "Tong = " << sum;`,explain:`Sau khi i tăng lên 5 (Sai điều kiện), in kết quả cuối cùng.`,state:`Output: Tong = 10`}],quiz:{question:`Nếu đổi điều kiện thành i < 4 trong ví dụ trên, giá trị sum in ra là bao nhiêu?`,options:[`6`,`10`,`4`,`15`],answerIndex:0}},{id:`les-2`,classId:`py102`,className:`Lập trình Python Cơ bản`,name:`ham-va-tham-so`,title:`Bài 2: Hàm (Function) & Tham số trong Python`,topic:`Hàm`,theme:`standard`,isPublic:!1,progress:40,lastReadAt:`2026-12-09T18:00:00`,summary:`Chia nhỏ chương trình thành các module độc lập, dễ bảo trì và tái sử dụng.`,theory:`Hàm giúp đóng gói một khối chức năng với từ khóa def, nhận tham số đầu vào và trả về kết quả qua return.`,exampleCode:`def tinh_giai_thua(n):
    kq = 1
    for i in range(1, n + 1):
        kq *= i
    return kq

print(tinh_giai_thua(5))`,exampleOutput:`120`,lineByLine:[{line:1,code:`def tinh_giai_thua(n):`,explain:`Định nghĩa hàm nhận tham số nguyên n.`,state:`n = 5`},{line:2,code:`kq = 1`,explain:`Khởi tạo kết quả bằng 1.`,state:`kq = 1`},{line:3,code:`for i in range(1, n + 1):`,explain:`Duyệt i từ 1 đến 5.`,state:`i = 1..5`},{line:5,code:`return kq`,explain:`Trả về giá trị 120 cho lời gọi hàm.`,state:`Return: 120`}],quiz:{question:`Từ khóa nào dùng để trả về giá trị từ một hàm trong C++ và Python?`,options:[`break`,`return`,`output`,`yields`],answerIndex:1}},{id:`les-3`,classId:`cs101`,className:`Nhập môn Lập trình C++`,name:`mang-mot-chieu`,title:`Bài 3: Mảng 1 chiều & Duyệt phần tử`,topic:`Mảng`,theme:`standard`,isPublic:!1,progress:20,lastReadAt:`2026-12-08T14:30:00`,summary:`Lưu trữ tập hợp dữ liệu cùng kiểu và thực hiện tìm kiếm, tìm min/max trên mảng.`,theory:`Mảng 1 chiều có chỉ số bắt đầu từ 0 đến n - 1. Truy cập phần tử thứ i bằng a[i] trong O(1).`,exampleCode:`#include <iostream>
using namespace std;
int main() {
    int a[] = {3, 7, 2, 9};
    int mx = a[0];
    for (int i = 1; i < 4; i++) {
        if (a[i] > mx) mx = a[i];
    }
    cout << mx;
}`,exampleOutput:`9`,lineByLine:[{line:4,code:`int a[] = {3, 7, 2, 9};`,explain:`Khai báo mảng 4 phần tử.`,state:`a = [3,7,2,9]`},{line:5,code:`int mx = a[0];`,explain:`Giả sử phần tử đầu tiên là lớn nhất.`,state:`mx = 3`}],quiz:{question:`Chỉ số hợp lệ của mảng có 5 phần tử trong C++ là?`,options:[`1 đến 5`,`0 đến 4`,`0 đến 5`,`1 đến 4`],answerIndex:1}},{id:`les-4`,classId:`dsa301`,className:`Cấu trúc Dữ liệu & Giải thuật Nâng cao`,name:`quy-hoach-dong`,title:`Bài 1: Nhập môn Quy hoạch động (Private)`,topic:`DP`,theme:`standard`,isPublic:!1,progress:0,lastReadAt:`2026-12-01T10:00:00`,summary:`Bài giảng nội bộ dành riêng cho sinh viên đã tham gia lớp DSA301.`,theory:`Lưu kết quả các bài toán con để tránh tính lại.`,exampleCode:`// DSA301 private lesson`,exampleOutput:``,lineByLine:[],quiz:null}],announcements:[{id:`ann-1`,category:`school`,classId:null,className:`Phòng Đào tạo & Quản trị Hệ thống`,author:`Quản trị Hệ thống`,title:`Bảo trì hệ thống chấm bài tự động & cập nhật Check50`,type:`Thông báo`,createdAt:`2026-12-09 08:30`,isToday:!0,deadline:`Không có hạn`,excerpt:`Hệ thống đã nâng cấp Check50 phiên bản mới hỗ trợ kiểm tra style và test case Python/C++ nhanh hơn.`,content:`Chào các bạn sinh viên,

Hệ thống CodeSkill vừa hoàn tất nâng cấp bộ kiểm thử Check50. Các bạn có thể mở Code Space và gõ lệnh \`check50\` hoặc \`check cs101/\` để trải nghiệm tốc độ chấm bài mới.

Nếu gặp lỗi kết nối GitHub, vui lòng xem lại mục Hướng dẫn sử dụng.`,completed:!1,read:!1,links:[{label:`Mở Code Space ngay`,url:`/student-codespace.html`},{label:`Tài liệu Check50 chính thức`,url:`https://cs50.readthedocs.io/projects/check50/en/latest/`,external:!0}]},{id:`ann-2`,category:`school`,classId:null,className:`Phòng Đào tạo`,author:`Quản trị Hệ thống`,title:`Lịch thi giữa kỳ Thực hành Nhập môn Lập trình`,type:`Lịch`,createdAt:`2026-12-08 15:00`,isToday:!1,deadline:`2026-12-20 23:59`,excerpt:`Sinh viên kiểm tra danh sách phòng thi và hoàn thành xác nhận tài khoản trước ngày 20/12.`,content:`Kỳ thi giữa kỳ thực hành sẽ diễn ra tập trung tại phòng máy tòa B. Sinh viên vui lòng kiểm tra lại thông tin cá nhân và email trường cấp trong mục Không gian cá nhân.`,completed:!0,read:!0,links:[{label:`Xem không gian cá nhân`,url:`/student-profile.html`}]},{id:`ann-3`,category:`class`,classId:`cs101`,className:`Nhập môn Lập trình C++`,author:`TS. Trần Hoàng Nam`,title:`Nhắc nộp bài tập Tuần 6: Mảng 1 chiều & Vòng lặp`,type:`Công việc`,createdAt:`2026-12-09 09:45`,isToday:!0,deadline:`2026-12-13 23:59`,excerpt:`Các em nhớ đọc lại Bài 1 và hoàn thành bài tập Tìm phần tử lớn thứ hai trước Chủ Nhật tuần này.`,content:`Chào cả lớp CS101,

Thầy đã mở bài tập thực hành tuần 6. Các em cần:
1. Đọc lại bài giảng Vòng lặp for.
2. Vào làm bài 'Tìm phần tử lớn thứ hai trong mảng' và chạy \`check50\` đạt tối thiểu 2/2 test case.

Chúc các em học tốt!`,completed:!1,read:!1,links:[{label:`Đi tới Bài 1: Vòng lặp for`,url:`/student-lesson.html?classId=cs101&name=vong-lap-for`},{label:`Đi tới Bài tập tuần 6`,url:`/student-exercise.html?classId=cs101&name=tim-phan-tu-lon-thu-hai`}]},{id:`ann-4`,category:`class`,classId:`py102`,className:`Lập trình Python Cơ bản`,author:`ThS. Lê Minh Tuấn`,title:`Bình chọn lịch học bù Lab Python tuần tới`,type:`Bình chọn`,createdAt:`2026-12-09 11:10`,isToday:!0,deadline:`2026-12-11 18:00`,excerpt:`Lớp bình chọn khung giờ học bù phù hợp nhất (Thứ 7 sáng hoặc Chủ nhật tối online).`,content:`Do lịch hội thảo khoa, buổi Lab ngày Thứ 4 tuần sau sẽ dời sang cuối tuần. Các bạn chọn 1 trong 2 phương án bên dưới nhé.`,pollOptions:[`Thứ 7 (08:30 - 11:00) tại Lab C102`,`Chủ Nhật (19:30 - 21:30) qua Google Meet`],completed:!1,read:!1,links:[]},{id:`ann-5`,category:`class`,classId:`dsa301`,className:`Cấu trúc Dữ liệu & Giải thuật Nâng cao`,author:`TS. Trần Hoàng Nam`,title:`Thông báo nội bộ lớp DSA301 (Không thuộc lớp đang học)`,type:`Thông báo`,createdAt:`2026-12-09 07:00`,isToday:!1,deadline:`Không có hạn`,excerpt:`Thông báo này dùng để kiểm thử phân quyền MSW 404 khi sinh viên chưa tham gia lớp.`,content:`Nội dung bí mật của lớp DSA301.`,completed:!1,read:!1,links:[]}],assignments:[{id:`ass-1`,classId:`py102`,className:`Lập trình Python Cơ bản`,author:`ThS. Lê Minh Tuấn`,name:`tong-so-chan`,title:`Tính tổng các số chẵn từ 1 đến N`,topic:`Cấu trúc lặp`,difficulty:`Dễ`,language:`python`,isPublic:!0,completed:!0,createdAt:`2026-12-05 10:00`,deadline:`2026-12-12 23:59`,excerpt:`Viết hàm solve(n) trả về tổng tất cả các số nguyên dương chẵn <= n.`,description:"Viết hàm `solve(n)` trong file `main.py` trả về tổng tất cả các số nguyên dương chẵn nhỏ hơn hoặc bằng `n`. Ví dụ: `solve(10)` trả về `30`.",starterCode:`def solve(n):
    total = 0
    for i in range(2, n + 1, 2):
        total += i
    return total

print(solve(10))`,testCases:[{input:`n = 10`,expected:`30`},{input:`n = 5`,expected:`6`},{input:`n = 1`,expected:`0`}]},{id:`ass-2`,classId:`cs101`,className:`Nhập môn Lập trình C++`,author:`TS. Trần Hoàng Nam`,name:`kiem-tra-so-nguyen-to`,title:`Kiểm tra số nguyên tố`,topic:`Hàm`,difficulty:`Trung bình`,language:`cpp`,isPublic:!1,completed:!1,createdAt:`2026-12-08 09:00`,deadline:`2026-12-14 23:59`,excerpt:`Viết hàm isPrime(int n) trả về true nếu n là số nguyên tố, ngược lại false.`,description:"Viết hàm `bool isPrime(int n)` trong file `main.cpp` kiểm tra số nguyên tố với độ phức tạp O(sqrt(n)).",starterCode:`#include <iostream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

int main() {
    cout << isPrime(17);
    return 0;
}`,testCases:[{input:`n = 17`,expected:`1 (true)`},{input:`n = 1`,expected:`0 (false)`},{input:`n = 9`,expected:`0 (false)`}]},{id:`ass-3`,classId:`cs101`,className:`Nhập môn Lập trình C++`,author:`TS. Trần Hoàng Nam`,name:`tim-phan-tu-lon-thu-hai`,title:`Tìm phần tử lớn thứ hai trong mảng`,topic:`Mảng 1 chiều`,difficulty:`Khó`,language:`cpp`,isPublic:!1,completed:!1,createdAt:`2026-12-09 09:30`,deadline:`2026-12-15 23:59`,excerpt:`Cho mảng số nguyên gồm N phần tử. Tìm giá trị lớn thứ hai khác giá trị lớn nhất.`,description:"Cho mảng số nguyên `a` gồm `n` phần tử. Hãy viết hàm `secondMax(int a[], int n)` trả về giá trị lớn thứ hai (phân biệt với giá trị lớn nhất). Nếu không tồn tại, trả về `-1`.",starterCode:`#include <iostream>
using namespace std;

int secondMax(int a[], int n) {
    // Viết code của bạn tại đây
    return -1;
}

int main() {
    int a[] = {5, 9, 2, 9, 7};
    cout << secondMax(a, 5);
    return 0;
}`,testCases:[{input:`[5, 9, 2, 9, 7]`,expected:`7`},{input:`[3, 3, 3]`,expected:`-1`}]},{id:`ass-4`,classId:`common`,className:`Bài tập chung (Admin)`,author:`Quản trị Hệ thống`,name:`hello-codeskill`,title:`Làm quen Code Space & Check50`,topic:`Nhập môn`,difficulty:`Dễ`,language:`python`,isPublic:!0,completed:!1,createdAt:`2026-12-01 08:00`,deadline:`Không có hạn`,excerpt:`Bài tập công khai giúp sinh viên làm quen thao tác tạo file, chạy Python và kiểm tra bằng check50.`,description:"In ra dòng chữ `Hello, CodeSkill!` bằng Python và chạy `check50` để xác nhận môi trường hoạt động.",starterCode:`print("Hello, CodeSkill!")`,testCases:[{input:`(không có)`,expected:`Hello, CodeSkill!`}]}],studentStats:{weeklyReadingMinutes:[35,50,25,60,45,70,40],monthlyReadingMinutes:[180,240,290,325],weeklyAssignmentsOnTime:4,weeklyAssignmentsTotal:5,monthlyAssignmentsOnTime:14,monthlyAssignmentsTotal:16,companionType:`plant`,studyScore:82}};export{e as t};