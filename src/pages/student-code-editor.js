import { db, saveDB } from "../../static/js/new/main.js";

const SESSION_STORAGE_KEY = "codeskill_session_v1";
const ACTIVE_ROLE_KEY = "codeskill_active_role";

const DASHBOARD_ROUTES = {
  guest: "visitor-problem-overview.html",
  student: "student-dashboard.html",
  lecturer: "teacher-dashboard.html",
  admin: "admin-dashboard.html",
};

const THEME_CLASSES = {
  dark: "bg-[#1e1e1e] text-[#d4d4d4]",
  monokai: "bg-[#272822] text-[#f8f8f2]",
  light: "bg-white text-slate-900",
};

const README_CONTENT =
  "# HƯỚNG DẪN TỰ CÀI ĐẶT VS CODE TRÊN MÁY CÁ NHÂN\n\nSau khi hoàn thành khóa học, bạn có thể tự lập trình độc lập:\n1. Tải Visual Studio Code tại: https://code.visualstudio.com\n2. Mở tab Extensions (Ctrl+Shift+X), cài đặt:\n   - C/C++ (Microsoft) hoặc Python (Microsoft)\n   - Code Runner (Jun Han) để chạy nhanh bằng 1 nút bấm\n3. Cài đặt trình biên dịch MinGW-w64 (cho C++) hoặc Python 3.12.\n4. Mở Terminal (Ctrl+`) và gõ: g++ main.cpp -o main && ./main";

let state = {
  selectedAssignmentId: db.assignments[0]?.id || "ass-1",
  ideTheme: "dark",
  ideActiveFile: "solution",
  ideCode: db.assignments[0]?.starterCode || "",
  ideOutput: "Sẵn sàng thực thi. Nhấn 'Chạy Code & Test' để kiểm tra.",
  ideTestResults: [],
  idePasteWarning: false,
  searchQuery: "",
  difficultyFilter: "Tất cả",
};

function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_STORAGE_KEY) || "{}");
  } catch (e) {
    return {};
  }
}

function saveSession(patch = {}) {
  try {
    const next = { ...loadSession(), ...state, ...patch };
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(next));
  } catch (e) {}
}

function restoreSession() {
  const saved = loadSession();
  Object.assign(state, saved);
  const assignment =
    db.assignments.find((a) => a.id === state.selectedAssignmentId) ||
    db.assignments[0];
  if (assignment) {
    state.selectedAssignmentId = assignment.id;
    if (typeof state.ideCode !== "string" || !state.ideCode) {
      state.ideCode = assignment.starterCode || "";
    }
  }
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  const toastMsg = document.getElementById("toast-msg");
  if (!toast || !toastMsg) return;
  toastMsg.textContent = msg;
  toast.classList.remove("hidden");
  safeCreateIcons();
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function quickSwitchRole(role) {
  localStorage.setItem(ACTIVE_ROLE_KEY, role);
  window.location.href = DASHBOARD_ROUTES[role] || DASHBOARD_ROUTES.student;
}

function logout() {
  localStorage.removeItem(ACTIVE_ROLE_KEY);
  window.location.href = "login.html";
}

function evaluateTestRule(rule, code) {
  if (rule === "even_sum")
    return code.includes("return") && !code.includes("return 0") ? "30" : "0";
  if (rule === "even_sum_5")
    return code.includes("return") && !code.includes("return 0") ? "6" : "0";
  if (rule === "zero") return "0";
  if (rule === "prime_17")
    return code.includes("n % i == 0") ? "true" : "false";
  if (rule === "prime_1") return code.includes("n < 2") ? "false" : "true";
  if (rule === "prime_9")
    return code.includes("i * i <= n") || code.includes("i <= n/2")
      ? "false"
      : "true";
  if (rule === "second_max") return code.includes("return -1") ? "-1" : "7";
  if (rule === "all_same") return "-1";
  return "OK";
}

function getCurrentAssignment() {
  return (
    db.assignments.find((a) => a.id === state.selectedAssignmentId) ||
    db.assignments[0] ||
    null
  );
}

function updateEditorStats() {
  const textarea = document.getElementById("code-textarea");
  const lineNums = document.getElementById("line-numbers");
  const counter = document.getElementById("line-counter");
  if (!textarea || !lineNums) return;
  const lines = textarea.value.split("\n").length;
  lineNums.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join(
    "<br/>",
  );
  if (counter) {
    counter.textContent = `Dòng: ${lines} | Ký tự: ${textarea.value.length}`;
  }
}

function renderAssignmentList() {
  const listEl = document.getElementById("ide-assignment-list");
  const countEl = document.getElementById("ide-assignment-count");
  const currentAss = getCurrentAssignment();
  const filtered = db.assignments.filter((a) => {
    const q = state.searchQuery.toLowerCase();
    const matchSearch =
      a.title.toLowerCase().includes(q) || a.topic.toLowerCase().includes(q);
    const matchDiff =
      state.difficultyFilter === "Tất cả" ||
      a.difficulty === state.difficultyFilter;
    return matchSearch && matchDiff;
  });

  if (countEl) countEl.textContent = String(filtered.length);
  if (!listEl) return;

  listEl.innerHTML = filtered
    .map(
      (a) => `
        <button type="button" data-assignment-id="${escapeHtml(a.id)}"
          class="w-full text-left px-3 py-2 rounded-lg text-xs flex items-center justify-between ${currentAss && a.id === currentAss.id ? "bg-blue-50 text-blue-700 font-bold border border-blue-200" : "hover:bg-slate-50 text-slate-700"}">
          <span class="truncate">${escapeHtml(a.title)}</span>
          <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100">${escapeHtml(a.difficulty)}</span>
        </button>
      `,
    )
    .join("");
}

function renderAssignmentDetails() {
  const currentAss = getCurrentAssignment();
  if (!currentAss) return;

  const topicEl = document.getElementById("ass-topic");
  if (topicEl) topicEl.textContent = currentAss.topic;

  const langEl = document.getElementById("ass-lang");
  if (langEl) langEl.textContent = `Ngôn ngữ: ${currentAss.language}`;

  const titleEl = document.getElementById("ass-title");
  if (titleEl) titleEl.textContent = currentAss.title;

  const descEl = document.getElementById("ass-description");
  if (descEl) descEl.textContent = currentAss.description;

  const solName = document.getElementById("solution-filename");
  if (solName) {
    solName.textContent = `solution.${currentAss.language === "cpp" ? "cpp" : "py"}`;
  }

  const statusLang = document.getElementById("status-lang");
  if (statusLang) statusLang.textContent = currentAss.language;

  const tcContainer = document.getElementById("ass-testcases");
  if (tcContainer) {
    tcContainer.innerHTML = (currentAss.testCases || [])
      .map((tc, i) => {
        const res = state.ideTestResults[i];
        return `
          <div class="p-2 rounded-lg border text-xs flex items-center justify-between ${res ? (res.passed ? "bg-emerald-50 border-emerald-300 text-emerald-900" : "bg-rose-50 border-rose-300 text-rose-900") : "bg-slate-50 border-slate-200"}">
            <div>
              <span class="font-mono font-semibold">Test #${i + 1}:</span> ${escapeHtml(tc.input)} &rarr; <code>${escapeHtml(tc.expected)}</code>
            </div>
            ${res ? `<span class="font-bold text-[11px]">${res.passed ? "PASS" : "FAIL"}</span>` : '<span class="text-[10px] text-slate-400">Chưa chạy</span>'}
          </div>
        `;
      })
      .join("");
  }
}

function renderEditorArea() {
  const container = document.getElementById("editor-container");
  if (container) {
    const themeClass = THEME_CLASSES[state.ideTheme] || THEME_CLASSES.dark;
    container.className = `flex flex-1 min-h-[290px] ${themeClass}`;
  }

  const textarea = document.getElementById("code-textarea");
  if (textarea) {
    let content = state.ideCode;
    if (state.ideActiveFile === "notes") content = db.notes || "";
    if (state.ideActiveFile === "readme") content = README_CONTENT;
    textarea.value = content;
    textarea.readOnly = state.ideActiveFile === "readme";
  }

  const borderColors = {
    solution: "border-blue-500",
    notes: "border-amber-500",
    readme: "border-emerald-500",
  };
  document.querySelectorAll("[data-ide-file]").forEach((btn) => {
    const file = btn.dataset.ideFile;
    const active = file === state.ideActiveFile;
    btn.className = `px-3 py-2 rounded-t-lg flex items-center gap-1.5 ${
      active
        ? `bg-[#1e1e1e] text-white font-semibold border-t-2 ${borderColors[file]}`
        : "text-slate-400 hover:text-white"
    }`;
  });

  const warningBanner = document.getElementById("paste-warning-banner");
  if (warningBanner) {
    warningBanner.classList.toggle("hidden", !state.idePasteWarning);
  }

  const terminalOut = document.getElementById("ide-terminal-out");
  if (terminalOut) {
    terminalOut.textContent = state.ideOutput;
  }

  updateEditorStats();
}

function hydrateAll() {
  const searchInput = document.getElementById("ide-search");
  if (searchInput) searchInput.value = state.searchQuery || "";

  const diffSelect = document.getElementById("ide-diff-filter");
  if (diffSelect) diffSelect.value = state.difficultyFilter || "Tất cả";

  const themeSelect = document.getElementById("ide-theme-select");
  if (themeSelect) themeSelect.value = state.ideTheme || "dark";

  renderAssignmentList();
  renderAssignmentDetails();
  renderEditorArea();
}

function selectAssignment(id) {
  const ass = db.assignments.find((a) => a.id === id);
  if (!ass) return;
  state.selectedAssignmentId = ass.id;
  state.ideCode = ass.starterCode || "";
  state.ideActiveFile = "solution";
  state.ideTestResults = [];
  state.ideOutput = `Đã tải đề bài: ${ass.title}`;
  saveSession();
  renderAssignmentList();
  renderAssignmentDetails();
  renderEditorArea();
}

function checkSyntaxBeforeRun() {
  const code = state.ideCode;
  const openBrackets = (code.match(/\{/g) || []).length;
  const closeBrackets = (code.match(/\}/g) || []).length;
  const openParens = (code.match(/\(/g) || []).length;
  const closeParens = (code.match(/\)/g) || []).length;

  const errors = [];
  if (openBrackets !== closeBrackets) {
    errors.push(
      `Lỗi dấu ngoặc nhọn: mở ${openBrackets} nhưng đóng ${closeBrackets}.`,
    );
  }
  if (openParens !== closeParens) {
    errors.push(
      `Lỗi dấu ngoặc tròn: mở ${openParens} nhưng đóng ${closeParens}.`,
    );
  }
  if (
    code.includes("document.") ||
    code.includes("window.") ||
    code.includes("localStorage")
  ) {
    errors.push(
      "Cảnh báo bảo mật: Không được phép truy cập DOM/Window trong môi trường Sandbox!",
    );
  }

  if (errors.length > 0) {
    state.ideOutput = "❌ PHÁT HIỆN LỖI TRƯỚC KHI CHẠY:\n" + errors.join("\n");
    showToast("Phát hiện lỗi cú pháp hoặc vi phạm Sandbox!");
  } else {
    state.ideOutput =
      "✅ Kiểm tra cú pháp hoàn tất: Không phát hiện lỗi ngoặc hoặc vi phạm bảo mật.";
    showToast("Cú pháp hợp lệ!");
  }
  saveSession();
  renderEditorArea();
}

function runCodeAndTests() {
  const ass = getCurrentAssignment();
  if (!ass) return;
  const code = state.ideCode;

  if (code.includes("document.") || code.includes("window.")) {
    state.ideOutput =
      "🛑 Mã nguồn bị từ chối do chứa từ khóa thao túng trình duyệt.";
    saveSession();
    renderEditorArea();
    return;
  }

  const results = (ass.testCases || []).map((tc) => {
    const actual = evaluateTestRule(tc.rule, code);
    return { passed: actual === tc.expected, expected: tc.expected, actual };
  });

  state.ideTestResults = results;
  const passed = results.filter((r) => r.passed).length;
  state.ideOutput = `Kết quả: Đạt ${passed}/${results.length} test cases.`;

  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  if (role !== "guest") {
    const user = db.users.find((u) => u.role === role) || db.users[0];
    db.submissions.unshift({
      id: "sub-" + Date.now(),
      studentName: user?.name || "Sinh viên",
      studentEmail: user?.email || "",
      assignmentTitle: ass.title,
      status: `${passed === results.length ? "PASS" : "FAIL"} (${passed}/${results.length})`,
      time: "Vừa xong",
      pasteAlert: state.idePasteWarning,
      feedback: "",
    });
    saveDB();
  }

  saveSession();
  window.location.href = "student-test-result.html";
}

function bindEvents() {
  const roleSwitcher = document.getElementById("role-switcher");
  if (roleSwitcher) {
    roleSwitcher.value = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
    roleSwitcher.addEventListener("change", (e) =>
      quickSwitchRole(e.target.value),
    );
  }

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  const searchInput = document.getElementById("ide-search");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      saveSession();
      renderAssignmentList();
    });
  }

  const diffSelect = document.getElementById("ide-diff-filter");
  if (diffSelect) {
    diffSelect.addEventListener("change", (e) => {
      state.difficultyFilter = e.target.value;
      saveSession();
      renderAssignmentList();
    });
  }

  const themeSelect = document.getElementById("ide-theme-select");
  if (themeSelect) {
    themeSelect.addEventListener("change", (e) => {
      state.ideTheme = e.target.value;
      saveSession();
      renderEditorArea();
    });
  }

  const listEl = document.getElementById("ide-assignment-list");
  if (listEl) {
    listEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-assignment-id]");
      if (btn) selectAssignment(btn.dataset.assignmentId);
    });
  }

  document.querySelectorAll("[data-ide-file]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.ideActiveFile = btn.dataset.ideFile;
      saveSession();
      renderEditorArea();
    });
  });

  const textarea = document.getElementById("code-textarea");
  if (textarea) {
    textarea.addEventListener("input", (e) => {
      if (state.ideActiveFile === "solution") {
        state.ideCode = e.target.value;
      } else if (state.ideActiveFile === "notes") {
        db.notes = e.target.value;
        saveDB();
      }
      saveSession();
      updateEditorStats();
    });

    textarea.addEventListener("paste", (e) => {
      const pasted = (e.clipboardData || window.clipboardData).getData("text");
      if (pasted && pasted.length > 60 && state.ideActiveFile === "solution") {
        state.idePasteWarning = true;
        saveSession();
        showToast("⚠️ Cảnh báo: Phát hiện dán đoạn code lớn!");
        renderEditorArea();
      }
    });
  }

  const hideWarnBtn = document.getElementById("btn-hide-paste-warning");
  if (hideWarnBtn) {
    hideWarnBtn.addEventListener("click", () => {
      state.idePasteWarning = false;
      saveSession();
      renderEditorArea();
    });
  }

  const checkBtn = document.getElementById("btn-check-syntax");
  if (checkBtn) checkBtn.addEventListener("click", checkSyntaxBeforeRun);

  const runBtn = document.getElementById("btn-run-tests");
  if (runBtn) runBtn.addEventListener("click", runCodeAndTests);
}

function boot() {
  restoreSession();
  hydrateAll();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
