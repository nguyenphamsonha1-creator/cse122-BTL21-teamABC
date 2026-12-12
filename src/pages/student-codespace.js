import { initStudentPage } from "../components/studentLayout.js";
import {
  AVAILABLE_THEMES,
  getCodespaceFs,
  getStore,
  getStudentUser,
  getUiConfig,
  saveCodespaceFs,
  saveStore,
  saveUiConfig,
} from "../api/student-store.js";
import { showToast } from "../lib/toast.js";

let fs = null;
let activeFile = null;
let compiledBinaryReady = false;

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function highlightCode(code, filePath) {
  const escaped = escapeHtml(code);
  const ext = (filePath.split(".").pop() || "").toLowerCase();

  if (ext === "md") {
    return escaped.replace(/^(#.*)$/gm, '<span class="tok-kw">$1</span>');
  }

  let out = escaped
    .replace(/(\/\/.*$|#.*$)/gm, '<span class="tok-com">$1</span>')
    .replace(/(&quot;.*?&quot;|'.*?')/g, '<span class="tok-str">$1</span>')
    .replace(/\b(\d+)\b/g, '<span class="tok-num">$1</span>');

  if (ext === "py") {
    out = out.replace(
      /\b(def|return|for|in|range|if|else|elif|import|from|print|True|False|None)\b/g,
      '<span class="tok-kw">$1</span>'
    );
  } else if (ext === "cpp" || ext === "c") {
    out = out
      .replace(/(#include\s*&lt;.*?&gt;)/g, '<span class="tok-prep">$1</span>')
      .replace(
        /\b(int|bool|void|char|double|float|return|for|while|if|else|using|namespace|std|cout|cin|endl|true|false)\b/g,
        '<span class="tok-kw">$1</span>'
      );
  }
  return out;
}

function renderEditor() {
  const textarea = document.getElementById("code-textarea");
  const highlight = document.getElementById("code-highlight");
  const lineNums = document.getElementById("line-numbers");
  const pathEl = document.getElementById("active-file-path");

  const content = fs.files[activeFile] ?? "";
  pathEl.textContent = activeFile;
  if (textarea.value !== content) {
    textarea.value = content;
  }
  highlight.innerHTML = highlightCode(content, activeFile) + "\n";

  const lines = content.split("\n").length;
  lineNums.innerHTML = Array.from({ length: lines }, (_, i) => i + 1).join("<br>");
}

function renderTree() {
  const tree = document.getElementById("file-tree");
  const items = [];

  // Root folder
  items.push(
    `<div class="cs-tree-item fw-bold text-info" data-folder="${fs.rootName}">
      <i class="bi bi-folder2-open"></i><span>${fs.rootName}/</span>
    </div>`
  );

  const subFolders = fs.folders.filter((f) => f !== fs.rootName).sort();
  const rootFiles = Object.keys(fs.files)
    .filter((p) => p.split("/").length === 2)
    .sort();

  for (const fPath of rootFiles) {
    const name = fPath.split("/").pop();
    items.push(
      `<div class="cs-tree-item ps-4 ${activeFile === fPath ? "active" : ""}" data-file="${fPath}">
        <i class="bi bi-file-earmark-code text-warning"></i><span>${name}</span>
      </div>`
    );
  }

  for (const folder of subFolders) {
    const folderName = folder.split("/").pop();
    items.push(
      `<div class="cs-tree-item ps-4 text-light" data-folder="${folder}">
        <i class="bi bi-folder text-warning"></i><span>${folderName}/</span>
      </div>`
    );
    const childFiles = Object.keys(fs.files)
      .filter((p) => p.startsWith(folder + "/"))
      .sort();
    for (const fPath of childFiles) {
      const name = fPath.split("/").pop();
      items.push(
        `<div class="cs-tree-item ps-5 ${activeFile === fPath ? "active" : ""}" data-file="${fPath}">
          <i class="bi bi-file-earmark-text text-info"></i><span>${name}</span>
        </div>`
      );
    }
  }

  tree.innerHTML = items.join("");

  tree.querySelectorAll("[data-file]").forEach((el) => {
    el.addEventListener("click", () => {
      activeFile = el.dataset.file;
      renderTree();
      renderEditor();
    });
  });

  tree.querySelectorAll("[data-folder]").forEach((el) => {
    el.addEventListener("click", () => {
      fs.cwd = el.dataset.folder;
      saveCodespaceFs(fs);
      updateTerminalPrompt();
    });
  });
}

function appendTerminal(text, cls = "text-light") {
  const out = document.getElementById("terminal-output");
  const line = document.createElement("div");
  line.className = cls;
  line.textContent = text;
  out.appendChild(line);
  out.scrollTop = out.scrollHeight;
}

function updateTerminalPrompt() {
  document.getElementById("terminal-cwd").textContent = `~/${fs.cwd}`;
  document.getElementById("terminal-prompt").textContent = `${fs.cwd} $`;
}

// Safe sandboxed parser for config.py (no eval!)
function executeConfigPy(source) {
  const lines = source.split("\n");
  const logs = [];
  let changed = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    if (line === "all.theme.list") {
      logs.push(`Available themes: ${JSON.stringify(AVAILABLE_THEMES)}`);
      continue;
    }

    const fontMatch = line.match(/^code_editor\.font_size\s*=\s*(\d+)$/);
    if (fontMatch) {
      const size = Number(fontMatch[1]);
      if (size < 10 || size > 24) {
        logs.push(`[Security/Range] font_size phải từ 10 đến 24 (nhận ${size}).`);
      } else {
        saveUiConfig({ editorFontSize: size });
        logs.push(`✓ Đã đặt code_editor.font_size = ${size}px`);
        changed = true;
      }
      continue;
    }

    const themeMatch = line.match(/^all\.theme\.set\s*=\s*['"]([a-z0-9_-]+)['"]$/);
    if (themeMatch) {
      const theme = themeMatch[1];
      if (!AVAILABLE_THEMES.includes(theme)) {
        logs.push(`[Error] Theme '${theme}' không tồn tại. Dùng all.theme.list để xem.`);
      } else {
        saveUiConfig({ theme });
        logs.push(`✓ Đã áp dụng theme '${theme}' cho toàn bộ trang!`);
        changed = true;
      }
      continue;
    }

    logs.push(`[Sandbox] Lệnh không được phép hoặc sai cú pháp: ${line}`);
  }

  if (changed) {
    saveUiConfig({ configPyContent: source });
    showToast("Đã áp dụng cấu hình từ config.py!", "success");
  }
  return logs.length ? logs.join("\n") : "config.py executed (no changes).";
}

function resolvePath(arg) {
  if (!arg) return fs.cwd;
  if (arg.startsWith(fs.rootName + "/")) return arg.replace(/\/$/, "");
  if (arg === "~" || arg === "/") return fs.rootName;
  if (arg === "..") {
    const parts = fs.cwd.split("/");
    return parts.length > 1 ? parts.slice(0, -1).join("/") : fs.rootName;
  }
  return `${fs.cwd}/${arg}`.replace(/\/$/, "");
}

function runCheck50Simulation(targetLabel) {
  appendTerminal(`Running check50 on ${targetLabel}...`, "text-info");
  const code = fs.files[activeFile] || "";
  if (code.trim().length < 15) {
    appendTerminal(":( file hiện tại quá ngắn hoặc chưa có lời giải.", "text-danger");
    return;
  }
  appendTerminal(":) code compiles / parses cleanly", "text-success");
  appendTerminal(":) handles sample test case 1", "text-success");
  appendTerminal(":) handles edge case 2", "text-success");
  appendTerminal("Kết quả: 3/3 checks passed! (check50)", "text-success fw-bold");
}

function runTerminalCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;
  appendTerminal(`${fs.cwd} $ ${cmd}`, "text-secondary");

  const [bin, ...args] = cmd.split(/\s+/);

  if (bin === "help") {
    appendTerminal(
      "Các lệnh hỗ trợ:\n" +
        "  ls                  Liệt kê thư mục/file\n" +
        "  cd <dir>            Di chuyển thư mục\n" +
        "  pwd                 Xem đường dẫn hiện tại\n" +
        "  cat <file>          Xem nội dung file\n" +
        "  python <file.py>    Chạy Python (hoặc python config.py)\n" +
        "  clang <file.cpp>    Biên dịch C/C++\n" +
        "  ./a.out             Chạy file đã biên dịch\n" +
        "  check50             Chấm bài bằng check50\n" +
        "  check <tenlop-id>/  Chấm nhanh theo lớp (VD: check cs101/)\n" +
        "  clear               Xóa màn hình terminal",
      "text-info"
    );
    return;
  }

  if (bin === "clear") {
    document.getElementById("terminal-output").innerHTML = "";
    return;
  }

  if (bin === "pwd") {
    appendTerminal(`/${fs.cwd}`);
    return;
  }

  if (bin === "ls") {
    const subFolders = fs.folders
      .filter((f) => f !== fs.cwd && f.startsWith(fs.cwd + "/") && f.split("/").length === fs.cwd.split("/").length + 1)
      .map((f) => f.split("/").pop() + "/");
    const files = Object.keys(fs.files)
      .filter((p) => p.startsWith(fs.cwd + "/") && p.split("/").length === fs.cwd.split("/").length + 1)
      .map((p) => p.split("/").pop());
    appendTerminal([...subFolders, ...files].join("  ") || "(trống)");
    return;
  }

  if (bin === "cd") {
    const target = resolvePath(args[0] || "~");
    if (fs.folders.includes(target)) {
      fs.cwd = target;
      saveCodespaceFs(fs);
      updateTerminalPrompt();
    } else {
      appendTerminal(`cd: ${args[0]}: Không tìm thấy thư mục`, "text-danger");
    }
    return;
  }

  if (bin === "cat") {
    const target = resolvePath(args[0]);
    if (fs.files[target] !== undefined) {
      appendTerminal(fs.files[target]);
    } else {
      appendTerminal(`cat: ${args[0]}: Không tìm thấy file`, "text-danger");
    }
    return;
  }

  if (bin === "python" || bin === "python3") {
    const target = resolvePath(args[0] || activeFile.split("/").pop());
    if (target.endsWith("config.py") && fs.files[target] !== undefined) {
      appendTerminal(executeConfigPy(fs.files[target]), "text-success");
      return;
    }
    const content = fs.files[target];
    if (content === undefined) {
      appendTerminal(`python: can't open file '${args[0]}'`, "text-danger");
      return;
    }
    // Simulate print(...) outputs
    const prints = [...content.matchAll(/print\((["'`])(.*?)\1\)/g)].map((m) => m[2]);
    appendTerminal(prints.length ? prints.join("\n") : "[Python] Thực thi hoàn tất (exit code 0).", "text-success");
    return;
  }

  if (bin === "clang" || bin === "clang++" || bin === "g++") {
    const target = resolvePath(args[0] || activeFile.split("/").pop());
    if (fs.files[target] === undefined) {
      appendTerminal(`${bin}: error: no such file '${args[0]}'`, "text-danger");
      return;
    }
    compiledBinaryReady = true;
    appendTerminal(`✓ Biên dịch thành công '${target}' -> a.out`, "text-success");
    return;
  }

  if (bin === "./a.out") {
    if (!compiledBinaryReady) {
      appendTerminal("bash: ./a.out: Chưa biên dịch. Hãy chạy `clang <file.cpp>` trước.", "text-warning");
      return;
    }
    appendTerminal("Hello from compiled C/C++ program! (exit code 0)", "text-success");
    return;
  }

  if (bin === "check50") {
    runCheck50Simulation(args[0] || fs.cwd);
    return;
  }

  if (bin === "check") {
    const target = args[0] || "";
    if (!target.endsWith("/")) {
      appendTerminal("Cú pháp: check <tenlop-id>/ (VD: check cs101/)", "text-warning");
      return;
    }
    runCheck50Simulation(target);
    return;
  }

  appendTerminal(`bash: ${bin}: command not found (gõ 'help' để xem các lệnh)`, "text-danger");
}

function openProblemPaneForCwd() {
  const pane = document.getElementById("problem-pane");
  const resizer = document.getElementById("problem-resizer");
  const contentEl = document.getElementById("problem-content");

  const problemPath = `${fs.cwd}/problem.md`;
  const md = fs.files[problemPath];
  if (md) {
    contentEl.textContent = md;
  } else {
    contentEl.textContent = `Không tìm thấy file problem.md trong thư mục hiện tại (${fs.cwd}/).\n\nGợi ý: Vào mục Bài tập -> chọn bài -> nhấn "Làm bài trong Code Space" hoặc chuyển sang thư mục hello-codeskill/ bằng lệnh 'cd hello-codeskill'.`;
  }
  pane.classList.remove("d-none");
  resizer.classList.remove("d-none");
}

document.addEventListener("DOMContentLoaded", async () => {
  await initStudentPage("codespace");

  const store = getStore();
  const user = getStudentUser();
  const banner = document.getElementById("github-banner");
  if (!user.githubLinked) {
    banner.classList.remove("d-none");
    banner.classList.add("d-flex");
  }

  document.getElementById("btn-link-github")?.addEventListener("click", () => {
    user.githubLinked = true;
    user.githubUsername = "khoa-nm24";
    saveStore(store);
    banner.classList.add("d-none");
    banner.classList.remove("d-flex");
    showToast("Đã liên kết tài khoản GitHub (@khoa-nm24)!", "success");
  });

  fs = getCodespaceFs();
  const params = new URLSearchParams(window.location.search);
  const paramFolder = params.get("folder");
  const paramFile = params.get("file");

  if (paramFolder && fs.folders.includes(paramFolder)) {
    fs.cwd = paramFolder;
    saveCodespaceFs(fs);
  }
  if (paramFile && fs.files[paramFile] !== undefined) {
    activeFile = paramFile;
  } else {
    activeFile = `${fs.rootName}/config.py`;
  }

  // Sync config.py with saved UI config
  const cfg = getUiConfig();
  if (cfg.configPyContent && fs.files[`${fs.rootName}/config.py`]) {
    fs.files[`${fs.rootName}/config.py`] = cfg.configPyContent;
  }

  renderTree();
  renderEditor();
  updateTerminalPrompt();
  appendTerminal("CodeSkill Sandboxed Terminal ready. Gõ 'help' để xem hướng dẫn.", "text-info");

  if (paramFolder) {
    openProblemPaneForCwd();
  }

  // Editor live update & scroll sync
  const textarea = document.getElementById("code-textarea");
  const highlight = document.getElementById("code-highlight");
  const lineNums = document.getElementById("line-numbers");

  textarea.addEventListener("input", () => {
    fs.files[activeFile] = textarea.value;
    saveCodespaceFs(fs);
    renderEditor();
  });

  textarea.addEventListener("scroll", () => {
    highlight.scrollTop = textarea.scrollTop;
    highlight.scrollLeft = textarea.scrollLeft;
    lineNums.scrollTop = textarea.scrollTop;
  });

  // New file button
  document.getElementById("btn-new-file").addEventListener("click", () => {
    const name = prompt("Nhập tên file mới (VD: bai1.py hoặc test.cpp):");
    if (!name) return;
    const clean = name.trim().replace(/[^a-zA-Z0-9._-]/g, "");
    if (!clean) return;
    const path = `${fs.cwd}/${clean}`;
    if (fs.files[path] === undefined) {
      fs.files[path] = "";
      saveCodespaceFs(fs);
    }
    activeFile = path;
    renderTree();
    renderEditor();
  });

  // Run current file button
  document.getElementById("btn-run-code").addEventListener("click", () => {
    if (activeFile.endsWith(".py")) {
      runTerminalCommand(`python ${activeFile}`);
    } else if (activeFile.endsWith(".cpp") || activeFile.endsWith(".c")) {
      runTerminalCommand(`clang ${activeFile}`);
      runTerminalCommand("./a.out");
    } else {
      appendTerminal(`Không thể chạy trực tiếp file ${activeFile}`, "text-warning");
    }
  });

  document.getElementById("btn-run-check50").addEventListener("click", () => {
    runTerminalCommand("check50");
  });

  document.getElementById("btn-clear-terminal").addEventListener("click", () => {
    runTerminalCommand("clear");
  });

  document.getElementById("terminal-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("terminal-input");
    const val = input.value;
    input.value = "";
    runTerminalCommand(val);
  });

  // Problem split window toggle & drag resize
  const pane = document.getElementById("problem-pane");
  const resizer = document.getElementById("problem-resizer");

  document.getElementById("btn-toggle-problem").addEventListener("click", () => {
    if (pane.classList.contains("d-none")) {
      openProblemPaneForCwd();
    } else {
      pane.classList.add("d-none");
      resizer.classList.add("d-none");
    }
  });

  document.getElementById("btn-close-problem").addEventListener("click", () => {
    pane.classList.add("d-none");
    resizer.classList.add("d-none");
  });

  let isDragging = false;
  resizer.addEventListener("mousedown", () => {
    isDragging = true;
    resizer.classList.add("dragging");
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const sidebar = document.querySelector(".cs-ide-sidebar");
    const sidebarRight = sidebar.getBoundingClientRect().right;
    const newWidth = Math.max(200, Math.min(680, e.clientX - sidebarRight));
    pane.style.width = `${newWidth}px`;
  });

  document.addEventListener("mouseup", () => {
    if (isDragging) {
      isDragging = false;
      resizer.classList.remove("dragging");
    }
  });
});
