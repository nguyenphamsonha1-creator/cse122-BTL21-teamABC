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
import { buildCheck50Text } from "../lib/check50.js";
import { addXp, touchStreak } from "../lib/learning-progress.js";

import { runInSandbox, sandboxTestInput } from "../lib/code-sandbox.js";

const EDITOR_THEMES = {
  dark: "vs-dark",
  monokai: "codeskill-monokai",
  light: "vs",
};

const editorModels = new Map();
let codeEditor;
let isRunning = false;

const README_CONTENT =
  "# HƯỚNG DẪN TỰ CÀI ĐẶT VS CODE TRÊN MÁY CÁ NHÂN\n\nSau khi hoàn thành khóa học, bạn có thể tự lập trình độc lập:\n1. Tải Visual Studio Code tại: https://code.visualstudio.com\n2. Mở tab Extensions (Ctrl+Shift+X), cài đặt:\n   - C/C++ (Microsoft) hoặc Python (Microsoft)\n   - Code Runner (Jun Han) để chạy nhanh bằng 1 nút bấm\n3. Cài đặt trình biên dịch MinGW-w64 (cho C++) hoặc Python 3.12.\n4. Mở Terminal (Ctrl+`) và gõ: g++ main.cpp -o main && ./main";

let state = {
  selectedAssignmentId: db.assignments[0]?.id || "ass-1",
  ideTheme: "dark",
  ideActiveFile: "solution",
  ideCode: db.assignments[0]?.starterCode || "",
  ideOutput: "Sẵn sàng. Dùng Chạy thử để xem output hoặc Chạy bộ test để kiểm tra bài.",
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
  const submissionCount = document.getElementById("ide-submission-count");
  if (submissionCount) {
    const count = Array.isArray(db.submissions) ? db.submissions.length : 0;
    submissionCount.textContent = `Đã nộp ${count} bài`;
  }

  const searchInput = document.getElementById("ide-search");
  if (searchInput) searchInput.value = state.searchQuery || "";

  const diffSelect = document.getElementById("ide-diff-filter");
  if (diffSelect) diffSelect.value = state.difficultyFilter || "Tất cả";

  const themeSelect = document.getElementById("ide-theme-select");
  if (themeSelect) themeSelect.value = state.ideTheme || "dark";

  renderAssignmentList();
  renderAssignmentDetails();
  renderEditorArea();
  renderResultLink();
}

function selectAssignment(id) {
  if (isRunning) return;
  const ass = db.assignments.find((a) => a.id === id);
  if (!ass) return;
  state.selectedAssignmentId = ass.id;
  state.ideCode = ass.starterCode || "";
  state.ideActiveFile = "solution";
  state.ideTestResults = [];
  state.ideTestOutput = "";
  renderResultLink();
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

  if (errors.length > 0) {
    state.ideOutput = "❌ PHÁT HIỆN LỖI TRƯỚC KHI CHẠY:\n" + errors.join("\n");
    showToast("Kiểm tra sơ bộ đã phát hiện dấu ngoặc không khớp.");
  } else {
    state.ideOutput =
      "✅ Kiểm tra cú pháp hoàn tất: Không phát hiện dấu ngoặc không khớp.";
    showToast("Cú pháp hợp lệ!");
  }
  saveSession();
  renderEditorArea();
}

function setRunBusy(busy) {
  isRunning = busy;
  for (const id of ["btn-run-code", "btn-run-tests", "btn-submit-tests", "btn-check-syntax"]) {
    document.getElementById(id).disabled = busy;
  }
  document.getElementById("ide-terminal-out").setAttribute("aria-busy", String(busy));
}

function showRunOutput(output) {
  state.ideOutput = output;
  document.getElementById("ide-terminal-out").textContent = output;
}

function renderResultLink() {
  document.getElementById("ide-result-link").hidden = !state.ideTestResults.length;
}

function formatRunResult(result) {
  const output = [];
  if (result.stdout) output.push(result.stdout);
  if (result.stderr) output.push(`stderr:\n${result.stderr.trimEnd()}`);
  if (result.error) output.push(result.error);
  if (result.exitCode !== null && result.exitCode !== 0) {
    output.push(`Mã thoát: ${result.exitCode}`);
  }
  return output.join("\n") || "(Không có output)";
}

function recordTestSubmission(ass, passed, results) {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";

  const user = db.users.find((u) => u.role === role) || db.users[0];
  db.submissions ??= [];
  db.submissions.unshift({
    id: "sub-" + Date.now(),
    studentName: user?.name || "Sinh viên",
    studentEmail: user?.email || "",
    assignmentTitle: ass.title,
    status: `${passed === results.length ? "PASS" : "FAIL"} (${passed}/${results.length})`,
    time: "Vừa xong",
    pasteAlert: state.idePasteWarning,
    feedback: "",
    results,
  });
  if (!saveDB()) {
    db.submissions.shift();
    throw new Error("Không lưu được bài nộp trên trình duyệt.");
  }
  if (passed === results.length) addXp(10);
  touchStreak();
}

async function executeCode(withTests, { submit = false } = {}) {
  const assignment = getCurrentAssignment();
  if (!assignment || isRunning) return;
  if (submit && localStorage.getItem(ACTIVE_ROLE_KEY) === "guest") {
    showRunOutput("Hãy đăng nhập để nộp bài.");
    return;
  }
  const testCases = assignment.testCases || [];
  if (withTests && !testCases.length) {
    showRunOutput("Bài tập này chưa có bộ test. Dùng Chạy thử để xem output.");
    return;
  }
  if (withTests) {
    state.ideTestResults = [];
    state.ideTestOutput = "";
    renderAssignmentDetails();
    renderResultLink();
  }

  const inputs = withTests
    ? testCases.map(sandboxTestInput)
    : [document.getElementById("ide-stdin").value];
  let submitted = false;
  setRunBusy(true);
  showRunOutput(assignment.language === "cpp" ? "Đang tải trình biên dịch C++ và biên dịch…" : "Đang tải runtime Python…");
  try {
    const execution = await runInSandbox(assignment.language, state.ideCode, inputs, (step) => {
      showRunOutput(`Đang chạy ${step}/${inputs.length}…`);
    });
    const diagnostics = execution.diagnostics.trim();
    if (!execution.compiled) {
      showRunOutput(`Biên dịch thất bại.\n${diagnostics}`);
    } else if (withTests) {
      state.ideTestResults = execution.results.map((run, index) => {
        const expected = String(testCases[index].expected ?? "");
        const actual = run.stdout.trim();
        const passed = run.exitCode === 0 && !run.error && actual.replace(/\r\n/g, "\n") === expected.trim().replace(/\r\n/g, "\n");
        return { input: inputs[index], expected, actual, passed };
      });
      const passed = state.ideTestResults.filter((test) => test.passed).length;
      const summary = `Kết quả ${submit ? "nộp bài" : "chạy bộ test"}: Đạt ${passed}/${testCases.length} test.`;
      const details = execution.results.map((run, index) => {
        const result = state.ideTestResults[index];
        return `Test #${index + 1} · ${result.passed ? "PASS" : "FAIL"}\n${formatRunResult(run)}`;
      });
      const check50 = buildCheck50Text(assignment.title, state.ideTestResults);
      showRunOutput([summary, diagnostics, ...details, check50].filter(Boolean).join("\n\n"));
      state.ideTestOutput = summary;
      state.ideTestAssignmentId = assignment.id;
      if (submit) {
        recordTestSubmission(assignment, passed, state.ideTestResults);
        submitted = true;
      }
    } else {
      showRunOutput([diagnostics, formatRunResult(execution.results[0])].filter(Boolean).join("\n\n"));
    }
  } catch (error) {
    showRunOutput(error.message);
  } finally {
    setRunBusy(false);
    saveSession();
    renderAssignmentDetails();
    renderResultLink();
  }
  if (submitted) window.location.href = "student-test-result.html";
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
  if (runBtn) runBtn.addEventListener("click", () => executeCode(true));
  document.getElementById("btn-run-code").addEventListener("click", () => executeCode(false));
  document.getElementById("btn-submit-tests").addEventListener("click", () => executeCode(true, { submit: true }));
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
