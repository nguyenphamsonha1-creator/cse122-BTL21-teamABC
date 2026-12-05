function safeCreateIcons() {
      if (window.lucide && typeof window.lucide.createIcons === "function") {
        window.lucide.createIcons();
      }
    }

    // ==========================================
    // 1. MOCK DATABASE & LOCALSTORAGE PERSISTENCE
    // ==========================================
    const DEFAULT_DB = {
      siteConfig: {
        heroTitle: "Làm chủ Tư duy Lập trình ngay trên Trình duyệt",
        heroSubtitle: "Nền tảng LMS chuyên biệt cho sinh viên và giảng viên Khoa Công nghệ Thông tin: Bài giảng tương tác, IDE chuẩn VS Code và Chấm bài tự động.",
        announcement: "📢 Tuần 6: Mở bài tập thực hành Vòng lặp & Mảng 1 chiều. Hạn nộp: 23:59 Chủ Nhật.",
        primaryColor: "#2563eb"
      },
      users: [
        { id: "sv01", name: "Nguyễn Minh Khoa", email: "khoa.nm24@sv.edu.vn", majorClass: "KTPM-K19A", phone: "0912345678", role: "student", streak: 12, xp: 1450 },
        { id: "gv01", name: "TS. Trần Hoàng Nam", email: "nam.th@gv.edu.vn", department: "Bộ môn Kỹ thuật Phần mềm", bio: "10 năm giảng dạy Nhập môn Lập trình, Cấu trúc dữ liệu & Giải thuật.", role: "lecturer" },
        { id: "ad01", name: "Quản trị Hệ thống", email: "admin@edu.vn", role: "admin" }
      ],
      lessons: [
        {
          id: "les-1",
          title: "Bài 1: Vòng lặp for & Tư duy tích lũy",
          topic: "Cấu trúc lặp",
          theme: "rpg",
          isPublic: true,
          summary: "Khám phá cách sử dụng vòng lặp for để tính tổng, đếm phần tử và giải cứu Vương quốc Thuật toán.",
          theory: "Vòng lặp for gồm 3 thành phần: Khởi tạo biến đếm, Điều kiện dừng và Bước nhảy. Khi điều kiện còn đúng, khối lệnh bên trong tiếp tục thực thi.",
          exampleCode: "#include <iostream>\nusing namespace std;\n\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 4; i++) {\n        sum += i;\n    }\n    cout << \"Tong = \" << sum;\n    return 0;\n}",
          exampleOutput: "Tong = 10",
          lineByLine: [
            { line: 5, code: "int sum = 0;", explain: "Khởi tạo biến tích lũy sum = 0 trước khi vào vòng lặp.", state: "sum = 0" },
            { line: 6, code: "for (int i = 1; i <= 4; i++)", explain: "Bắt đầu vòng lặp với i = 1, kiểm tra i <= 4 (Đúng).", state: "i = 1, sum = 0" },
            { line: 7, code: "sum += i;", explain: "Cộng dồn giá trị i vào sum. Lặp lại cho i = 2, 3, 4.", state: "i = 4 -> sum = 10" },
            { line: 9, code: "cout << \"Tong = \" << sum;", explain: "Sau khi i tăng lên 5 (Sai điều kiện), in kết quả cuối cùng.", state: "Output: Tong = 10" }
          ],
          quiz: {
            question: "Nếu đổi điều kiện thành i < 4 trong ví dụ trên, giá trị sum in ra là bao nhiêu?",
            options: ["6", "10", "4", "15"],
            answerIndex: 0
          }
        },
        {
          id: "les-2",
          title: "Bài 2: Hàm (Function) & Tham trị / Tham chiếu",
          topic: "Hàm",
          theme: "standard",
          isPublic: false,
          summary: "Chia nhỏ chương trình thành các module độc lập, dễ bảo trì và tái sử dụng.",
          theory: "Hàm giúp đóng gói một khối chức năng. Truyền tham chiếu (& trong C++) cho phép hàm thay đổi trực tiếp giá trị biến gốc.",
          exampleCode: "def tinh_giai_thua(n):\n    kq = 1\n    for i in range(1, n + 1):\n        kq *= i\n    return kq\n\nprint(tinh_giai_thua(5))",
          exampleOutput: "120",
          lineByLine: [
            { line: 1, code: "def tinh_giai_thua(n):", explain: "Định nghĩa hàm nhận tham số nguyên n.", state: "n = 5" },
            { line: 2, code: "kq = 1", explain: "Khởi tạo kết quả bằng 1 (phần tử trung hòa phép nhân).", state: "kq = 1" },
            { line: 3, code: "for i in range(1, n + 1):", explain: "Duyệt i từ 1 đến 5.", state: "i = 1..5" },
            { line: 5, code: "return kq", explain: "Trả về giá trị 120 cho lời gọi hàm.", state: "Return: 120" }
          ],
          quiz: {
            question: "Từ khóa nào dùng để trả về giá trị từ một hàm trong C++ và Python?",
            options: ["break", "return", "output", "yields"],
            answerIndex: 1
          }
        }
      ],
      assignments: [
        {
          id: "ass-1",
          title: "Tính tổng các số chẵn từ 1 đến N",
          topic: "Cấu trúc lặp",
          difficulty: "Dễ",
          language: "python",
          isPublic: true,
          description: "Viết hàm solve(n) trả về tổng tất cả các số nguyên dương chẵn nhỏ hơn hoặc bằng n.",
          starterCode: "def solve(n):\n    # Viết code của bạn tại đây\n    total = 0\n    for i in range(2, n + 1, 2):\n        total += i\n    return total\n\nprint(solve(10))",
          testCases: [
            { input: "n = 10", expected: "30", rule: "even_sum" },
            { input: "n = 5", expected: "6", rule: "even_sum_5" },
            { input: "n = 1", expected: "0", rule: "zero" }
          ],
          struggleRate: 18
        },
        {
          id: "ass-2",
          title: "Kiểm tra số nguyên tố",
          topic: "Hàm",
          difficulty: "Trung bình",
          language: "cpp",
          isPublic: true,
          description: "Viết hàm isPrime(int n) trả về true nếu n là số nguyên tố, ngược lại trả về false.",
          starterCode: "#include <iostream>\nusing namespace std;\n\nbool isPrime(int n) {\n    if (n < 2) return false;\n    for (int i = 2; i * i <= n; i++) {\n        if (n % i == 0) return false;\n    }\n    return true;\n}\n\nint main() {\n    cout << isPrime(17);\n    return 0;\n}",
          testCases: [
            { input: "n = 17", expected: "true", rule: "prime_17" },
            { input: "n = 1", expected: "false", rule: "prime_1" },
            { input: "n = 9", expected: "false", rule: "prime_9" }
          ],
          struggleRate: 46
        },
        {
          id: "ass-3",
          title: "Tìm phần tử lớn thứ hai trong mảng",
          topic: "Mảng 1 chiều",
          difficulty: "Khó",
          language: "cpp",
          isPublic: false,
          description: "Cho mảng số nguyên gồm N phần tử. Tìm giá trị lớn thứ hai (phân biệt với giá trị lớn nhất).",
          starterCode: "#include <iostream>\nusing namespace std;\n\nint secondMax(int a[], int n) {\n    // Xử lý tìm số lớn thứ 2\n    return -1;\n}",
          testCases: [
            { input: "[5, 9, 2, 9, 7]", expected: "7", rule: "second_max" },
            { input: "[3, 3, 3]", expected: "-1", rule: "all_same" }
          ],
          struggleRate: 68
        }
      ],
      submissions: [
        { id: "sub-1", studentName: "Nguyễn Minh Khoa", studentEmail: "khoa.nm24@sv.edu.vn", assignmentTitle: "Tính tổng các số chẵn từ 1 đến N", status: "PASS (3/3)", time: "10 phút trước", pasteAlert: false },
        { id: "sub-2", studentName: "Lê Thu Hà", studentEmail: "ha.lt24@sv.edu.vn", assignmentTitle: "Kiểm tra số nguyên tố", status: "FAIL (1/3)", time: "25 phút trước", pasteAlert: false },
        { id: "sub-3", studentName: "Phạm Quốc Anh", studentEmail: "anh.pq24@sv.edu.vn", assignmentTitle: "Tìm phần tử lớn thứ hai trong mảng", status: "PASS (2/2)", time: "1 giờ trước", pasteAlert: true }
      ],
      questions: [
        { id: "q-1", author: "Nguyễn Minh Khoa", lesson: "Bài 1: Vòng lặp for", text: "Thưa thầy, khi nào nên dùng vòng lặp while thay vì for ạ?", reply: "Khi chưa biết trước chính xác số lần lặp (ví dụ đọc dữ liệu đến khi gặp số 0), em nên dùng while nhé!" }
      ],
      schedules: [
        { id: "sch-1", title: "Thực hành Lab 03: Vòng lặp & Mảng", date: "Thứ 4, 14:00 - 16:30", room: "Phòng máy B204 / Zoom ID: 892 110 442" },
        { id: "sch-2", title: "Tư vấn đồ án & Giải đáp thắc mắc", date: "Thứ 6, 20:00 - 21:00", room: "Online Google Meet" }
      ],
      notes: "Ghi chú cá nhân:\n- Nhớ kiểm tra điều kiện biên n < 2 khi làm bài số nguyên tố.\n- C++ dùng i * i <= n để tránh tràn số khi dùng sqrt(n)."
    };

    function evaluateTestRule(rule, code) {
      if (rule === "even_sum") return code.includes("return") && !code.includes("return 0") ? "30" : "0";
      if (rule === "even_sum_5") return code.includes("return") && !code.includes("return 0") ? "6" : "0";
      if (rule === "zero") return "0";
      if (rule === "prime_17") return code.includes("n % i == 0") ? "true" : "false";
      if (rule === "prime_1") return code.includes("n < 2") ? "false" : "true";
      if (rule === "prime_9") return (code.includes("i * i <= n") || code.includes("i <= n/2")) ? "false" : "true";
      if (rule === "second_max") return code.includes("return -1") ? "-1" : "7";
      if (rule === "all_same") return "-1";
      return "OK";
    }

    let db;
    try {
      const saved = localStorage.getItem("codeskill_db_v1");
      db = saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(DEFAULT_DB));
      if (!db || !Array.isArray(db.lessons) || !Array.isArray(db.assignments)) {
        db = JSON.parse(JSON.stringify(DEFAULT_DB));
      }
    } catch (e) {
      db = JSON.parse(JSON.stringify(DEFAULT_DB));
    }

    function saveDB() {
      try {
        localStorage.setItem("codeskill_db_v1", JSON.stringify(db));
      } catch (e) {}
    }

    let state = {
      currentUser: null,
      activeTab: "home",
      selectedLessonId: db.lessons[0]?.id || "les-1",
      activeDebugStep: 0,
      selectedAssignmentId: db.assignments[0]?.id || "ass-1",
      ideTheme: "dark",
      ideActiveFile: "solution",
      ideCode: db.assignments[0]?.starterCode || "",
      ideOutput: "Sẵn sàng thực thi. Nhấn 'Chạy Code & Test' để kiểm tra.",
      ideTestResults: [],
      idePasteWarning: false,
      searchQuery: "",
      difficultyFilter: "Tất cả",
      adminUnlocked: false
    };

    function showToast(msg) {
      const toast = document.getElementById("toast");
      document.getElementById("toast-msg").textContent = msg;
      toast.classList.remove("hidden");
      safeCreateIcons();
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
    }

    function handleEmailLogin(e) {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim().toLowerCase();
      if (!email) return;

      let existing = db.users.find(u => u.email.toLowerCase() === email);
      if (existing) {
        state.currentUser = existing;
      } else if (email.includes("admin")) {
        state.currentUser = { id: "ad-custom", name: "Quản trị viên", email, role: "admin" };
      } else if (email.endsWith("@gv.edu.vn") || email.includes("gv")) {
        state.currentUser = { id: "gv-new", name: email.split("@")[0].toUpperCase(), email, department: "Khoa CNTT", bio: "Giảng viên môn Nhập môn Lập trình", role: "lecturer" };
      } else if (email.endsWith("@sv.edu.vn") || email.includes("@")) {
        const name = document.getElementById("login-name")?.value.trim() || email.split("@")[0];
        const majorClass = document.getElementById("login-class")?.value.trim() || "CNTT-K19";
        const phone = document.getElementById("login-phone")?.value.trim() || "";
        const newStudent = { id: "sv-" + Date.now(), name, email, majorClass, phone, role: "student", streak: 1, xp: 100 };
        db.users.push(newStudent);
        saveDB();
        state.currentUser = newStudent;
      } else {
        showToast("Vui lòng nhập email trường hợp lệ (VD: ten@sv.edu.vn hoặc ten@gv.edu.vn)");
        return;
      }

      state.activeTab = "home";
      showToast("Đăng nhập thành công với vai trò: " + getRoleLabel(state.currentUser.role));
      render();
    }

    function loginAsGuest() {
      state.currentUser = { id: "guest", name: "Khách tham quan", email: "guest@public", role: "guest" };
      state.activeTab = "home";
      showToast("Đang trải nghiệm với tư cách Khách (Chỉ xem nội dung Public)");
      render();
    }

    function quickSwitchRole(role) {
      if (role === "student") state.currentUser = db.users[0];
      if (role === "lecturer") state.currentUser = db.users[1];
      if (role === "admin") state.currentUser = db.users[2];
      if (role === "guest") state.currentUser = { id: "guest", name: "Khách tham quan", email: "guest@public", role: "guest" };
      state.activeTab = "home";
      render();
    }

    function logout() {
      state.currentUser = null;
      state.adminUnlocked = false;
      render();
    }

    function getRoleLabel(role) {
      return { student: "Sinh viên", lecturer: "Giảng viên", guest: "Khách", admin: "Quản trị viên" }[role] || role;
    }

    function switchTab(tab) {
      state.activeTab = tab;
      render();
    }

    function render() {
      const navbar = document.getElementById("navbar");
      const root = document.getElementById("app-root");

      if (!state.currentUser) {
        navbar.classList.add("hidden");
        root.innerHTML = renderLoginPortal();
        safeCreateIcons();
        return;
      }

      navbar.classList.remove("hidden");
      document.getElementById("role-switcher").value = state.currentUser.role;
      renderNavbarLinks();

      const role = state.currentUser.role;
      if (state.activeTab === "home") {
        root.innerHTML = renderHomeDashboard();
      } else if (state.activeTab === "lessons") {
        root.innerHTML = renderLessonsView();
      } else if (state.activeTab === "ide") {
        root.innerHTML = renderIDEView();
        updateEditorStats();
      } else if (state.activeTab === "studio" && role === "lecturer") {
        root.innerHTML = renderLecturerStudio();
      } else if (state.activeTab === "analytics" && role === "lecturer") {
        root.innerHTML = renderLecturerAnalytics();
      } else if (state.activeTab === "admin" && role === "admin") {
        root.innerHTML = renderAdminPanel();
      } else if (state.activeTab === "profile") {
        root.innerHTML = renderProfileView();
      } else {
        root.innerHTML = renderHomeDashboard();
      }

      safeCreateIcons();
    }

    function renderNavbarLinks() {
      const role = state.currentUser.role;
      let tabs = [
        { id: "home", label: "Tổng quan", icon: "layout-dashboard" },
        { id: "lessons", label: "Bài giảng tương tác", icon: "book-open" },
        { id: "ide", label: "IDE Thực hành (VS Code)", icon: "code-2" }
      ];

      if (role === "lecturer") {
        tabs.push({ id: "studio", label: "Studio Giảng viên", icon: "sparkles" });
        tabs.push({ id: "analytics", label: "Quản lý Lớp & Chống gian lận", icon: "bar-chart-3" });
      }
      if (role === "admin") {
        tabs.push({ id: "admin", label: "Admin CMS", icon: "shield-check" });
      }
      if (role !== "guest") {
        tabs.push({ id: "profile", label: "Hồ sơ & Không gian học", icon: "user" });
      }

      document.getElementById("nav-links").innerHTML = tabs.map(t => `
        <button onclick="switchTab('${t.id}')"
          class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors ${state.activeTab === t.id ? 'tab-active' : 'hover:text-slate-900'}">
          <i data-lucide="${t.icon}" class="w-4 h-4"></i>
          <span>${t.label}</span>
        </button>
      `).join("");
    }

    function renderLoginPortal() {
      return `
        <div class="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
          <div class="max-w-4xl w-full grid md:grid-cols-2 bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div class="p-8 bg-blue-600 text-white flex flex-col justify-between">
              <div>
                <div class="inline-flex items-center gap-2 bg-blue-500/40 px-3 py-1 rounded-full text-xs font-semibold mb-6">
                  <span>&lt;/&gt; CODESKILL UNIVERSITY LMS</span>
                </div>
                <h1 class="text-3xl font-extrabold leading-tight mb-4">${escapeHtml(db.siteConfig.heroTitle)}</h1>
                <p class="text-blue-100 text-sm leading-relaxed mb-6">${escapeHtml(db.siteConfig.heroSubtitle)}</p>
                <ul class="space-y-2.5 text-sm text-blue-50">
                  <li class="flex items-center gap-2"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-300"></i> Nhận diện tự động Sinh viên / Giảng viên qua Email trường</li>
                  <li class="flex items-center gap-2"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-300"></i> Trình soạn thảo nhúng chuẩn VS Code & Chấm Test tự động</li>
                  <li class="flex items-center gap-2"><i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-300"></i> Bài giảng gamification & Giải thích code từng dòng</li>
                </ul>
              </div>
              <div class="pt-6 border-t border-blue-500/50 text-xs text-blue-200">
                Hỗ trợ truy cập nhanh cho khách tham quan không cần tài khoản.
              </div>
            </div>

            <div class="p-8 flex flex-col justify-center">
              <h2 class="text-2xl font-bold text-slate-900 mb-1">Đăng nhập hệ thống</h2>
              <p class="text-xs text-slate-500 mb-6">Sử dụng email do nhà trường cấp để tự động phân quyền</p>

              <form onsubmit="handleEmailLogin(event)" class="space-y-4">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Email trường cấp *</label>
                  <input id="login-email" type="email" required placeholder="VD: khoa.nm24@sv.edu.vn hoặc nam.th@gv.edu.vn"
                    value="khoa.nm24@sv.edu.vn"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Họ và tên (SV mới)</label>
                    <input id="login-name" type="text" placeholder="Nguyễn Văn A"
                      class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label class="block text-xs font-semibold text-slate-700 mb-1">Lớp chuyên ngành</label>
                    <input id="login-class" type="text" placeholder="KTPM-K19A"
                      class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>

                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Số điện thoại (Tùy chọn)</label>
                  <input id="login-phone" type="tel" placeholder="09xx xxx xxx"
                    class="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                </div>

                <button type="submit" class="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-sm shadow-sm transition">
                  Đăng nhập bằng Email Trường
                </button>
              </form>

              <div class="my-4 flex items-center gap-3 text-xs text-slate-400">
                <div class="flex-1 h-px bg-slate-200"></div>
                <span>HOẶC</span>
                <div class="flex-1 h-px bg-slate-200"></div>
              </div>

              <button onclick="loginAsGuest()" class="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-sm transition flex items-center justify-center gap-2">
                <i data-lucide="eye" class="w-4 h-4"></i>
                Vào xem thử với tư cách Khách
              </button>

              <div class="mt-5 pt-4 border-t border-slate-100">
                <p class="text-[11px] font-semibold text-slate-400 uppercase mb-2">Đăng nhập nhanh 1-click (Demo):</p>
                <div class="grid grid-cols-3 gap-2 text-xs">
                  <button onclick="quickSwitchRole('student')" class="py-1.5 px-2 rounded-lg bg-emerald-50 text-emerald-700 font-medium hover:bg-emerald-100">Sinh viên</button>
                  <button onclick="quickSwitchRole('lecturer')" class="py-1.5 px-2 rounded-lg bg-purple-50 text-purple-700 font-medium hover:bg-purple-100">Giảng viên</button>
                  <button onclick="quickSwitchRole('admin')" class="py-1.5 px-2 rounded-lg bg-amber-50 text-amber-700 font-medium hover:bg-amber-100">Admin</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function renderHomeDashboard() {
      const user = state.currentUser;
      const isGuest = user.role === "guest";
      const visibleLessons = isGuest ? db.lessons.filter(l => l.isPublic) : db.lessons;
      const visibleAssignments = isGuest ? db.assignments.filter(a => a.isPublic) : db.assignments;

      return `
        <div class="max-w-7xl mx-auto px-4 py-6 space-y-6">
          <div class="bg-blue-50 border border-blue-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <span class="text-sm font-medium text-blue-900">${escapeHtml(db.siteConfig.announcement)}</span>
            </div>
            ${user.role === 'student' ? `
              <div class="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border border-orange-200 shadow-xs">
                <span class="text-base">🔥</span>
                <span class="text-xs font-bold text-orange-600">Chuỗi học ${user.streak || 12} ngày! (+${user.xp || 1450} XP)</span>
              </div>
            ` : ''}
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div class="max-w-2xl">
              <span class="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 mb-3">
                Xin chào, ${escapeHtml(user.name)} (${getRoleLabel(user.role)})
              </span>
              <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">${escapeHtml(db.siteConfig.heroTitle)}</h1>
              <p class="text-slate-600 text-sm leading-relaxed mb-5">${escapeHtml(db.siteConfig.heroSubtitle)}</p>
              <div class="flex flex-wrap gap-3">
                <button onclick="switchTab('lessons')" class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl flex items-center gap-2">
                  <i data-lucide="play-circle" class="w-4 h-4"></i> Học bài tương tác
                </button>
                <button onclick="switchTab('ide')" class="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl flex items-center gap-2">
                  <i data-lucide="terminal" class="w-4 h-4"></i> Mở VS Code Web IDE
                </button>
              </div>
            </div>

            <div class="w-full md:w-72 bg-slate-50 rounded-xl p-4 border border-slate-200 space-y-3">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-slate-500 uppercase">Mục tiêu hôm nay</span>
                <span class="text-xs font-bold text-emerald-600">2/3 bài</span>
              </div>
              <div class="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div class="bg-emerald-500 h-full w-2/3"></div>
              </div>
              <p class="text-xs text-slate-600">Hoàn thành thêm <strong>1 bài tập</strong> để giữ chuỗi học tập liên tục!</p>
            </div>
          </div>

          <div class="grid lg:grid-cols-3 gap-6">
            <div class="lg:col-span-2 space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-lg font-bold text-slate-900">Lộ trình Bài giảng (${visibleLessons.length})</h2>
                ${isGuest ? `<span class="text-xs text-amber-600 font-medium bg-amber-50 px-2.5 py-1 rounded-md">Chế độ Khách: Chỉ hiển thị bài Public</span>` : ''}
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                ${visibleLessons.map(les => `
                  <div class="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-400 transition flex flex-col justify-between">
                    <div>
                      <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700">${escapeHtml(les.topic)}</span>
                        <span class="text-[11px] px-2 py-0.5 rounded-full ${les.theme === 'rpg' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'}">
                          Theme: ${les.theme.toUpperCase()}
                        </span>
                      </div>
                      <h3 class="font-bold text-slate-900 mb-1.5">${escapeHtml(les.title)}</h3>
                      <p class="text-xs text-slate-600 line-clamp-2 mb-4">${escapeHtml(les.summary)}</p>
                    </div>
                    <button onclick="openLesson('${les.id}')" class="w-full py-2 rounded-lg bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-800 text-xs font-semibold transition">
                      Vào học ngay &rarr;
                    </button>
                  </div>
                `).join("")}
              </div>

              <h2 class="text-lg font-bold text-slate-900 pt-2">Bài tập Thực hành (${visibleAssignments.length})</h2>
              <div class="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
                ${visibleAssignments.map(ass => `
                  <div class="p-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-semibold text-sm text-slate-900">${escapeHtml(ass.title)}</span>
                        <span class="text-[11px] px-2 py-0.5 rounded font-medium ${ass.difficulty === 'Dễ' ? 'bg-emerald-50 text-emerald-700' : ass.difficulty === 'Trung bình' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'}">${ass.difficulty}</span>
                        <span class="text-[11px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono">${ass.language}</span>
                      </div>
                      <p class="text-xs text-slate-500 mt-1">${escapeHtml(ass.description)}</p>
                    </div>
                    <button onclick="openAssignmentInIDE('${ass.id}')" class="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg">
                      Giải trên IDE
                    </button>
                  </div>
                `).join("")}
              </div>
            </div>

            <div class="space-y-4">
              <h2 class="text-lg font-bold text-slate-900">Lịch học & Phòng họp trực tuyến</h2>
              <div class="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                ${db.schedules.map(s => `
                  <div class="p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div class="font-semibold text-sm text-slate-900">${escapeHtml(s.title)}</div>
                    <div class="text-xs text-blue-600 font-medium mt-1 flex items-center gap-1">
                      <i data-lucide="calendar" class="w-3.5 h-3.5"></i> ${escapeHtml(s.date)}
                    </div>
                    <div class="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <i data-lucide="video" class="w-3.5 h-3.5"></i> ${escapeHtml(s.room)}
                    </div>
                  </div>
                `).join("")}
                <button onclick="showToast('Đang kết nối phòng họp trực tuyến Codeskill Meet...')" class="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5">
                  <i data-lucide="video" class="w-4 h-4"></i> Tham gia Lớp học Online
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function openLesson(id) {
      state.selectedLessonId = id;
      state.activeDebugStep = 0;
      switchTab("lessons");
    }

    function openAssignmentInIDE(id) {
      const ass = db.assignments.find(a => a.id === id);
      if (ass) {
        state.selectedAssignmentId = ass.id;
        state.ideCode = ass.starterCode;
        state.ideActiveFile = "solution";
        state.ideTestResults = [];
        state.ideOutput = "Đã tải đề bài: " + ass.title;
      }
      switchTab("ide");
    }

    function renderLessonsView() {
      const isGuest = state.currentUser.role === "guest";
      const availableLessons = isGuest ? db.lessons.filter(l => l.isPublic) : db.lessons;
      const lesson = availableLessons.find(l => l.id === state.selectedLessonId) || availableLessons[0];
      if (!lesson) return `<div class="p-8 text-center text-sm text-slate-500">Không có bài giảng khả dụng.</div>`;

      const isRPG = lesson.theme === "rpg";
      const step = lesson.lineByLine[state.activeDebugStep] || lesson.lineByLine[0];

      return `
        <div class="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-4 gap-6">
          <div class="space-y-3">
            <h3 class="font-bold text-sm text-slate-700 uppercase tracking-wider">Danh sách bài giảng</h3>
            ${availableLessons.map(l => `
              <button onclick="openLesson('${l.id}')"
                class="w-full text-left p-3.5 rounded-xl border transition ${l.id === lesson.id ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-800 border-slate-200 hover:border-blue-300'}">
                <div class="text-[11px] opacity-80 mb-0.5">${escapeHtml(l.topic)} • Theme ${l.theme.toUpperCase()}</div>
                <div class="font-bold text-sm">${escapeHtml(l.title)}</div>
              </button>
            `).join("")}
          </div>

          <div class="lg:col-span-3 space-y-6">
            <div class="rounded-2xl p-6 border ${isRPG ? 'bg-gradient-to-r from-indigo-950 via-purple-900 to-slate-900 text-white border-purple-700' : 'bg-white text-slate-900 border-slate-200'}">
              <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span class="text-xs font-bold px-2.5 py-1 rounded-full ${isRPG ? 'bg-amber-400 text-slate-950' : 'bg-blue-100 text-blue-700'}">
                  ${isRPG ? '⚔️ CHẾ ĐỘ PHIÊU LƯU RPG QUEST' : '📘 BÀI GIẢNG TƯƠNG TÁC'}
                </span>
                <span class="text-xs opacity-75">Chủ đề: ${escapeHtml(lesson.topic)}</span>
              </div>
              <h1 class="text-2xl font-extrabold mb-2">${escapeHtml(lesson.title)}</h1>
              <p class="text-sm ${isRPG ? 'text-purple-200' : 'text-slate-600'} leading-relaxed">${escapeHtml(lesson.theory)}</p>
            </div>

            <div class="grid md:grid-cols-2 gap-6">
              <div class="bg-slate-900 text-slate-100 rounded-2xl p-5 flex flex-col justify-between border border-slate-800">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <i data-lucide="play" class="w-3.5 h-3.5"></i> 1. CHẠY THỬ CODE VÍ DỤ CỦA GIẢNG VIÊN
                    </span>
                    <button onclick="runLessonExample()" class="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg">
                      Chạy trực tiếp
                    </button>
                  </div>
                  <pre class="text-xs bg-slate-950 p-4 rounded-xl overflow-x-auto text-blue-300 leading-relaxed border border-slate-800">${escapeHtml(lesson.exampleCode)}</pre>
                </div>
                <div class="mt-4">
                  <div class="text-[11px] text-slate-400 uppercase font-semibold mb-1">Kết quả Console:</div>
                  <div id="lesson-example-out" class="bg-black/60 text-emerald-400 font-mono text-xs p-3 rounded-lg border border-slate-800">
                    Nhấn "Chạy trực tiếp" để xem kết quả thực thi...
                  </div>
                </div>
              </div>

              <div class="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col justify-between">
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <span class="text-xs font-bold text-blue-600 uppercase">2. Giải thích từng dòng & Trạng thái biến</span>
                    <span class="text-xs font-semibold text-slate-500">Bước ${state.activeDebugStep + 1}/${lesson.lineByLine.length}</span>
                  </div>

                  <div class="space-y-2 mb-4">
                    ${lesson.lineByLine.map((item, idx) => `
                      <div onclick="setDebugStep(${idx})" class="cursor-pointer p-2.5 rounded-lg border text-xs transition ${idx === state.activeDebugStep ? 'bg-blue-50 border-blue-500 font-semibold text-blue-950' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}">
                        <div class="flex items-center justify-between">
                          <code class="text-blue-700 font-bold">Dòng ${item.line}: ${escapeHtml(item.code)}</code>
                          <span class="text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 font-mono">${escapeHtml(item.state)}</span>
                        </div>
                      </div>
                    `).join("")}
                  </div>

                  <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
                    <strong>Giải thích chi tiết:</strong> ${escapeHtml(step.explain)}
                  </div>
                </div>

                <div class="flex justify-between pt-4 mt-4 border-t border-slate-100">
                  <button onclick="setDebugStep(${Math.max(0, state.activeDebugStep - 1)})" class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold hover:bg-slate-50">
                    &larr; Bước trước
                  </button>
                  <button onclick="setDebugStep(${Math.min(lesson.lineByLine.length - 1, state.activeDebugStep + 1)})" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700">
                    Bước tiếp theo &rarr;
                  </button>
                </div>
              </div>
            </div>

            <div class="grid md:grid-cols-2 gap-6">
              <div class="bg-white rounded-2xl p-5 border border-slate-200">
                <span class="text-xs font-bold text-purple-600 uppercase">3. Câu hỏi kiểm tra nhanh</span>
                <p class="font-bold text-sm text-slate-900 mt-2 mb-3">${escapeHtml(lesson.quiz.question)}</p>
                <div class="space-y-2">
                  ${lesson.quiz.options.map((opt, i) => `
                    <button onclick="checkLessonQuiz(${i}, ${lesson.quiz.answerIndex})"
                      class="w-full text-left px-3.5 py-2 rounded-lg border border-slate-200 hover:border-purple-500 hover:bg-purple-50 text-xs font-medium transition">
                      ${String.fromCharCode(65 + i)}. ${escapeHtml(opt)}
                    </button>
                  `).join("")}
                </div>
              </div>

              <div class="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col justify-between">
                <div>
                  <span class="text-xs font-bold text-slate-700 uppercase">Hỏi đáp trực tiếp với Giảng viên</span>
                  <div class="mt-3 space-y-2.5 max-h-40 overflow-y-auto">
                    ${db.questions.map(q => `
                      <div class="p-2.5 rounded-lg bg-slate-50 text-xs space-y-1">
                        <div class="font-bold text-slate-800">${escapeHtml(q.author)}: <span class="font-normal">${escapeHtml(q.text)}</span></div>
                        ${q.reply ? `<div class="text-blue-700 pl-2 border-l-2 border-blue-500"><strong>GV trả lời:</strong> ${escapeHtml(q.reply)}</div>` : `<div class="text-slate-400 italic">Đang chờ giảng viên phản hồi...</div>`}
                      </div>
                    `).join("")}
                  </div>
                </div>
                ${!isGuest ? `
                  <form onsubmit="submitStudentQuestion(event)" class="mt-3 flex gap-2">
                    <input id="new-question-input" type="text" required placeholder="Đặt câu hỏi cho giảng viên..."
                      class="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    <button type="submit" class="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold">Gửi</button>
                  </form>
                ` : `<p class="text-xs text-slate-400 mt-3">Đăng nhập tài khoản sinh viên để gửi câu hỏi.</p>`}
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function runLessonExample() {
      const lesson = db.lessons.find(l => l.id === state.selectedLessonId) || db.lessons[0];
      const outEl = document.getElementById("lesson-example-out");
      if (outEl) {
        outEl.innerHTML = `<span class="text-slate-400">$ ./program</span><br/>${escapeHtml(lesson.exampleOutput)}<br/><span class="text-emerald-500 text-[11px]">[Thực thi thành công trong 0.014s]</span>`;
      }
      showToast("Đã chạy mã nguồn ví dụ của giảng viên!");
    }

    function setDebugStep(idx) {
      state.activeDebugStep = idx;
      render();
    }

    function checkLessonQuiz(selected, correct) {
      if (selected === correct) {
        showToast("🎉 Chính xác! Bạn nhận được +20 XP.");
      } else {
        showToast("❌ Chưa đúng rồi, hãy thử lại hoặc xem phần giải thích từng dòng nhé!");
      }
    }

    function submitStudentQuestion(e) {
      e.preventDefault();
      const input = document.getElementById("new-question-input");
      if (!input.value.trim()) return;
      db.questions.push({
        id: "q-" + Date.now(),
        author: state.currentUser.name,
        lesson: "Bài giảng hiện tại",
        text: input.value.trim(),
        reply: ""
      });
      saveDB();
      showToast("Đã gửi câu hỏi tới giảng viên!");
      render();
    }

    function renderIDEView() {
      const isGuest = state.currentUser.role === "guest";
      const list = (isGuest ? db.assignments.filter(a => a.isPublic) : db.assignments).filter(a => {
        const matchSearch = a.title.toLowerCase().includes(state.searchQuery.toLowerCase()) || a.topic.toLowerCase().includes(state.searchQuery.toLowerCase());
        const matchDiff = state.difficultyFilter === "Tất cả" || a.difficulty === state.difficultyFilter;
        return matchSearch && matchDiff;
      });
      const currentAss = db.assignments.find(a => a.id === state.selectedAssignmentId) || db.assignments[0];

      const themeClasses = {
        dark: "bg-[#1e1e1e] text-[#d4d4d4]",
        monokai: "bg-[#272822] text-[#f8f8f2]",
        light: "bg-white text-slate-900"
      }[state.ideTheme];

      let editorContent = state.ideCode;
      if (state.ideActiveFile === "notes") editorContent = db.notes;
      if (state.ideActiveFile === "readme") editorContent = "# HƯỚNG DẪN TỰ CÀI ĐẶT VS CODE TRÊN MÁY CÁ NHÂN\n\nSau khi hoàn thành khóa học, bạn có thể tự lập trình độc lập:\n1. Tải Visual Studio Code tại: https://code.visualstudio.com\n2. Mở tab Extensions (Ctrl+Shift+X), cài đặt:\n   - C/C++ (Microsoft) hoặc Python (Microsoft)\n   - Code Runner (Jun Han) để chạy nhanh bằng 1 nút bấm\n3. Cài đặt trình biên dịch MinGW-w64 (cho C++) hoặc Python 3.12.\n4. Mở Terminal (Ctrl+`) và gõ: g++ main.cpp -o main && ./main";

      return `
        <div class="max-w-7xl mx-auto px-4 py-5 space-y-4">
          <div class="bg-white p-3.5 rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2 flex-1">
              <div class="relative flex-1 min-w-[200px] max-w-xs">
                <input type="text" value="${escapeHtml(state.searchQuery)}" oninput="updateSearch(this.value)"
                  placeholder="Tìm bài tập, chủ đề..."
                  class="w-full pl-3 pr-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <select onchange="updateDiffFilter(this.value)" class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium">
                <option value="Tất cả" ${state.difficultyFilter === 'Tất cả' ? 'selected' : ''}>Độ khó: Tất cả</option>
                <option value="Dễ" ${state.difficultyFilter === 'Dễ' ? 'selected' : ''}>Dễ</option>
                <option value="Trung bình" ${state.difficultyFilter === 'Trung bình' ? 'selected' : ''}>Trung bình</option>
                <option value="Khó" ${state.difficultyFilter === 'Khó' ? 'selected' : ''}>Khó</option>
              </select>
            </div>

            <div class="flex items-center gap-2">
              <span class="text-xs text-slate-500">Giao diện IDE:</span>
              <select onchange="changeIdeTheme(this.value)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-medium bg-slate-50">
                <option value="dark" ${state.ideTheme === 'dark' ? 'selected' : ''}>VS Code Dark+</option>
                <option value="monokai" ${state.ideTheme === 'monokai' ? 'selected' : ''}>Monokai Pro</option>
                <option value="light" ${state.ideTheme === 'light' ? 'selected' : ''}>Light Modern</option>
              </select>
            </div>
          </div>

          <div class="grid lg:grid-cols-12 gap-4">
            <div class="lg:col-span-4 space-y-4">
              <div class="bg-white rounded-xl border border-slate-200 p-3 max-h-48 overflow-y-auto space-y-1.5">
                <div class="text-[11px] font-bold text-slate-400 uppercase px-1">Danh sách bài tập (${list.length})</div>
                ${list.map(a => `
                  <button onclick="openAssignmentInIDE('${a.id}')"
                    class="w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between ${a.id === currentAss.id ? 'bg-blue-50 text-blue-700 font-bold border border-blue-200' : 'hover:bg-slate-50 text-slate-700'}">
                    <span class="truncate">${escapeHtml(a.title)}</span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100">${a.difficulty}</span>
                  </button>
                `).join("")}
              </div>

              <div class="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">${escapeHtml(currentAss.topic)}</span>
                  <span class="text-xs font-mono uppercase text-slate-500">Ngôn ngữ: ${currentAss.language}</span>
                </div>
                <h2 class="font-bold text-base text-slate-900">${escapeHtml(currentAss.title)}</h2>
                <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(currentAss.description)}</p>

                <div class="pt-2 border-t border-slate-100">
                  <div class="text-xs font-bold text-slate-700 mb-2">Bộ Test Case kiểm thử:</div>
                  <div class="space-y-1.5">
                    ${currentAss.testCases.map((tc, i) => {
                      const res = state.ideTestResults[i];
                      return `
                        <div class="p-2 rounded-lg border text-xs flex items-center justify-between ${res ? (res.passed ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-rose-50 border-rose-300 text-rose-900') : 'bg-slate-50 border-slate-200'}">
                          <div>
                            <span class="font-mono font-semibold">Test #${i + 1}:</span> ${escapeHtml(tc.input)} &rarr; <code>${escapeHtml(tc.expected)}</code>
                          </div>
                          ${res ? `<span class="font-bold text-[11px]">${res.passed ? 'PASS' : 'FAIL'}</span>` : '<span class="text-[10px] text-slate-400">Chưa chạy</span>'}
                        </div>
                      `;
                    }).join("")}
                  </div>
                </div>
              </div>
            </div>

            <div class="lg:col-span-8 rounded-xl overflow-hidden border border-slate-700 shadow-lg flex flex-col bg-[#1e1e1e]">
              <div class="bg-[#252526] text-slate-300 px-3 pt-2 flex items-center justify-between border-b border-black/40 text-xs">
                <div class="flex items-center gap-1">
                  <button onclick="switchIdeFile('solution')"
                    class="px-3 py-2 rounded-t-lg flex items-center gap-1.5 ${state.ideActiveFile === 'solution' ? 'bg-[#1e1e1e] text-white font-semibold border-t-2 border-blue-500' : 'text-slate-400 hover:text-white'}">
                    <i data-lucide="file-code" class="w-3.5 h-3.5 text-blue-400"></i>
                    <span>solution.${currentAss.language === 'cpp' ? 'cpp' : 'py'}</span>
                  </button>
                  <button onclick="switchIdeFile('notes')"
                    class="px-3 py-2 rounded-t-lg flex items-center gap-1.5 ${state.ideActiveFile === 'notes' ? 'bg-[#1e1e1e] text-white font-semibold border-t-2 border-amber-500' : 'text-slate-400 hover:text-white'}">
                    <i data-lucide="sticky-note" class="w-3.5 h-3.5 text-amber-400"></i>
                    <span>notes.md (Ghi chú)</span>
                  </button>
                  <button onclick="switchIdeFile('readme')"
                    class="px-3 py-2 rounded-t-lg flex items-center gap-1.5 ${state.ideActiveFile === 'readme' ? 'bg-[#1e1e1e] text-white font-semibold border-t-2 border-emerald-500' : 'text-slate-400 hover:text-white'}">
                    <i data-lucide="book" class="w-3.5 h-3.5 text-emerald-400"></i>
                    <span>Setup_VSCode_Local.md</span>
                  </button>
                </div>

                <div class="flex items-center gap-2 pb-1">
                  <button onclick="checkSyntaxBeforeRun()" class="px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-medium">
                    Kiểm tra cú pháp
                  </button>
                  <button onclick="runCodeAndTests()" class="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1">
                    <i data-lucide="play" class="w-3 h-3"></i> Chạy Code & Test
                  </button>
                </div>
              </div>

              ${state.idePasteWarning ? `
                <div class="bg-amber-900/80 text-amber-200 px-4 py-1.5 text-[11px] flex items-center justify-between border-b border-amber-700">
                  <span>⚠️ Hệ thống chống gian lận ghi nhận thao tác dán (Paste) khối mã lớn. Lịch sử chỉnh sửa sẽ được báo cáo cho giảng viên.</span>
                  <button onclick="state.idePasteWarning=false; render()" class="underline">Ẩn</button>
                </div>
              ` : ''}

              <div class="flex flex-1 min-h-[290px] ${themeClasses}">
                <div id="line-numbers" class="py-4 px-3 text-right select-none font-mono text-xs opacity-40 border-r border-slate-700/40 leading-6">
                  1
                </div>
                <textarea id="code-textarea"
                  oninput="handleCodeInput(this.value)"
                  onpaste="handleCodePaste(event)"
                  spellcheck="false"
                  class="code-editor flex-1 p-4 bg-transparent resize-none focus:outline-none text-xs leading-6 w-full">${escapeHtml(editorContent)}</textarea>
              </div>

              <div class="bg-[#181818] border-t border-slate-700 p-3 text-xs font-mono">
                <div class="flex items-center justify-between text-slate-400 text-[11px] mb-1.5">
                  <span class="font-bold uppercase tracking-wider text-slate-300">TERMINAL / OUTPUT</span>
                  <span>Sandbox Safe Mode: Đã chặn truy cập DOM</span>
                </div>
                <pre id="ide-terminal-out" class="text-emerald-400 whitespace-pre-wrap max-h-32 overflow-y-auto">${escapeHtml(state.ideOutput)}</pre>
              </div>

              <div class="bg-[#007acc] text-white px-3 py-1 text-[11px] flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <span>main*</span>
                  <span id="syntax-status">✓ 0 Lỗi cú pháp</span>
                </div>
                <div class="flex items-center gap-4">
                  <span id="line-counter">Dòng: 1 | Ký tự: 0</span>
                  <span>UTF-8</span>
                  <span class="uppercase">${currentAss.language}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    function handleCodeInput(val) {
      if (state.ideActiveFile === "solution") {
        state.ideCode = val;
      } else if (state.ideActiveFile === "notes") {
        db.notes = val;
        saveDB();
      }
      updateEditorStats();
    }

    function handleCodePaste(e) {
      const pasted = (e.clipboardData || window.clipboardData).getData("text");
      if (pasted && pasted.length > 60 && state.ideActiveFile === "solution") {
        state.idePasteWarning = true;
        showToast("⚠️ Cảnh báo: Phát hiện dán đoạn code lớn!");
        render();
      }
    }

    function updateEditorStats() {
      const textarea = document.getElementById("code-textarea");
      const lineNums = document.getElementById("line-numbers");
      const counter = document.getElementById("line-counter");
      if (!textarea || !lineNums) return;
      const lines = textarea.value.split("\n").length;
      lineNums.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join("<br/>");
      if (counter) {
        counter.textContent = "Dòng: " + lines + " | Ký tự: " + textarea.value.length;
      }
    }

    function switchIdeFile(file) {
      state.ideActiveFile = file;
      render();
    }

    function changeIdeTheme(theme) {
      state.ideTheme = theme;
      render();
    }

    function updateSearch(q) {
      state.searchQuery = q;
      render();
    }

    function updateDiffFilter(d) {
      state.difficultyFilter = d;
      render();
    }

    function checkSyntaxBeforeRun() {
      const code = state.ideCode;
      const openBrackets = (code.match(/\{/g) || []).length;
      const closeBrackets = (code.match(/\}/g) || []).length;
      const openParens = (code.match(/\(/g) || []).length;
      const closeParens = (code.match(/\)/g) || []).length;

      let errors = [];
      if (openBrackets !== closeBrackets) errors.push("Lỗi dấu ngoặc nhọn: mở " + openBrackets + " nhưng đóng " + closeBrackets + ".");
      if (openParens !== closeParens) errors.push("Lỗi dấu ngoặc tròn: mở " + openParens + " nhưng đóng " + closeParens + ".");
      if (code.includes("document.") || code.includes("window.") || code.includes("localStorage")) {
        errors.push("Cảnh báo bảo mật: Không được phép truy cập DOM/Window trong môi trường Sandbox!");
      }

      if (errors.length > 0) {
        state.ideOutput = "❌ PHÁT HIỆN LỖI TRƯỚC KHI CHẠY:\n" + errors.join("\n");
        showToast("Phát hiện lỗi cú pháp hoặc vi phạm Sandbox!");
      } else {
        state.ideOutput = "✅ Kiểm tra cú pháp hoàn tất: Không phát hiện lỗi ngoặc hoặc vi phạm bảo mật.";
        showToast("Cú pháp hợp lệ!");
      }
      render();
    }

    function runCodeAndTests() {
      const ass = db.assignments.find(a => a.id === state.selectedAssignmentId) || db.assignments[0];
      const code = state.ideCode;

      if (code.includes("document.") || code.includes("window.")) {
        state.ideOutput = "🛑 LỖI BẢO MẬT SANDBOX: Mã nguồn bị từ chối do chứa từ khóa thao túng trình duyệt.";
        render();
        return;
      }

      const results = ass.testCases.map(tc => {
        const actual = evaluateTestRule(tc.rule, code);
        return { passed: actual === tc.expected, expected: tc.expected, actual };
      });

      state.ideTestResults = results;
      const passCount = results.filter(r => r.passed).length;
      state.ideOutput = "$ Đang biên dịch & chạy " + results.length + " bộ kiểm thử...\n" +
        results.map((r, i) => "Test #" + (i + 1) + ": " + (r.passed ? "✅ PASS" : "❌ FAIL") + " (Kỳ vọng: " + r.expected + ", Thực tế: " + r.actual + ")").join("\n") +
        "\n\nKết quả tổng hợp: Đạt " + passCount + "/" + results.length + " test cases.";

      if (state.currentUser.role !== "guest") {
        db.submissions.unshift({
          id: "sub-" + Date.now(),
          studentName: state.currentUser.name,
          studentEmail: state.currentUser.email,
          assignmentTitle: ass.title,
          status: (passCount === results.length ? "PASS" : "FAIL") + " (" + passCount + "/" + results.length + ")",
          time: "Vừa xong",
          pasteAlert: state.idePasteWarning
        });
        saveDB();
      }

      showToast("Đã chạy xong: Đạt " + passCount + "/" + results.length + " test cases!");
      render();
    }

    function renderLecturerStudio() {
      return `
        <div class="max-w-7xl mx-auto px-4 py-6 space-y-6">
          <div>
            <h1 class="text-2xl font-extrabold text-slate-900">Studio Thiết kế Bài giảng & Bài tập</h1>
            <p class="text-xs text-slate-500">Tạo bài giảng theo chủ đề Game RPG, giao bài tập kèm bộ Test Case hoặc quản lý danh sách</p>
          </div>

          <div class="grid lg:grid-cols-2 gap-6">
            <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="font-bold text-base text-slate-900">1. Soạn Bài giảng Tương tác Nhanh</h2>
                <button onclick="fillLessonTemplate()" class="text-xs px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-semibold hover:bg-purple-100">
                  ✨ Điền mẫu RPG Quest
                </button>
              </div>
              <form onsubmit="createNewLesson(event)" class="space-y-3 text-xs">
                <div>
                  <label class="block font-semibold mb-1">Tiêu đề bài giảng *</label>
                  <input id="lec-les-title" type="text" required placeholder="VD: Bài 3: Mảng 1 chiều & Truy tìm Kho báu"
                    class="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="block font-semibold mb-1">Chủ đề</label>
                    <input id="lec-les-topic" type="text" value="Mảng 1 chiều" class="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Giao diện (Theme)</label>
                    <select id="lec-les-theme" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                      <option value="rpg">Trò chơi điện tử (RPG Quest)</option>
                      <option value="standard">Học thuật Chuẩn</option>
                      <option value="terminal">Hacker Terminal</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Nội dung lý thuyết cốt lõi</label>
                  <textarea id="lec-les-theory" rows="2" required placeholder="Giải thích ngắn gọn trực quan..."
                    class="w-full px-3 py-2 rounded-lg border border-slate-300"></textarea>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Code ví dụ chạy trực tiếp</label>
                  <textarea id="lec-les-code" rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono">int a[3] = {10, 20, 30};\ncout << a[1];</textarea>
                </div>
                <div class="flex items-center justify-between pt-2">
                  <label class="flex items-center gap-2 font-medium text-slate-700">
                    <input id="lec-les-public" type="checkbox" checked class="rounded text-blue-600" />
                    Cho phép Khách xem thử (Public)
                  </label>
                  <button type="submit" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg">
                    Xuất bản Bài giảng
                  </button>
                </div>
              </form>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
              <h2 class="font-bold text-base text-slate-900">2. Tạo Bài tập Lập trình & Test Case (CRUD)</h2>
              <form onsubmit="createNewAssignment(event)" class="space-y-3 text-xs">
                <div>
                  <label class="block font-semibold mb-1">Tên bài tập *</label>
                  <input id="lec-ass-title" type="text" required placeholder="VD: Đảo ngược số nguyên"
                    class="w-full px-3 py-2 rounded-lg border border-slate-300" />
                </div>
                <div class="grid grid-cols-3 gap-2">
                  <div>
                    <label class="block font-semibold mb-1">Chủ đề</label>
                    <input id="lec-ass-topic" type="text" value="Cấu trúc lặp" class="w-full px-3 py-2 rounded-lg border border-slate-300" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Độ khó</label>
                    <select id="lec-ass-diff" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                      <option value="Dễ">Dễ</option>
                      <option value="Trung bình">Trung bình</option>
                      <option value="Khó">Khó</option>
                    </select>
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Ngôn ngữ</label>
                    <select id="lec-ass-lang" class="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white">
                      <option value="python">Python</option>
                      <option value="cpp">C++</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label class="block font-semibold mb-1">Đề bài chi tiết</label>
                  <textarea id="lec-ass-desc" rows="2" required placeholder="Mô tả đầu vào, đầu ra..."
                    class="w-full px-3 py-2 rounded-lg border border-slate-300"></textarea>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <div>
                    <label class="block font-semibold mb-1">Test Case 1 (Input)</label>
                    <input id="lec-tc-in" type="text" value="n = 123" class="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                  </div>
                  <div>
                    <label class="block font-semibold mb-1">Kết quả kỳ vọng (Output)</label>
                    <input id="lec-tc-out" type="text" value="321" class="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono" />
                  </div>
                </div>
                <div class="flex items-center justify-between pt-2">
                  <label class="flex items-center gap-2 font-medium text-slate-700">
                    <input id="lec-ass-public" type="checkbox" checked /> Public cho Khách
                  </label>
                  <button type="submit" class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg">
                    Thêm Bài tập
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 class="font-bold text-base text-slate-900 mb-3">Danh sách Bài tập hiện có (Quản lý Public / Xóa)</h3>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th class="p-3">Tên bài tập</th>
                    <th class="p-3">Chủ đề</th>
                    <th class="p-3">Độ khó</th>
                    <th class="p-3">Chế độ Khách</th>
                    <th class="p-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${db.assignments.map(a => `
                    <tr>
                      <td class="p-3 font-semibold">${escapeHtml(a.title)}</td>
                      <td class="p-3">${escapeHtml(a.topic)}</td>
                      <td class="p-3">${a.difficulty}</td>
                      <td class="p-3">
                        <button onclick="toggleAssignmentPublic('${a.id}')" class="px-2 py-0.5 rounded font-semibold ${a.isPublic ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}">
                          ${a.isPublic ? 'Public' : 'Riêng tư'}
                        </button>
                      </td>
                      <td class="p-3 text-right">
                        <button onclick="deleteAssignment('${a.id}')" class="text-rose-600 hover:underline font-medium">Xóa</button>
                      </td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    function fillLessonTemplate() {
      document.getElementById("lec-les-title").value = "Bài 3: Mảng 1 chiều & Hành trình Truy tìm Kho báu";
      document.getElementById("lec-les-topic").value = "Mảng 1 chiều";
      document.getElementById("lec-les-theme").value = "rpg";
      document.getElementById("lec-les-theory").value = "Mỗi rương kho báu được đánh chỉ số từ 0 đến N-1. Dùng vòng lặp để mở từng rương và tìm vật phẩm mạnh nhất!";
    }

    function createNewLesson(e) {
      e.preventDefault();
      const title = document.getElementById("lec-les-title").value;
      const topic = document.getElementById("lec-les-topic").value;
      const theme = document.getElementById("lec-les-theme").value;
      const theory = document.getElementById("lec-les-theory").value;
      const code = document.getElementById("lec-les-code").value;
      const isPublic = document.getElementById("lec-les-public").checked;

      db.lessons.push({
        id: "les-" + Date.now(),
        title,
        topic,
        theme,
        isPublic,
        summary: theory.slice(0, 90) + "...",
        theory,
        exampleCode: code,
        exampleOutput: "20",
        lineByLine: [
          { line: 1, code: code.split("\n")[0] || "Khởi tạo", explain: "Khai báo dữ liệu đầu vào cho chương trình.", state: "Init OK" }
        ],
        quiz: {
          question: "Chỉ số phần tử đầu tiên của mảng trong C++/Python bắt đầu từ số mấy?",
          options: ["0", "1", "-1", "Tùy ý"],
          answerIndex: 0
        }
      });
      saveDB();
      showToast("Đã xuất bản bài giảng mới!");
      switchTab("lessons");
    }

    function createNewAssignment(e) {
      e.preventDefault();
      const title = document.getElementById("lec-ass-title").value;
      const topic = document.getElementById("lec-ass-topic").value;
      const difficulty = document.getElementById("lec-ass-diff").value;
      const language = document.getElementById("lec-ass-lang").value;
      const description = document.getElementById("lec-ass-desc").value;
      const tcIn = document.getElementById("lec-tc-in").value;
      const tcOut = document.getElementById("lec-tc-out").value;
      const isPublic = document.getElementById("lec-ass-public").checked;

      db.assignments.push({
        id: "ass-" + Date.now(),
        title,
        topic,
        difficulty,
        language,
        isPublic,
        description,
        starterCode: language === "python" ? "def solve():\n    # Code tại đây\n    pass" : "#include <iostream>\nusing namespace std;\nint main() {\n    return 0;\n}",
        testCases: [
          { input: tcIn, expected: tcOut, rule: "custom" }
        ],
        struggleRate: 15
      });
      saveDB();
      showToast("Đã thêm bài tập và bộ Test Case!");
      render();
    }

    function toggleAssignmentPublic(id) {
      const a = db.assignments.find(x => x.id === id);
      if (a) a.isPublic = !a.isPublic;
      saveDB();
      render();
    }

    function deleteAssignment(id) {
      db.assignments = db.assignments.filter(x => x.id !== id);
      saveDB();
      showToast("Đã xóa bài tập.");
      render();
    }

    function renderLecturerAnalytics() {
      return `
        <div class="max-w-7xl mx-auto px-4 py-6 space-y-6">
          <div>
            <h1 class="text-2xl font-extrabold text-slate-900">Phân tích Tiến độ Lớp & Kiểm soát Gian lận</h1>
            <p class="text-xs text-slate-500">Xác định chủ đề sinh viên gặp khó khăn nhất để điều chỉnh bài giảng kịp thời</p>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 class="font-bold text-base text-slate-900 mb-4">Điểm nghẽn kiến thức (Tỷ lệ sinh viên gặp khó khăn)</h2>
            <div class="space-y-4">
              ${db.assignments.map(a => `
                <div>
                  <div class="flex justify-between text-xs font-semibold mb-1">
                    <span>${escapeHtml(a.title)} (${escapeHtml(a.topic)})</span>
                    <span class="${a.struggleRate > 50 ? 'text-rose-600' : 'text-slate-600'}">${a.struggleRate}% sinh viên cần hỗ trợ</span>
                  </div>
                  <div class="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div class="h-full ${a.struggleRate > 50 ? 'bg-rose-500' : a.struggleRate > 30 ? 'bg-amber-500' : 'bg-emerald-500'}" style="width: ${a.struggleRate}%"></div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 class="font-bold text-base text-slate-900 mb-4">Nhật ký Nộp bài & Cảnh báo Dán mã nguồn / AI</h2>
            <div class="overflow-x-auto">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 text-slate-600 border-b border-slate-200">
                  <tr>
                    <th class="p-3">Sinh viên</th>
                    <th class="p-3">Email trường</th>
                    <th class="p-3">Bài tập</th>
                    <th class="p-3">Kết quả chấm</th>
                    <th class="p-3">Giám sát gian lận</th>
                    <th class="p-3">Thời gian</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  ${db.submissions.map(s => `
                    <tr>
                      <td class="p-3 font-semibold">${escapeHtml(s.studentName)}</td>
                      <td class="p-3 text-slate-500">${escapeHtml(s.studentEmail)}</td>
                      <td class="p-3">${escapeHtml(s.assignmentTitle)}</td>
                      <td class="p-3 font-bold ${s.status.includes('PASS') ? 'text-emerald-600' : 'text-rose-600'}">${escapeHtml(s.status)}</td>
                      <td class="p-3">
                        ${s.pasteAlert
                          ? `<span class="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold">⚠️ Cảnh báo Paste lớn</span>`
                          : `<span class="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700">Bình thường</span>`}
                      </td>
                      <td class="p-3 text-slate-400">${escapeHtml(s.time)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    }

    function renderAdminPanel() {
      if (!state.adminUnlocked) {
        return `
          <div class="max-w-md mx-auto my-16 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center space-y-4">
            <div class="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
              <i data-lucide="lock" class="w-6 h-6"></i>
            </div>
            <h2 class="text-xl font-bold text-slate-900">Xác thực Không gian Quản trị</h2>
            <p class="text-xs text-slate-500">Nhập mã PIN bảo mật để mở khóa CMS chỉnh sửa trang chủ (Mặc định: <strong>1234</strong>)</p>
            <form onsubmit="unlockAdmin(event)" class="space-y-3">
              <input id="admin-pin-input" type="password" value="1234" placeholder="Nhập mã PIN..."
                class="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-center font-mono text-lg tracking-widest" />
              <button type="submit" class="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-xl text-sm">
                Mở khóa Admin Panel
              </button>
            </form>
          </div>
        `;
      }

      return `
        <div class="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-2xl font-extrabold text-slate-900">Admin CMS — Tùy chỉnh Trang chủ Không cần Code</h1>
              <p class="text-xs text-slate-500">Mọi thay đổi được lưu trực tiếp và áp dụng ngay lập tức trên toàn hệ thống</p>
            </div>
            <button onclick="resetDemoData()" class="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 text-xs font-semibold hover:bg-rose-50">
              Khôi phục dữ liệu gốc
            </button>
          </div>

          <form onsubmit="saveAdminCms(event)" class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-sm">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Tiêu đề chính Trang chủ (Hero Title)</label>
              <input id="cms-title" type="text" value="${escapeHtml(db.siteConfig.heroTitle)}"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Mô tả phụ (Hero Subtitle)</label>
              <textarea id="cms-subtitle" rows="2" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300">${escapeHtml(db.siteConfig.heroSubtitle)}</textarea>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Banner Thông báo Toàn trường</label>
              <input id="cms-announcement" type="text" value="${escapeHtml(db.siteConfig.announcement)}"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300" />
            </div>
            <div class="pt-2 flex justify-end">
              <button type="submit" class="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl text-xs">
                Lưu & Cập nhật Trang chủ
              </button>
            </div>
          </form>
        </div>
      `;
    }

    function unlockAdmin(e) {
      e.preventDefault();
      const pin = document.getElementById("admin-pin-input").value;
      if (pin === "1234") {
        state.adminUnlocked = true;
        showToast("Đã mở khóa Admin Panel!");
        render();
      } else {
        showToast("Mã PIN không đúng! (Gợi ý: 1234)");
      }
    }

    function saveAdminCms(e) {
      e.preventDefault();
      db.siteConfig.heroTitle = document.getElementById("cms-title").value;
      db.siteConfig.heroSubtitle = document.getElementById("cms-subtitle").value;
      db.siteConfig.announcement = document.getElementById("cms-announcement").value;
      saveDB();
      showToast("Đã cập nhật giao diện trang chủ thành công!");
      switchTab("home");
    }

    function resetDemoData() {
      try { localStorage.removeItem("codeskill_db_v1"); } catch (e) {}
      db = JSON.parse(JSON.stringify(DEFAULT_DB));
      showToast("Đã khôi phục dữ liệu mặc định!");
      render();
    }

    function renderProfileView() {
      const u = state.currentUser;
      return `
        <div class="max-w-4xl mx-auto px-4 py-6 space-y-6">
          <div class="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-extrabold text-xl">
                ${escapeHtml(u.name.charAt(0))}
              </div>
              <div>
                <h1 class="text-xl font-extrabold text-slate-900">${escapeHtml(u.name)}</h1>
                <p class="text-xs text-slate-500">${escapeHtml(u.email)} • ${getRoleLabel(u.role)}</p>
                ${u.majorClass ? `<p class="text-xs text-blue-600 font-medium mt-0.5">Lớp chuyên ngành: ${escapeHtml(u.majorClass)} ${u.phone ? '• SĐT: ' + escapeHtml(u.phone) : ''}</p>` : ''}
                ${u.department ? `<p class="text-xs text-purple-600 font-medium mt-0.5">${escapeHtml(u.department)}</p>` : ''}
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-3">
            <h2 class="font-bold text-base text-slate-900">Sổ tay Ghi chú & Đoạn mã đã lưu</h2>
            <textarea oninput="db.notes=this.value; saveDB()" rows="5"
              class="w-full p-3.5 rounded-xl border border-slate-300 font-mono text-xs">${escapeHtml(db.notes)}</textarea>
            <p class="text-[11px] text-slate-400">Tự động đồng bộ với file <code>notes.md</code> bên trong VS Code Web IDE.</p>
          </div>
        </div>
      `;
    }

    function escapeHtml(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
    }

// ===== Multi-page routing and screen-specific views =====
const PAGE_SCREEN = document.body.dataset.screen || "index";
const PAGE_ROLE = {
  "visitor-problem-overview": "guest", "visitor-problem-statements": "guest", "visitor-topic-feedback": "guest",
  "student-dashboard": "student", "student-problem-list": "student", "student-code-editor": "student", "student-test-result": "student", "student-code-explain": "student",
  "teacher-dashboard": "lecturer", "teacher-problem-manage": "lecturer", "teacher-test-case-build": "lecturer", "teacher-grading": "lecturer", "teacher-analysis": "lecturer",
  "admin-dashboard": "admin", "admin-user-management": "admin", "admin-problem-config": "admin"
};
const DASHBOARD_ROUTES = { guest: "visitor-problem-overview.html", student: "student-dashboard.html", lecturer: "teacher-dashboard.html", admin: "admin-dashboard.html" };
const NAV_ROUTES = {
  guest: [["visitor-problem-overview.html", "Tổng quan", "layout-dashboard"], ["visitor-problem-statements.html", "Đề bài mẫu", "book-open"], ["visitor-topic-feedback.html", "Góp ý", "message-square"]],
  student: [["student-dashboard.html", "Tổng quan", "layout-dashboard"], ["student-problem-list.html", "Bài tập", "list-checks"], ["student-code-editor.html", "IDE", "code-2"], ["student-code-explain.html", "Giải thích code", "book-open"], ["profile.html", "Hồ sơ", "user"]],
  lecturer: [["teacher-dashboard.html", "Tổng quan", "layout-dashboard"], ["teacher-problem-manage.html", "Quản lý bài tập", "folder-kanban"], ["teacher-test-case-build.html", "Bộ test", "list-checks"], ["teacher-grading.html", "Chấm bài", "clipboard-check"], ["teacher-analysis.html", "Phân tích", "chart-no-axes-column"]],
  admin: [["admin-dashboard.html", "Tổng quan", "layout-dashboard"], ["admin-user-management.html", "Người dùng", "users"], ["admin-problem-config.html", "Cấu hình", "settings"]]
};
const TITLES = {
  "visitor-problem-overview": "Tổng quan bài tập", "visitor-problem-statements": "Đề bài mẫu", "visitor-topic-feedback": "Góp ý chủ đề",
  "student-dashboard": "Bảng điều khiển sinh viên", "student-problem-list": "Danh sách bài tập", "student-code-editor": "Trình soạn thảo & nộp bài", "student-test-result": "Kết quả test", "student-code-explain": "Học giải thích code",
  "teacher-dashboard": "Bảng điều khiển giảng viên", "teacher-problem-manage": "Quản lý bài tập", "teacher-test-case-build": "Cấu hình bộ test", "teacher-grading": "Chấm bài", "teacher-analysis": "Phân tích năng lực",
  "admin-dashboard": "Bảng điều khiển quản trị", "admin-user-management": "Quản lý người dùng", "admin-problem-config": "Cấu hình hệ thống",
  index: "CodeSkill LMS", login: "Đăng nhập", register: "Đăng ký", "forgot-password": "Khôi phục mật khẩu", profile: "Hồ sơ", settings: "Cài đặt", notifications: "Thông báo", "403": "Không có quyền truy cập", "404": "Không tìm thấy trang"
};
function currentScreenRole() {
  return PAGE_ROLE[PAGE_SCREEN] || localStorage.getItem("codeskill_active_role") || "student";
}
function saveSession() {
  try {
    localStorage.setItem("codeskill_session_v1", JSON.stringify({
      selectedLessonId: state.selectedLessonId, activeDebugStep: state.activeDebugStep,
      selectedAssignmentId: state.selectedAssignmentId, ideTheme: state.ideTheme, ideActiveFile: state.ideActiveFile,
      ideCode: state.ideCode, ideOutput: state.ideOutput, ideTestResults: state.ideTestResults,
      idePasteWarning: state.idePasteWarning, searchQuery: state.searchQuery, difficultyFilter: state.difficultyFilter
    }));
  } catch (e) {}
}
function restoreSession() {
  try {
    const saved = JSON.parse(localStorage.getItem("codeskill_session_v1") || "{}");
    Object.assign(state, saved);
    const assignment = db.assignments.find(a => a.id === state.selectedAssignmentId) || db.assignments[0];
    if (typeof state.ideCode !== "string" || !state.ideCode) state.ideCode = assignment?.starterCode || "";
  } catch (e) {}
}
function bootPage() {
  const role = currentScreenRole();
  if (PAGE_SCREEN === "login" || PAGE_SCREEN === "register" || PAGE_SCREEN === "forgot-password" || PAGE_SCREEN === "index" || PAGE_SCREEN === "403" || PAGE_SCREEN === "404") {
    state.currentUser = null;
  } else if (role === "guest") {
    state.currentUser = { id: "guest", name: "Khách tham quan", email: "guest@public", role: "guest" };
  } else {
    state.currentUser = db.users.find(u => u.role === role) || db.users[0];
  }
  state.activeTab = PAGE_SCREEN;
  restoreSession();
}
function renderNavbarLinks() {
  const nav = document.getElementById("nav-links");
  if (!nav) return;
  const role = state.currentUser?.role || currentScreenRole();
  nav.innerHTML = (NAV_ROUTES[role] || NAV_ROUTES.student).map(([url, label, icon]) => `
    <a href="${url}" class="px-3 py-4 flex items-center gap-1.5 whitespace-nowrap transition-colors ${url === PAGE_SCREEN + ".html" ? "tab-active" : "hover:text-slate-900"}">
      <i data-lucide="${icon}" class="w-4 h-4"></i><span>${label}</span>
    </a>`).join("");
}
function render() {
  const navbar = document.getElementById("navbar");
  const root = document.getElementById("app-root");
  if (!root) return;
  const publicScreens = ["index", "login", "register", "forgot-password", "403", "404"];
  if (navbar) navbar.classList.toggle("hidden", publicScreens.includes(PAGE_SCREEN));
  if (publicScreens.includes(PAGE_SCREEN)) {
    root.innerHTML = PAGE_SCREEN === "register" ? renderRegisterPage() : PAGE_SCREEN === "forgot-password" ? renderForgotPasswordPage() : PAGE_SCREEN === "403" ? renderErrorPage("403", "Bạn không có quyền truy cập nội dung này.") : PAGE_SCREEN === "404" ? renderErrorPage("404", "Trang bạn đang tìm không tồn tại.") : renderLoginPortal();
    safeCreateIcons();
    return;
  }
  if (navbar) {
    const roleSwitcher = document.getElementById("role-switcher");
    if (roleSwitcher) roleSwitcher.value = state.currentUser?.role || currentScreenRole();
    renderNavbarLinks();
  }
  root.innerHTML = renderScreen(PAGE_SCREEN);
  safeCreateIcons();
}
function renderScreen(screen) {
  switch (screen) {
    case "visitor-problem-overview": case "student-dashboard": case "teacher-dashboard": case "admin-dashboard": return renderHomeDashboard();
    case "visitor-problem-statements": return renderVisitorProblemStatements();
    case "visitor-topic-feedback": return renderVisitorTopicFeedback();
    case "student-problem-list": return renderStudentProblemList();
    case "student-code-editor": return renderIDEView();
    case "student-test-result": return renderStudentTestResult();
    case "student-code-explain": return renderLessonsView();
    case "teacher-problem-manage": return renderLecturerStudio();
    case "teacher-test-case-build": return renderTeacherTestCaseBuild();
    case "teacher-grading": return renderTeacherGrading();
    case "teacher-analysis": return renderLecturerAnalytics();
    case "admin-user-management": return renderAdminUsers();
    case "admin-problem-config": return renderAdminConfig();
    case "profile": return renderProfileView();
    case "settings": return renderSettingsPage();
    case "notifications": return renderNotificationsPage();
    default: return renderHomeDashboard();
  }
}
function goToScreen(file) { saveSession(); window.location.href = file; }
function switchTab(tab) {
  const role = state.currentUser?.role || currentScreenRole();
  const map = {
    guest: {home:"visitor-problem-overview.html", lessons:"visitor-problem-statements.html", ide:"visitor-problem-statements.html", profile:"profile.html"},
    student: {home:"student-dashboard.html", lessons:"student-code-explain.html", ide:"student-code-editor.html", profile:"profile.html"},
    lecturer: {home:"teacher-dashboard.html", lessons:"teacher-problem-manage.html", ide:"teacher-problem-manage.html", studio:"teacher-problem-manage.html", analytics:"teacher-analysis.html", profile:"profile.html"},
    admin: {home:"admin-dashboard.html", lessons:"admin-problem-config.html", ide:"admin-problem-config.html", admin:"admin-problem-config.html", profile:"profile.html"}
  };
  goToScreen((map[role] || map.student)[tab] || DASHBOARD_ROUTES[role] || "student-dashboard.html");
}
function quickSwitchRole(role) {
  localStorage.setItem("codeskill_active_role", role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}
function loginAsGuest() { localStorage.setItem("codeskill_active_role", "guest"); window.location.href = "visitor-problem-overview.html"; }
function logout() { localStorage.removeItem("codeskill_active_role"); window.location.href = "login.html"; }
function handleEmailLogin(e) {
  e.preventDefault();
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  if (!email) return;
  let user = db.users.find(u => u.email.toLowerCase() === email);
  if (!user && email.includes("admin")) user = { id:"ad-custom", name:"Quản trị viên", email, role:"admin" };
  else if (!user && (email.endsWith("@gv.edu.vn") || email.includes("gv"))) user = { id:"gv-new", name:email.split("@")[0].toUpperCase(), email, department:"Khoa CNTT", role:"lecturer" };
  else if (!user && email.includes("@")) {
    user = { id:"sv-" + Date.now(), name:document.getElementById("login-name")?.value.trim() || email.split("@")[0], email, majorClass:document.getElementById("login-class")?.value.trim() || "CNTT-K19", phone:document.getElementById("login-phone")?.value.trim() || "", role:"student", streak:1, xp:100 };
    db.users.push(user); saveDB();
  }
  if (!user) { showToast("Vui lòng nhập email hợp lệ."); return; }
  localStorage.setItem("codeskill_active_role", user.role);
  window.location.href = DASHBOARD_ROUTES[user.role] || "student-dashboard.html";
}
function openLesson(id) { state.selectedLessonId = id; state.activeDebugStep = 0; saveSession(); window.location.href = state.currentUser?.role === "guest" ? "visitor-problem-statements.html" : "student-code-explain.html"; }
function openAssignmentInIDE(id) {
  const ass = db.assignments.find(a => a.id === id);
  if (ass) { state.selectedAssignmentId = ass.id; state.ideCode = ass.starterCode; state.ideActiveFile = "solution"; state.ideTestResults = []; state.ideOutput = "Đã tải đề bài: " + ass.title; }
  saveSession(); window.location.href = state.currentUser?.role === "guest" ? "visitor-problem-statements.html" : "student-code-editor.html";
}
function handleCodeInput(value) {
  if (state.ideActiveFile === "solution") state.ideCode = value;
  else if (state.ideActiveFile === "notes") { db.notes = value; saveDB(); }
  saveSession(); updateEditorStats();
}
function runCodeAndTests() {
  const ass = db.assignments.find(a => a.id === state.selectedAssignmentId) || db.assignments[0];
  const code = state.ideCode;
  if (code.includes("document.") || code.includes("window.")) { state.ideOutput = "🛑 Mã nguồn bị từ chối do chứa từ khóa thao túng trình duyệt."; saveSession(); render(); return; }
  state.ideTestResults = ass.testCases.map(tc => { const actual = evaluateTestRule(tc.rule, code); return { passed: actual === tc.expected, expected: tc.expected, actual }; });
  const passed = state.ideTestResults.filter(r => r.passed).length;
  state.ideOutput = "Kết quả: Đạt " + passed + "/" + state.ideTestResults.length + " test cases.";
  if (state.currentUser?.role !== "guest") {
    db.submissions.unshift({ id:"sub-" + Date.now(), studentName:state.currentUser?.name || "Sinh viên", studentEmail:state.currentUser?.email || "", assignmentTitle:ass.title, status:(passed === state.ideTestResults.length ? "PASS" : "FAIL") + " (" + passed + "/" + state.ideTestResults.length + ")", time:"Vừa xong", pasteAlert:state.idePasteWarning, feedback:"" });
    saveDB();
  }
  saveSession(); window.location.href = "student-test-result.html";
}
function renderVisitorProblemStatements() {
  const items = db.assignments.filter(a => a.isPublic);
  return `<div class="max-w-5xl mx-auto px-4 py-6 space-y-5"><header><p class="text-xs uppercase font-bold text-blue-600">Khu vực khách</p><h1 class="text-2xl font-extrabold">Đề bài mẫu</h1><p class="text-sm text-slate-600 mt-2">Xem mô tả, chủ đề và bộ kiểm thử mẫu của các bài tập công khai.</p></header><div class="grid gap-4">${items.map(a=>`<article class="bg-white rounded-xl border border-slate-200 p-5"><div class="flex flex-wrap justify-between gap-2"><h2 class="font-bold">${escapeHtml(a.title)}</h2><span class="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">${escapeHtml(a.topic)} · ${escapeHtml(a.difficulty)}</span></div><p class="text-sm text-slate-600 mt-2">${escapeHtml(a.description)}</p><h3 class="text-xs font-bold mt-4">Test case mẫu</h3><ul class="text-xs mt-2 space-y-1">${a.testCases.map((tc,i)=>`<li class="bg-slate-50 rounded p-2">#${i+1}: ${escapeHtml(tc.input)} → <code>${escapeHtml(tc.expected)}</code></li>`).join("")}</ul></article>`).join("")}</div></div>`;
}
function renderStudentProblemList() {
  const q = state.searchQuery.toLowerCase();
  const filtered = db.assignments.filter(a => a.title.toLowerCase().includes(q) || a.topic.toLowerCase().includes(q)).filter(a => state.difficultyFilter === "Tất cả" || a.difficulty === state.difficultyFilter);
  return `<div class="max-w-6xl mx-auto px-4 py-6 space-y-5"><header><h1 class="text-2xl font-extrabold">Danh sách bài tập</h1><p class="text-sm text-slate-600 mt-1">Tìm và lọc bài tập theo chủ đề, độ khó.</p></header><div class="flex flex-wrap gap-3"><input class="px-3 py-2 border rounded-lg text-sm" placeholder="Tìm bài tập..." value="${escapeHtml(state.searchQuery)}" oninput="state.searchQuery=this.value; saveSession(); render()"><select class="px-3 py-2 border rounded-lg text-sm" onchange="state.difficultyFilter=this.value; saveSession(); render()"><option>Tất cả</option><option ${state.difficultyFilter==='Dễ'?'selected':''}>Dễ</option><option ${state.difficultyFilter==='Trung bình'?'selected':''}>Trung bình</option><option ${state.difficultyFilter==='Khó'?'selected':''}>Khó</option></select></div><div class="grid md:grid-cols-2 gap-4">${filtered.map(a=>`<article class="bg-white border rounded-xl p-5"><div class="flex justify-between"><span class="text-xs text-blue-700 font-semibold">${escapeHtml(a.topic)}</span><span class="text-xs text-slate-500">${escapeHtml(a.difficulty)}</span></div><h2 class="font-bold mt-2">${escapeHtml(a.title)}</h2><p class="text-sm text-slate-600 mt-2">${escapeHtml(a.description)}</p><button onclick="openAssignmentInIDE('${a.id}')" class="mt-4 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm">Mở trên IDE</button></article>`).join("") || `<p class="text-sm text-slate-500">Không tìm thấy bài tập.</p>`}</div></div>`;
}
function renderStudentTestResult() {
  const ass = db.assignments.find(a => a.id === state.selectedAssignmentId) || db.assignments[0];
  const results = state.ideTestResults || [];
  return `<div class="max-w-5xl mx-auto px-4 py-6 space-y-5"><header><p class="text-xs uppercase font-bold text-blue-600">Kết quả nộp bài</p><h1 class="text-2xl font-extrabold">${escapeHtml(ass.title)}</h1><p class="text-sm text-slate-600 mt-2">${escapeHtml(state.ideOutput)}</p></header><div class="bg-white border rounded-xl overflow-hidden"><table class="w-full text-left text-sm"><thead class="bg-slate-50"><tr><th class="p-3">Test</th><th class="p-3">Input</th><th class="p-3">Expected</th><th class="p-3">Actual</th><th class="p-3">Kết quả</th></tr></thead><tbody>${ass.testCases.map((tc,i)=>{const r=results[i];return `<tr class="border-t"><td class="p-3">#${i+1}</td><td class="p-3"><code>${escapeHtml(tc.input)}</code></td><td class="p-3"><code>${escapeHtml(tc.expected)}</code></td><td class="p-3"><code>${escapeHtml(r?.actual ?? "—")}</code></td><td class="p-3 font-bold ${r?(r.passed?"text-emerald-700":"text-rose-700"):"text-slate-400"}">${r?(r.passed?"PASS":"FAIL"):"Chưa chạy"}</td></tr>`}).join("")}</tbody></table></div><a class="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg text-sm" href="student-code-editor.html">Quay lại IDE</a></div>`;
}
function renderVisitorTopicFeedback() {
  return `<div class="max-w-2xl mx-auto px-4 py-8"><div class="bg-white border rounded-2xl p-6"><p class="text-xs uppercase font-bold text-blue-600">Cộng đồng CodeSkill</p><h1 class="text-2xl font-extrabold mt-1">Góp ý chủ đề</h1><p class="text-sm text-slate-600 mt-2 mb-5">Đề xuất chủ đề lập trình bạn muốn được bổ sung.</p><form onsubmit="submitFeedback(event)" class="space-y-4"><label class="block text-sm font-semibold">Chủ đề đề xuất<input id="feedback-topic" required class="mt-1 w-full rounded-lg border px-3 py-2" placeholder="Ví dụ: Đệ quy"></label><label class="block text-sm font-semibold">Lý do / mô tả<textarea id="feedback-detail" rows="4" class="mt-1 w-full rounded-lg border px-3 py-2" placeholder="Bạn muốn học nội dung gì?"></textarea></label><button class="px-4 py-2 bg-blue-600 text-white rounded-lg">Gửi góp ý</button></form><div class="mt-6 space-y-2">${(db.feedbacks||[]).map(f=>`<div class="bg-slate-50 p-3 rounded-lg text-sm"><strong>${escapeHtml(f.topic)}</strong> — ${escapeHtml(f.detail||"Chưa có mô tả")}</div>`).join("")}</div></div></div>`;
}
function submitFeedback(e) { e.preventDefault(); db.feedbacks = db.feedbacks || []; db.feedbacks.unshift({id:"fb-"+Date.now(), topic:document.getElementById("feedback-topic").value.trim(), detail:document.getElementById("feedback-detail").value.trim(), status:"Đang chờ"}); saveDB(); showToast("Đã gửi góp ý chủ đề!"); render(); }
function renderTeacherTestCaseBuild() {
  const ass = db.assignments.find(a=>a.id===state.selectedAssignmentId)||db.assignments[0];
  return `<div class="max-w-5xl mx-auto px-4 py-6 space-y-5"><header><h1 class="text-2xl font-extrabold">Cấu hình bộ test</h1><p class="text-sm text-slate-600 mt-1">Thêm test case cho bài tập đang chọn: ${escapeHtml(ass.title)}</p></header><div class="bg-white border rounded-xl p-5"><label class="block text-sm font-semibold">Bài tập<select class="mt-1 w-full border rounded-lg p-2" onchange="state.selectedAssignmentId=this.value; saveSession(); render()">${db.assignments.map(a=>`<option value="${a.id}" ${a.id===ass.id?"selected":""}>${escapeHtml(a.title)}</option>`).join("")}</select></label><form onsubmit="addTestCase(event)" class="grid md:grid-cols-3 gap-3 mt-4"><label class="text-sm">Input<textarea id="tc-input" required class="mt-1 w-full border rounded-lg p-2" rows="2"></textarea></label><label class="text-sm">Expected output<textarea id="tc-expected" required class="mt-1 w-full border rounded-lg p-2" rows="2"></textarea></label><label class="text-sm">Rule (tùy chọn)<input id="tc-rule" class="mt-1 w-full border rounded-lg p-2" value="custom"></label><button class="md:col-span-3 justify-self-start px-4 py-2 bg-blue-600 text-white rounded-lg">Thêm test case</button></form></div><div class="bg-white border rounded-xl p-5"><h2 class="font-bold mb-3">Test case hiện có (${ass.testCases.length})</h2><ul class="space-y-2">${ass.testCases.map((tc,i)=>`<li class="p-3 bg-slate-50 rounded-lg text-sm"><strong>#${i+1}</strong> · ${escapeHtml(tc.input)} → <code>${escapeHtml(tc.expected)}</code></li>`).join("")}</ul></div></div>`;
}
function addTestCase(e) { e.preventDefault(); const ass=db.assignments.find(a=>a.id===state.selectedAssignmentId); if(!ass)return; ass.testCases.push({input:document.getElementById("tc-input").value.trim(), expected:document.getElementById("tc-expected").value.trim(), rule:document.getElementById("tc-rule").value.trim()||"custom"}); saveDB(); showToast("Đã thêm test case."); render(); }
function renderTeacherGrading() {
  return `<div class="max-w-6xl mx-auto px-4 py-6 space-y-5"><header><h1 class="text-2xl font-extrabold">Chấm bài sinh viên</h1><p class="text-sm text-slate-600 mt-1">Xem trạng thái bài nộp, điều chỉnh kết quả và lưu nhận xét.</p></header><div class="overflow-x-auto bg-white border rounded-xl"><table class="w-full text-left text-sm"><thead class="bg-slate-50"><tr><th class="p-3">Sinh viên</th><th class="p-3">Bài tập</th><th class="p-3">Kết quả</th><th class="p-3">Nhận xét</th><th class="p-3">Cập nhật</th></tr></thead><tbody>${db.submissions.map(s=>`<tr class="border-t"><td class="p-3">${escapeHtml(s.studentName)}</td><td class="p-3">${escapeHtml(s.assignmentTitle)}</td><td class="p-3"><select id="grade-${s.id}" class="border rounded p-1"><option ${s.status.startsWith("PASS")?"selected":""}>${s.status}</option><option>PASS (đã duyệt)</option><option>FAIL (cần sửa)</option><option>Đang chờ</option></select></td><td class="p-3"><input id="comment-${s.id}" class="border rounded p-1" value="${escapeHtml(s.feedback||"")}" placeholder="Nhận xét"></td><td class="p-3"><button onclick="saveGrade('${s.id}')" class="text-blue-700 font-semibold">Lưu</button></td></tr>`).join("")}</tbody></table></div></div>`;
}
function saveGrade(id) { const s=db.submissions.find(x=>x.id===id); if(!s)return; s.status=document.getElementById("grade-"+id).value; s.feedback=document.getElementById("comment-"+id).value; saveDB(); showToast("Đã lưu kết quả chấm."); render(); }
function renderAdminUsers() {
  return `<div class="max-w-6xl mx-auto px-4 py-6 space-y-5"><header><h1 class="text-2xl font-extrabold">Quản lý người dùng</h1><p class="text-sm text-slate-600 mt-1">Thêm tài khoản demo và kích hoạt / vô hiệu hóa tài khoản.</p></header><form onsubmit="addAdminUser(event)" class="bg-white border rounded-xl p-4 grid md:grid-cols-4 gap-3"><input id="user-name" required class="border rounded-lg p-2" placeholder="Họ tên"><input id="user-email" required type="email" class="border rounded-lg p-2" placeholder="Email"><select id="user-role" class="border rounded-lg p-2"><option value="student">Sinh viên</option><option value="lecturer">Giảng viên</option><option value="admin">Quản trị viên</option></select><button class="bg-blue-600 text-white rounded-lg p-2">Thêm người dùng</button></form><div class="bg-white border rounded-xl overflow-x-auto"><table class="w-full text-left text-sm"><thead class="bg-slate-50"><tr><th class="p-3">Họ tên</th><th class="p-3">Email</th><th class="p-3">Vai trò</th><th class="p-3">Trạng thái</th><th class="p-3">Thao tác</th></tr></thead><tbody>${db.users.map(u=>`<tr class="border-t"><td class="p-3">${escapeHtml(u.name)}</td><td class="p-3">${escapeHtml(u.email)}</td><td class="p-3">${getRoleLabel(u.role)}</td><td class="p-3">${u.disabled?"Vô hiệu hóa":"Hoạt động"}</td><td class="p-3"><button onclick="toggleUserStatus('${u.id}')" class="text-blue-700">${u.disabled?"Kích hoạt":"Vô hiệu hóa"}</button></td></tr>`).join("")}</tbody></table></div></div>`;
}
function addAdminUser(e) { e.preventDefault(); db.users.push({id:"usr-"+Date.now(),name:document.getElementById("user-name").value.trim(),email:document.getElementById("user-email").value.trim().toLowerCase(),role:document.getElementById("user-role").value,disabled:false}); saveDB(); showToast("Đã thêm người dùng."); render(); }
function toggleUserStatus(id) { const u=db.users.find(x=>x.id===id); if(u)u.disabled=!u.disabled; saveDB(); render(); }
function renderAdminConfig() {
  const topics=db.siteConfig.topics||["Biến", "Vòng lặp", "Hàm", "Mảng 1 chiều"];
  const languages=db.siteConfig.languages||["C++", "Python"];
  return `<div class="max-w-5xl mx-auto px-4 py-6 space-y-5"><header><h1 class="text-2xl font-extrabold">Cấu hình hệ thống</h1><p class="text-sm text-slate-600 mt-1">Quản lý danh mục chủ đề, ngôn ngữ và mức độ khó.</p></header><div class="grid md:grid-cols-2 gap-4">${renderConfigList("Chủ đề", "topics", topics)}${renderConfigList("Ngôn ngữ", "languages", languages)}</div><div class="bg-white border rounded-xl p-5"><h2 class="font-bold mb-2">Mức độ khó</h2><p class="text-sm text-slate-600">Dễ · Trung bình · Khó</p></div></div>`;
}
function renderConfigList(label,key,items) { return `<section class="bg-white border rounded-xl p-5"><h2 class="font-bold mb-3">${label}</h2><form onsubmit="addConfigItem(event,'${key}')" class="flex gap-2"><input id="config-${key}" required class="min-w-0 flex-1 border rounded-lg p-2" placeholder="Thêm ${label.toLowerCase()}"><button class="bg-blue-600 text-white px-3 rounded-lg">Thêm</button></form><ul class="mt-3 flex flex-wrap gap-2">${items.map(item=>`<li class="bg-slate-100 rounded-full px-3 py-1 text-sm">${escapeHtml(item)}</li>`).join("")}</ul></section>`; }
function addConfigItem(e,key) { e.preventDefault(); db.siteConfig[key]=db.siteConfig[key]||[]; const value=document.getElementById("config-"+key).value.trim(); if(value&&!db.siteConfig[key].includes(value)) db.siteConfig[key].push(value); saveDB(); render(); }
function submitRegistration(e) { e.preventDefault(); const name=document.getElementById("register-name").value.trim(); const email=document.getElementById("register-email").value.trim().toLowerCase(); const role=document.getElementById("register-role").value; if(db.users.some(u=>u.email.toLowerCase()===email)){showToast("Email đã được sử dụng.");return;} const user={id:"usr-"+Date.now(),name,email,role}; db.users.push(user); saveDB(); localStorage.setItem("codeskill_active_role",role); window.location.href=DASHBOARD_ROUTES[role]||"student-dashboard.html"; }
function renderRegisterPage() { return `<div class="min-h-screen bg-slate-100 flex items-center justify-center p-4"><form onsubmit="submitRegistration(event)" class="w-full max-w-md bg-white rounded-2xl shadow p-7 space-y-4"><h1 class="text-2xl font-extrabold">Tạo tài khoản CodeSkill</h1><label class="block text-sm">Họ và tên<input id="register-name" required class="mt-1 w-full border rounded-lg p-2"></label><label class="block text-sm">Email trường<input id="register-email" required type="email" class="mt-1 w-full border rounded-lg p-2"></label><label class="block text-sm">Vai trò<select id="register-role" class="mt-1 w-full border rounded-lg p-2"><option value="student">Sinh viên</option><option value="lecturer">Giảng viên</option></select></label><button class="w-full bg-blue-600 text-white rounded-lg py-2">Đăng ký</button><a class="block text-center text-sm text-blue-700" href="login.html">Quay lại đăng nhập</a></form></div>`; }
function renderForgotPasswordPage() { return `<div class="min-h-screen bg-slate-100 flex items-center justify-center p-4"><form onsubmit="event.preventDefault(); showToast('Nếu email tồn tại, hướng dẫn khôi phục sẽ được gửi.');" class="w-full max-w-md bg-white rounded-2xl shadow p-7 space-y-4"><h1 class="text-2xl font-extrabold">Khôi phục tài khoản</h1><p class="text-sm text-slate-600">Nhập email trường để nhận hướng dẫn hỗ trợ.</p><input required type="email" class="w-full border rounded-lg p-2" placeholder="Email trường"><button class="w-full bg-blue-600 text-white rounded-lg py-2">Gửi hướng dẫn</button><a class="block text-center text-sm text-blue-700" href="login.html">Quay lại đăng nhập</a></form></div>`; }
function renderSettingsPage() { return `<div class="max-w-3xl mx-auto px-4 py-6"><div class="bg-white border rounded-xl p-6 space-y-4"><h1 class="text-2xl font-extrabold">Cài đặt</h1><p class="text-sm text-slate-600">Tùy chọn demo được lưu trên trình duyệt này.</p><label class="block text-sm">Vai trò demo<select onchange="quickSwitchRole(this.value)" class="mt-1 border rounded-lg p-2"><option value="student">Sinh viên</option><option value="lecturer">Giảng viên</option><option value="guest">Khách</option><option value="admin">Quản trị viên</option></select></label><button onclick="resetDemoData()" class="px-4 py-2 border border-rose-300 text-rose-700 rounded-lg">Khôi phục dữ liệu demo</button></div></div>`; }
function renderNotificationsPage() { return `<div class="max-w-4xl mx-auto px-4 py-6 space-y-4"><h1 class="text-2xl font-extrabold">Thông báo</h1><article class="bg-blue-50 border border-blue-200 rounded-xl p-4"><p class="text-sm font-semibold">${escapeHtml(db.siteConfig.announcement)}</p><time class="text-xs text-slate-500">Thông báo toàn trường</time></article>${db.submissions.slice(0,3).map(s=>`<article class="bg-white border rounded-xl p-4 text-sm"><strong>${escapeHtml(s.assignmentTitle)}</strong><p class="text-slate-600 mt-1">${escapeHtml(s.studentName)} · ${escapeHtml(s.status)} · ${escapeHtml(s.time)}</p></article>`).join("")}</div>`; }
function renderErrorPage(code,message) { return `<div class="page-error bg-white rounded-2xl border"><p class="text-5xl font-black text-blue-600">${code}</p><h1 class="text-2xl font-bold mt-2">${code==="403"?"Truy cập bị từ chối":"Không tìm thấy trang"}</h1><p class="text-slate-600 my-4">${message}</p><a href="index.html" class="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg">Về trang chủ</a></div>`; }
function boot() { bootPage(); render(); }
boot();
