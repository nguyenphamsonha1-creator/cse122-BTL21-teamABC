import { fetchUsers } from "../lib/data/users.js";
import { loadMonaco } from "../lib/monaco.js";
import { showToast } from "../components/toast.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { ACTIVE_ROLE_KEY, bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import {
  loadSession,
  saveSession as persistSession,
} from "../lib/session.js";
import {
  getCurrentUserDraftKey,
  loadCodeDraft,
  saveCodeDraft,
} from "../lib/code-drafts.js";
import {
  createSubmissionRecord,
  getSubmissionsForUser,
  resolveActiveUser,
} from "../lib/submission.js";
import {
  createSubmission,
  fetchSubmissionsByStudent,
} from "../lib/data/submissions.js";
import {
  applyPasteWarning,
  dismissPasteBanner,
  shouldShowPasteBanner,
} from "../lib/paste-warning.js";
import { checkBrackets } from "../lib/bracket-check.js";

import { runInSandbox, sandboxTestInput } from "../lib/code-sandbox.js";
import { buildCheck50Text, runCheck50 } from "../lib/check50.js";
import { addXp, touchStreak } from "../lib/learning-progress.js";

import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";
import { fetchNotesByUser, saveUserNote } from "../lib/data/notes.js";
import { fetchAssignments } from "../lib/data/assignments.js";

const EDITOR_THEMES = {
  dark: "vs-dark",
  monokai: "codeskill-monokai",
  light: "vs",
};

const editorModels = new Map();
let monaco;
let codeEditor;
let isRunning = false;

let loadedAssignments = [];
let assignmentsLoadError = null;

let userNoteState = {
  loaded: false,
  loading: false,
  error: null,
  noteId: "",
  content: "",
};
let noteSaveTimer = null;
let noteSaveSeq = 0;
let isSyncingNoteModel = false;

const README_CONTENT =
  "# HƯỚNG DẪN TỰ CÀI ĐẶT VS CODE TRÊN MÁY CÁ NHÂN\n\nSau khi hoàn thành khóa học, bạn có thể tự lập trình độc lập:\n1. Tải Visual Studio Code tại: https://code.visualstudio.com\n2. Mở tab Extensions (Ctrl+Shift+X), cài đặt:\n   - C/C++ (Microsoft) hoặc Python (Microsoft)\n   - Code Runner (Jun Han) để chạy nhanh bằng 1 nút bấm\n3. Cài đặt trình biên dịch MinGW-w64 (cho C++) hoặc Python 3.12.\n4. Mở Terminal (Ctrl+`) và gõ: g++ main.cpp -o main && ./main";

let state = {
  selectedAssignmentId: "",
  ideTheme: "dark",
  ideActiveFile: "solution",
  ideCode: "",
  ideOutput: "Sẵn sàng. Dùng Chạy thử để xem output hoặc Chạy bộ test để kiểm tra bài.",
  ideTestResults: [],
  idePasteWarning: false,
  idePasteBannerDismissed: false,
  searchQuery: "",
  difficultyFilter: "Tất cả",
};

function saveSession(patch = {}) {
  persistSession({ ...state, ...patch });
}

function restoreSession() {
  const saved = loadSession();
  Object.assign(state, saved);
  if (!state.selectedAssignmentId && loadedAssignments[0]) {
    state.selectedAssignmentId = loadedAssignments[0].id;
    state.ideCode = loadCodeDraft(
      getCurrentUserDraftKey(),
      state.selectedAssignmentId,
      loadedAssignments[0].starterCode || "",
    );
  }
}


function getCurrentAssignment() {
  return (
    loadedAssignments.find((a) => a.id === state.selectedAssignmentId) ||
    loadedAssignments[0] ||
    null
  );
}

function updateEditorStats() {
  const model = codeEditor.getModel();
  const counter = document.getElementById("line-counter");
  if (counter) {
    counter.textContent = `Dòng: ${model.getLineCount()} | Ký tự: ${model.getValueLength()}`;
  }
  const syntaxStatus = document.getElementById("syntax-status");
  if (!syntaxStatus) return;
  if (state.ideActiveFile !== "solution") {
    syntaxStatus.textContent = "— Chỉ kiểm tra file code";
    return;
  }
  const language = getCurrentAssignment()?.language || "python";
  const result = checkBrackets(model.getValue(), language);
  syntaxStatus.textContent = result.ok
    ? "✓ Ngoặc khớp (chưa biên dịch)"
    : `✗ Lỗi ngoặc (${result.errors.length})`;
}

function initEditor() {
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

let cachedUsers = [];
let usersPromise = null;

async function ensureUsersLoaded() {
  if (cachedUsers.length) return cachedUsers;
  if (!usersPromise) {
    usersPromise = fetchUsers()
      .then((users) => {
        cachedUsers = users;
        return users;
      })
      .catch(() => [])
      .finally(() => {
        usersPromise = null;
      });
  }
  return usersPromise;
}

function getNotesUserId() {
  const active = resolveActiveUser(cachedUsers, loadSession());
  return active?.id || getCurrentUserDraftKey() || "";
}

function renderNotesStateBanner() {
  const stateEl = document.getElementById("ide-notes-state");
  if (!stateEl) return;
  if (state.ideActiveFile !== "notes") {
    stateEl.innerHTML = "";
    stateEl.classList.add("d-none");
    return;
  }
  if (userNoteState.loading) {
    stateEl.innerHTML = renderLoadingState({
      message: "Đang tải ghi chú cá nhân...",
      compact: true,
    });
    stateEl.classList.remove("d-none");
    return;
  }
  if (userNoteState.error) {
    stateEl.innerHTML = renderErrorState({
      title: "Không thể tải ghi chú cá nhân",
      message: formatApiError(userNoteState.error),
      retryLabel: "Thử lại",
      compact: true,
    });
    stateEl.classList.remove("d-none");
    return;
  }
  stateEl.innerHTML = "";
  stateEl.classList.add("d-none");
}

async function loadUserNote() {
  const userId = getNotesUserId();
  if (!userId) {
    userNoteState = {
      loaded: false,
      loading: false,
      error: new Error("Không xác định được người dùng hiện tại."),
      noteId: "",
      content: "",
    };
    renderNotesStateBanner();
    if (state.ideActiveFile === "notes" && codeEditor) showEditorFile();
    return;
  }

  userNoteState.loading = true;
  userNoteState.error = null;
  renderNotesStateBanner();
  if (state.ideActiveFile === "notes" && codeEditor) showEditorFile();

  try {
    const notes = await fetchNotesByUser(userId);
    const primary = notes[0] || null;
    userNoteState = {
      loaded: true,
      loading: false,
      error: null,
      noteId: primary?.id || "",
      content: primary?.content || "",
    };
  } catch (error) {
    userNoteState = {
      loaded: false,
      loading: false,
      error,
      noteId: "",
      content: "",
    };
  }

  renderNotesStateBanner();
  if (state.ideActiveFile === "notes" && codeEditor) showEditorFile();
}

async function persistUserNote(content) {
  const userId = getNotesUserId();
  if (!userId || !userNoteState.loaded) return;
  const seq = ++noteSaveSeq;
  try {
    const saved = await saveUserNote(userId, content, {
      existingId: userNoteState.noteId,
    });
    if (seq !== noteSaveSeq) return;
    if (saved?.id) userNoteState.noteId = saved.id;
  } catch (error) {
    if (seq !== noteSaveSeq) return;
    showToast(`⚠️ Không lưu được ghi chú: ${formatApiError(error)}`);
  }
}

function showEditorFile() {
  const file = state.ideActiveFile;
  const isSolution = file === "solution";
  const isNotes = file === "notes";
  const readOnly = file === "readme" || (isNotes && (!userNoteState.loaded || userNoteState.loading));
  const assignment = getCurrentAssignment();
  const language = isSolution ? (assignment?.language || "plaintext") : "markdown";
  const key = isSolution ? assignment?.id : file;
  const content = isSolution
    ? state.ideCode
    : file === "readme"
      ? README_CONTENT
      : userNoteState.content;
  const previous = editorModels.get(file);
  const model = previous && previous.key === key
    ? previous.model
    : monaco.createModel(content, language);

  if (previous?.model !== model) editorModels.set(file, { key, model });
  if (model.getValue() !== content) {
    isSyncingNoteModel = isNotes;
    model.setValue(content);
    isSyncingNoteModel = false;
  }
  if (codeEditor.getModel() !== model) codeEditor.setModel(model);
  if (previous && previous.model !== model) previous.model.dispose();

  monaco.setTheme(EDITOR_THEMES[state.ideTheme] || EDITOR_THEMES.dark);
  codeEditor.updateOptions({ readOnly });
  renderNotesStateBanner();
}

function renderAssignmentList() {
  const listEl = document.getElementById("ide-assignment-list");
  const countEl = document.getElementById("ide-assignment-count");
  const currentAss = getCurrentAssignment();

  if (listEl && assignmentsLoadError) {
    listEl.innerHTML = `<div class="p-3">${renderErrorState({
      title: "Không thể tải danh sách bài tập",
      message: formatApiError(assignmentsLoadError),
      compact: true,
    })}</div>`;
    if (countEl) countEl.textContent = "—";
    return;
  }
  if (listEl && !loadedAssignments.length) {
    listEl.innerHTML = `<div class="p-3">${renderEmptyState({
      title: "Chưa có bài tập nào",
      message: "Hệ thống chưa có bài tập trên API.",
      compact: true,
    })}</div>`;
    if (countEl) countEl.textContent = "0";
    return;
  }

  const filtered = loadedAssignments.filter((a) => {
    const q = state.searchQuery.toLowerCase();
    const matchSearch =
      a.title.toLowerCase().includes(q) ||
      String(a.topic || "").toLowerCase().includes(q);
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
  if (topicEl) topicEl.textContent = currentAss.topic || "";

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
    warningBanner.classList.toggle("d-none", !shouldShowPasteBanner(state));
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
  renderResultLink();
}

function selectAssignment(id) {
  if (isRunning) return;
  const ass = loadedAssignments.find((a) => a.id === id);
  if (!ass) return;
  const userKey = getCurrentUserDraftKey();
  if (state.selectedAssignmentId) {
    saveCodeDraft(userKey, state.selectedAssignmentId, state.ideCode);
  }
  state.selectedAssignmentId = ass.id;
  state.ideCode = loadCodeDraft(userKey, ass.id, ass.starterCode || "");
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
  const language = getCurrentAssignment()?.language || "python";
  const { ok, errors } = checkBrackets(state.ideCode, language);

  if (!ok) {
    state.ideOutput = "✗ PHÁT HIỆN LỖI DẤU NGOẶC SƠ BỘ:\n" + errors.join("\n");
    showToast(`Phát hiện ${errors.length} lỗi dấu ngoặc.`);
  } else {
    state.ideOutput =
      "✓ Không phát hiện lỗi dấu ngoặc (chưa kiểm tra cú pháp đầy đủ — hãy bấm Chạy thử hoặc Chạy bộ test để biên dịch).";
    showToast("Ngoặc khớp (chưa kiểm tra cú pháp đầy đủ).");
  }
  saveSession();
  renderEditorArea();
}

function setRunBusy(busy) {
  isRunning = busy;
  for (const id of ["btn-run-code", "btn-run-tests", "btn-submit-code", "btn-check-syntax"]) {
    const button = document.getElementById(id);
    if (button) button.disabled = busy;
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

async function recordTestSubmission(ass, results, passed, total) {
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  if (role === "guest") return;

  const users = await ensureUsersLoaded();
  const submission = createSubmissionRecord({
    assignment: ass,
    code: state.ideCode,
    results,
    passed,
    total,
    pasteAlert: state.idePasteWarning,
    users,
    session: loadSession(),
    role,
  });
  try {
    const created = await createSubmission(submission);
    if (created && created.id) submission.id = created.id;
    return true;
  } catch (error) {
    showToast(`Không lưu được bài nộp: ${formatApiError(error)}`);
    return false;
  }
}

/**
 * Hiển thị số bài nộp của user hiện tại, lấy từ API (/submissions),
 * không đọc db.submissions trong localStorage (P4.8).
 */
async function refreshSubmissionCount() {
  const submissionCount = document.getElementById("ide-submission-count");
  if (!submissionCount) return;
  const role = localStorage.getItem(ACTIVE_ROLE_KEY) || "student";
  if (role === "guest") {
    submissionCount.textContent = "Đã nộp 0 bài";
    return;
  }
  const users = await ensureUsersLoaded();
  const user = resolveActiveUser(users, loadSession(), "student") || {};
  try {
    const own = await fetchSubmissionsByStudent(String(user.id || ""));
    submissionCount.textContent = `Đã nộp ${getSubmissionsForUser(own, user).length} bài`;
  } catch {
    submissionCount.textContent = "Đã nộp — (không tải được)";
  }
}

async function executeCode(withTests, submit = false) {
  const assignment = getCurrentAssignment();
  if (!assignment || isRunning) return;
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
        return { expected, actual, passed };
      });
      const passed = state.ideTestResults.filter((test) => test.passed).length;
      const summary = submit
        ? `Kết quả nộp bài: Đạt ${passed}/${testCases.length} test cases.`
        : `Kết quả chạy thử: Đạt ${passed}/${testCases.length} test cases.`;
      const check50Text = buildCheck50Text(
        assignment.title,
        state.ideTestResults.map((result, index) => ({
          ...result,
          input: testCases[index]?.input,
        })),
      );
      const check50 = runCheck50(assignment.title, state.ideTestResults);
      const details = execution.results.map((run, index) => {
        const result = state.ideTestResults[index];
        return `Test #${index + 1} · ${result.passed ? "PASS" : "FAIL"}\n${formatRunResult(run)}`;
      });
      showRunOutput(
        [summary, check50Text, `check50: ${check50.passed}/${check50.total} test đạt.`, diagnostics, ...details]
          .filter(Boolean)
          .join("\n\n"),
      );
      state.ideTestOutput = summary;
      state.ideTestAssignmentId = assignment.id;
      if (submit) {
        const saved = await recordTestSubmission(
          assignment,
          state.ideTestResults,
          passed,
          testCases.length,
        );
        if (!saved) return;
        if (passed === testCases.length) addXp(10);
        touchStreak();
        saveSession();
        showToast(`Đã nộp bài: ${passed}/${testCases.length} test đạt.`);
        window.location.href = "student-test-result.html";
        return;
      }
      showToast(`Đã chạy thử: ${passed}/${testCases.length} test đạt.`);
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
}


async function loadAssignmentsForIDE() {
  assignmentsLoadError = null;
  try {
    loadedAssignments = await fetchAssignments();
  } catch (error) {
    loadedAssignments = [];
    assignmentsLoadError = error;
  }
  restoreSession();
  if (loadedAssignments.length && !state.selectedAssignmentId) {
    state.selectedAssignmentId = loadedAssignments[0].id;
    state.ideCode = loadCodeDraft(
      getCurrentUserDraftKey(),
      state.selectedAssignmentId,
      loadedAssignments[0].starterCode || "",
    );
    saveSession();
  }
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
      if (e.target.closest("[data-async-retry]")) {
        loadAssignmentsForIDE().then(() => {
          hydrateAll();
        });
        return;
      }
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

  const notesStateEl = document.getElementById("ide-notes-state");
  if (notesStateEl) {
    notesStateEl.addEventListener("click", (e) => {
      if (e.target.closest("[data-async-retry]")) {
        loadUserNote();
      }
    });
  }

  codeEditor.onDidChangeModelContent(() => {
    if (isSyncingNoteModel) return;
    const content = codeEditor.getValue();
    if (state.ideActiveFile === "solution") {
      state.ideCode = content;
      saveCodeDraft(getCurrentUserDraftKey(), state.selectedAssignmentId, content);
    } else if (state.ideActiveFile === "notes") {
      if (!userNoteState.loaded) return;
      userNoteState.content = content;
      clearTimeout(noteSaveTimer);
      noteSaveTimer = setTimeout(() => {
        persistUserNote(content);
      }, 450);
    }
    saveSession();
    updateEditorStats();
  });

  codeEditor.onDidPaste(({ range }) => {
    if (state.ideActiveFile !== "solution") return;
    if (codeEditor.getModel().getValueInRange(range).length <= 60) return;

    Object.assign(state, applyPasteWarning(state));
    saveSession();
    showToast("⚠️ Cảnh báo: Phát hiện dán đoạn code lớn!");
    const warningBanner = document.getElementById("paste-warning-banner");
    if (warningBanner) {
      warningBanner.classList.remove("d-none");
    }
  });

  const hideWarnBtn = document.getElementById("btn-hide-paste-warning");
  if (hideWarnBtn) {
    hideWarnBtn.addEventListener("click", () => {
      Object.assign(state, dismissPasteBanner(state));
      saveSession();
      renderEditorArea();
    });
  }

  const checkBtn = document.getElementById("btn-check-syntax");
  if (checkBtn) checkBtn.addEventListener("click", checkSyntaxBeforeRun);

  const runBtn = document.getElementById("btn-run-tests");
  if (runBtn) runBtn.addEventListener("click", () => executeCode(true));
  const runCodeBtn = document.getElementById("btn-run-code");
  if (runCodeBtn) runCodeBtn.addEventListener("click", () => executeCode(false));
  const submitBtn = document.getElementById("btn-submit-code") || document.getElementById("btn-submit-tests");
  if (submitBtn) submitBtn.addEventListener("click", () => executeCode(true, true));
}

async function boot() {
  if (!requireRole(["student"])) return;
  renderNavbar("student", "student-code-editor.html");
  initLayout();
  await ensureUsersLoaded();
  await loadAssignmentsForIDE();
  const editorStatus = document.getElementById("editor-status");
  try {
    monaco = await loadMonaco();
  } catch (error) {
    console.error("Không tải được Monaco Editor.", error);
    editorStatus.textContent = "Không tải được trình soạn thảo. Hãy thử tải lại trang.";
    safeCreateIcons();
    return;
  }
  editorStatus.hidden = true;
  initEditor();
  hydrateAll();
  refreshSubmissionCount();
  bindEvents();
  loadUserNote();
  safeCreateIcons();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
