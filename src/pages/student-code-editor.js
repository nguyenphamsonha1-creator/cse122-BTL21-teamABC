import { editor as monaco } from "monaco-editor/editor/editor.api";
import EditorWorker from "monaco-editor/editor/editor.worker?worker";
import "monaco-editor/editor/contrib/bracketMatching/browser/bracketMatching";
import "monaco-editor/editor/contrib/comment/browser/comment";
import "monaco-editor/editor/contrib/find/browser/findController";
import "monaco-editor/editor/contrib/folding/browser/folding";
import "monaco-editor/editor/contrib/links/browser/links";
import "monaco-editor/editor/contrib/suggest/browser/suggestController";
import "monaco-editor/languages/definitions/cpp/register";
import "monaco-editor/languages/definitions/markdown/register";
import "monaco-editor/languages/definitions/python/register";
import { db, saveDB } from "../lib/db.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, bindRoleAndLogoutEvents } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { loadSession, saveSession as persistSession } from "../lib/session.js";

const EDITOR_THEMES = {
  dark: "vs-dark",
  monokai: "codeskill-monokai",
  light: "vs",
};

const editorModels = new Map();
let codeEditor;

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

function saveSession(patch = {}) {
  persistSession({ ...state, ...patch });
}

function restoreSession() {
  const saved = loadSession();
  Object.assign(state, saved);
  const assignment =
    db.assignments.find((a) => a.id === state.selectedAssignmentId) ||
    db.assignments[0];
  if (assignment) {
    state.selectedAssignmentId = assignment.id;
    if (saved.selectedAssignmentId !== assignment.id || typeof saved.ideCode !== "string") {
      state.ideCode = assignment.starterCode || "";
    }
  }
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
  const model = codeEditor.getModel();
  const counter = document.getElementById("line-counter");
  counter.textContent = `Dòng: ${model.getLineCount()} | Ký tự: ${model.getValueLength()}`;
}

function initEditor() {
  globalThis.MonacoEnvironment = { getWorker: () => new EditorWorker() };
  monaco.defineTheme(EDITOR_THEMES.monokai, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "9E9B87" },
      { token: "keyword", foreground: "F92672" },
      { token: "number", foreground: "AE81FF" },
      { token: "string", foreground: "E6DB74" },
    ],
    colors: {
      "editor.background": "#272822",
      "editor.foreground": "#F8F8F2",
    },
  });
  codeEditor = monaco.create(document.getElementById("monaco-editor"), {
    model: null,
    ariaLabel: "Trình soạn thảo mã",
    automaticLayout: true,
    fontSize: 13,
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    tabSize: 4,
  });
}

function showEditorFile() {
  const file = state.ideActiveFile;
  const isSolution = file === "solution";
  const readOnly = file === "readme";
  const assignment = getCurrentAssignment();
  const language = isSolution ? (assignment?.language || "plaintext") : "markdown";
  const key = isSolution ? assignment?.id : file;
  const content = isSolution ? state.ideCode : readOnly ? README_CONTENT : (db.notes || "");
  const previous = editorModels.get(file);
  const model = previous && previous.key === key
    ? previous.model
    : monaco.createModel(content, language);

  if (previous?.model !== model) editorModels.set(file, { key, model });
  if (model.getValue() !== content) model.setValue(content);
  if (codeEditor.getModel() !== model) codeEditor.setModel(model);
  if (previous && previous.model !== model) previous.model.dispose();

  monaco.setTheme(EDITOR_THEMES[state.ideTheme] || EDITOR_THEMES.dark);
  codeEditor.updateOptions({ readOnly });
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
          class="w-100 text-start px-4 py-3 rounded text-xs d-flex align-items-center justify-content-between ${currentAss && a.id === currentAss.id ? "bg-subtle-primary fg-emphasis-primary fw-bold border cs-border-blue-200" : "cs-hover-bg-gray-050 fg-2"}">
          <span class="text-truncate">${escapeHtml(a.title)}</span>
          <span class="cs-fs-10 px-2 py-1 rounded-3 cs-bg-gray-100">${escapeHtml(a.difficulty)}</span>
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
          <div class="p-3 rounded border text-xs d-flex align-items-center justify-content-between ${res ? (res.passed ? "bg-subtle-success cs-border-green-300 cs-fg-green-900" : "bg-subtle-danger cs-border-red-300 cs-fg-red-900") : "cs-bg-gray-050 border-subtle"}">
            <div>
              <span class="font-monospace fw-semibold">Test #${i + 1}:</span> ${escapeHtml(tc.input)} &rarr; <code>${escapeHtml(tc.expected)}</code>
            </div>
            ${res ? `<span class="fw-bold cs-fs-11">${res.passed ? "PASS" : "FAIL"}</span>` : '<span class="cs-fs-10 cs-fg-gray-400">Chưa chạy</span>'}
          </div>
        `;
      })
      .join("");
  }
}

function renderEditorArea() {
  showEditorFile();

  const borderColors = {
    solution: "border-primary",
    notes: "cs-border-amber-500",
    readme: "cs-border-green-500",
  };
  document.querySelectorAll("[data-ide-file]").forEach((btn) => {
    const file = btn.dataset.ideFile;
    const active = file === state.ideActiveFile;
    btn.className = `px-4 py-3 rounded-top d-flex align-items-center gap-2 ${
      active
        ? `cs-bg-1e1e1e fg-white fw-semibold cs-border-t-2 ${borderColors[file]}`
        : "cs-fg-gray-400 cs-hover-fg-white"
    }`;
  });

  const warningBanner = document.getElementById("paste-warning-banner");
  if (warningBanner) {
    warningBanner.classList.toggle("d-none", !state.idePasteWarning);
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
  bindRoleAndLogoutEvents();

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

  codeEditor.onDidChangeModelContent(() => {
    const content = codeEditor.getValue();
    if (state.ideActiveFile === "solution") {
      state.ideCode = content;
    } else if (state.ideActiveFile === "notes") {
      db.notes = content;
      saveDB();
    }
    saveSession();
    updateEditorStats();
  });

  codeEditor.onDidPaste(({ range }) => {
    if (state.ideActiveFile !== "solution") return;
    if (codeEditor.getModel().getValueInRange(range).length <= 60) return;

    state.idePasteWarning = true;
    saveSession();
    showToast("⚠️ Cảnh báo: Phát hiện dán đoạn code lớn!");
    document.getElementById("paste-warning-banner").classList.remove("hidden");
  });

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
  renderNavbar("student", "student-code-editor.html");
  restoreSession();
  initEditor();
  hydrateAll();
  bindEvents();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
