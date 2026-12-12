import seedDb from "../mocks/db.json" with { type: "json" };

const STORE_KEY = "codeskill_student_demo_v1";
const CONFIG_KEY = "codeskill_ui_config_v1";
const FS_KEY = "codeskill_codespace_fs_v1";

export const AVAILABLE_THEMES = ["default", "blossom", "midnight", "forest"];

const DEFAULT_CONFIG = {
  theme: "default",
  editorFontSize: 14,
  configPyContent: `# config.py — Neovim-style UI customization API
# Thay đổi và nhấn "Chạy config.py" hoặc gõ "python config.py" trong terminal

code_editor.font_size = 14
# all.theme.list -> ['default', 'blossom', 'midnight', 'forest']
all.theme.set = 'default'
`,
};

function buildDefaultFs(studentName) {
  const rootName = (studentName || "nguyen_minh_khoa")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

  return {
    rootName,
    cwd: rootName,
    folders: [rootName, `${rootName}/cs101`, `${rootName}/hello-codeskill`],
    files: {
      [`${rootName}/config.py`]: DEFAULT_CONFIG.configPyContent,
      [`${rootName}/hello-codeskill/problem.md`]:
        "# Làm quen Code Space & Check50\n\nIn ra dòng chữ `Hello, CodeSkill!` bằng Python.\n\nVí dụ:\n```python\nprint(\"Hello, CodeSkill!\")\n```\n",
      [`${rootName}/hello-codeskill/main.py`]: "print(\"Hello, CodeSkill!\")\n",
      [`${rootName}/cs101/hello.cpp`]:
        "#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << \"Hello CS101!\" << endl;\n    return 0;\n}\n",
    },
  };
}

export function getStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const fresh = structuredClone(seedDb);
  localStorage.setItem(STORE_KEY, JSON.stringify(fresh));
  return fresh;
}

export function saveStore(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

export function resetDemoStore() {
  localStorage.removeItem(STORE_KEY);
  localStorage.removeItem(FS_KEY);
  localStorage.removeItem(CONFIG_KEY);
  applyUiConfig(DEFAULT_CONFIG);
  return getStore();
}

export function getStudentUser() {
  const store = getStore();
  return store.users.find((u) => u.role === "student") || store.users[0];
}

export function getUnreadAnnouncementCount() {
  const store = getStore();
  const enrolledIds = new Set(store.classes.filter((c) => c.enrolled).map((c) => c.id));
  return store.announcements.filter(
    (a) => !a.read && (a.category === "school" || enrolledIds.has(a.classId))
  ).length;
}

export function getUiConfig() {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {}
  return { ...DEFAULT_CONFIG };
}

export function saveUiConfig(partial) {
  const next = { ...getUiConfig(), ...partial };
  localStorage.setItem(CONFIG_KEY, JSON.stringify(next));
  applyUiConfig(next);
  return next;
}

export function applyUiConfig(cfg = getUiConfig()) {
  if (typeof document === "undefined") return;
  if (cfg.theme && cfg.theme !== "default") {
    document.body.setAttribute("data-theme", cfg.theme);
  } else {
    document.body.removeAttribute("data-theme");
  }
  const size = Math.min(24, Math.max(10, Number(cfg.editorFontSize) || 14));
  document.documentElement.style.setProperty("--cs-editor-font-size", `${size}px`);
}

export function getCodespaceFs() {
  const user = getStudentUser();
  try {
    const raw = localStorage.getItem(FS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const fs = buildDefaultFs(user.name);
  localStorage.setItem(FS_KEY, JSON.stringify(fs));
  return fs;
}

export function saveCodespaceFs(fs) {
  localStorage.setItem(FS_KEY, JSON.stringify(fs));
}

export function createExerciseFolderInCodespace(assignment) {
  const fs = getCodespaceFs();
  const folderPath = `${fs.rootName}/${assignment.name}`;
  if (!fs.folders.includes(folderPath)) {
    fs.folders.push(folderPath);
  }
  const ext = assignment.language === "cpp" ? "cpp" : "py";
  const problemMdPath = `${folderPath}/problem.md`;
  const codePath = `${folderPath}/main.${ext}`;

  fs.files[problemMdPath] =
    `# ${assignment.title}\n\n` +
    `- **Lớp:** ${assignment.className}\n` +
    `- **Độ khó:** ${assignment.difficulty}\n` +
    `- **Hạn nộp:** ${assignment.deadline}\n\n` +
    `## Đề bài\n${assignment.description}\n\n` +
    `## Test mẫu\n` +
    assignment.testCases.map((t, i) => `${i + 1}. Input: \`${t.input}\` -> Expected: \`${t.expected}\``).join("\n") +
    `\n`;

  if (!fs.files[codePath]) {
    fs.files[codePath] = assignment.starterCode || "";
  }
  fs.cwd = folderPath;
  saveCodespaceFs(fs);
  return { folderPath, codePath, problemMdPath };
}
