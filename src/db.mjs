// SQLite có sẵn trong Node (node:sqlite) -> không cần npm install.
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { hashPassword, validatePassword, verifyPassword } from './auth.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

export const dbFile = process.env.DB_FILE
  ? path.resolve(process.env.DB_FILE)
  : path.join(root, 'data', 'app.db');

// Bảo mật #2: Không cho phép đặt DB trong thư mục web public/
if (dbFile === publicDir || dbFile.startsWith(publicDir + path.sep)) {
  throw new Error('DB_FILE không được phép nằm trong thư mục web public/.');
}

fs.mkdirSync(path.dirname(dbFile), { recursive: true, mode: 0o700 });

export const db = new DatabaseSync(dbFile);
export const now = () => new Date().toISOString();

function lockDownDbPermissions() {
  const dir = path.dirname(dbFile);
  try { fs.chmodSync(dir, 0o700); } catch { /* ignore on unsupported FS */ }
  for (const suffix of ['', '-wal', '-shm']) {
    const target = dbFile + suffix;
    if (fs.existsSync(target)) {
      try { fs.chmodSync(target, 0o600); } catch { /* ignore on unsupported FS */ }
    }
  }
}

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name     TEXT NOT NULL DEFAULT '',
    role          TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','teacher','admin')),
    status        TEXT NOT NULL DEFAULT 'active'  CHECK (status IN ('active','pending','locked')),
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

  CREATE TABLE IF NOT EXISTS courses (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT NOT NULL,
    description   TEXT NOT NULL DEFAULT '',
    level         TEXT NOT NULL DEFAULT 'beginner' CHECK (level IN ('beginner','intermediate','advanced')),
    teacher_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    course_id  INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    progress   INTEGER NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
    created_at TEXT NOT NULL,
    PRIMARY KEY (course_id, user_id)
  );

  -- Bài nộp: máy chủ chấm lại rồi lưu điểm, giảng viên xem được lịch sử.
  CREATE TABLE IF NOT EXISTS submissions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    page_id      TEXT NOT NULL,
    code         TEXT NOT NULL,
    score        INTEGER NOT NULL DEFAULT 0 CHECK (score BETWEEN 0 AND 100),
    passed       INTEGER NOT NULL DEFAULT 0,
    total        INTEGER NOT NULL DEFAULT 0,
    status       TEXT NOT NULL DEFAULT 'graded' CHECK (status IN ('graded','timeout','error')),
    error        TEXT,
    results_json TEXT NOT NULL DEFAULT '[]',
    created_at   TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_submissions_user ON submissions(user_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_submissions_page ON submissions(page_id, created_at);

  -- Nhận xét của giảng viên cho từng bài nộp, học sinh xem lại được.
  CREATE TABLE IF NOT EXISTS submission_feedback (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id INTEGER NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
    teacher_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    comment       TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_feedback_submission ON submission_feedback(submission_id, created_at);

  -- Kho bài tập lập trình Python cơ bản.
  CREATE TABLE IF NOT EXISTS problems (
    id           TEXT PRIMARY KEY,
    title        TEXT NOT NULL,
    topic        TEXT NOT NULL,
    difficulty   TEXT NOT NULL DEFAULT 'Dễ' CHECK (difficulty IN ('Dễ','Trung bình','Khó')),
    language     TEXT NOT NULL DEFAULT 'python' CHECK (language IN ('python')),
    fn_name      TEXT NOT NULL DEFAULT 'solve',
    statement    TEXT NOT NULL,
    starter_code TEXT NOT NULL DEFAULT '',
    sample_io    TEXT NOT NULL DEFAULT '',
    tests_json   TEXT NOT NULL DEFAULT '[]',
    is_public    INTEGER NOT NULL DEFAULT 1,
    created_at   TEXT NOT NULL
  );

  -- Góp ý chủ đề từ khách / người học.
  CREATE TABLE IF NOT EXISTS topic_feedback (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_name  TEXT NOT NULL,
    description TEXT NOT NULL,
    author_name TEXT NOT NULL DEFAULT 'Khách tham quan',
    status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','reviewed','planned')),
    created_at  TEXT NOT NULL
  );

  -- Cấu hình hệ thống (ngôn ngữ mặc định, chủ đề, độ khó, trang chủ).
  CREATE TABLE IF NOT EXISTS system_config (
    key        TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
`);

lockDownDbPermissions();

function generateStrongPassword() {
  return randomBytes(14).toString('base64url') + 'A9!';
}

// Bảo mật #1: Không dùng mật khẩu admin mặc định cố định và không ghi trong README.
const hasAdmin = db.prepare(`SELECT id, email, password_hash FROM users WHERE role = 'admin' LIMIT 1`).get();
if (!hasAdmin) {
  const email = (process.env.ADMIN_EMAIL || 'admin@codeskill.local').trim().toLowerCase();
  const envPass = String(process.env.ADMIN_PASSWORD || '').trim();
  let password;
  if (envPass) {
    validatePassword(envPass);
    password = envPass;
  } else {
    password = generateStrongPassword();
  }
  db.prepare(
    `INSERT INTO users (email, password_hash, full_name, role, status, created_at)
     VALUES (?, ?, ?, 'admin', 'active', ?)`,
  ).run(email, await hashPassword(password), 'Quản trị viên', now());
  console.log(`[seed] Đã tạo tài khoản admin (${email}). Thiết lập ADMIN_PASSWORD trong .env hoặc đổi mật khẩu khi kích hoạt đăng nhập.`);
} else {
  // Nếu DB cũ còn dùng mật khẩu mẫu yếu đã từng công khai, tự động xoay vòng ngay.
  const legacyDefault = ['Admin', '@', '123456'].join('');
  if (await verifyPassword(legacyDefault, hasAdmin.password_hash)) {
    const replacement = String(process.env.ADMIN_PASSWORD || '').trim() || generateStrongPassword();
    db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(await hashPassword(replacement), hasAdmin.id);
    db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(hasAdmin.id);
    console.log(`[security] Đã thay thế mật khẩu admin mặc định cũ cho ${hasAdmin.email}.`);
  }
}

// Seed cấu hình hệ thống mặc định (Python cơ bản làm trọng tâm).
const defaultConfig = {
  primaryLanguage: 'python',
  allowedLanguages: ['python'],
  topics: ['Biến & Kiểu dữ liệu', 'Câu lệnh điều kiện', 'Vòng lặp for / while', 'Hàm (def)', 'Danh sách (List) & Chuỗi'],
  difficulties: ['Dễ', 'Trung bình', 'Khó'],
  pythonTimeoutMs: 1000,
  allowGuestPreview: true,
};
db.prepare(
  `INSERT OR IGNORE INTO system_config (key, value_json, updated_at) VALUES ('platform', ?, ?)`,
).run(JSON.stringify(defaultConfig), now());

// Seed bài tập Python cơ bản.
const seedProblems = [
  {
    id: 'py1',
    title: 'Tính tổng các số chẵn từ 1 đến N',
    topic: 'Vòng lặp for / while',
    difficulty: 'Dễ',
    language: 'python',
    fn_name: 'solve',
    statement: 'Viết hàm solve(n) nhận vào số nguyên dương n và trả về tổng các số nguyên dương chẵn nhỏ hơn hoặc bằng n.',
    starter_code: 'def solve(n):\n    tong = 0\n    for i in range(2, n + 1, 2):\n        tong += i\n    return tong\n\nprint(solve(10))',
    sample_io: 'solve(10) -> 30',
    tests: [
      { name: 'n = 10', args: [10], expected: 30, visible: true },
      { name: 'n = 5', args: [5], expected: 6, visible: true },
      { name: 'n = 1', args: [1], expected: 0, visible: true },
      { name: 'n = 100', args: [100], expected: 2550, visible: false },
    ],
    is_public: 1,
  },
  {
    id: 'py2',
    title: 'Tổng các số chẵn trong danh sách',
    topic: 'Danh sách (List) & Chuỗi',
    difficulty: 'Dễ',
    language: 'python',
    fn_name: 'sum_even',
    statement: 'Viết hàm sum_even(nums) nhận vào một list số nguyên và trả về tổng các số chẵn trong list (trả về 0 nếu không có).',
    starter_code: 'def sum_even(nums):\n    tong = 0\n    for so in nums:\n        if so % 2 == 0:\n            tong += so\n    return tong\n\nprint(sum_even([1, 2, 3, 4, 5]))',
    sample_io: 'sum_even([1, 2, 3, 4, 5]) -> 6',
    tests: [
      { name: 'Danh sách cơ bản', args: [[1, 2, 3, 4, 5]], expected: 6, visible: true },
      { name: 'Danh sách rỗng', args: [[]], expected: 0, visible: true },
      { name: 'Có số âm', args: [[-2, 7, 8, 10]], expected: 16, visible: true },
      { name: 'Trường hợp biên', args: [[0, -4, 5]], expected: -4, visible: false },
    ],
    is_public: 1,
  },
  {
    id: 'py3',
    title: 'Kiểm tra số nguyên tố',
    topic: 'Hàm (def)',
    difficulty: 'Trung bình',
    language: 'python',
    fn_name: 'is_prime',
    statement: 'Viết hàm is_prime(n) trả về True nếu n là số nguyên tố, ngược lại trả về False.',
    starter_code: 'def is_prime(n):\n    if n < 2:\n        return False\n    i = 2\n    while i * i <= n:\n        if n % i == 0:\n            return False\n        i += 1\n    return True\n\nprint(is_prime(17))',
    sample_io: 'is_prime(17) -> True',
    tests: [
      { name: 'n = 17', args: [17], expected: true, visible: true },
      { name: 'n = 1', args: [1], expected: false, visible: true },
      { name: 'n = 9', args: [9], expected: false, visible: true },
      { name: 'n = 2', args: [2], expected: true, visible: false },
    ],
    is_public: 1,
  },
  {
    id: 'py4',
    title: 'Tìm số lớn thứ hai trong danh sách',
    topic: 'Danh sách (List) & Chuỗi',
    difficulty: 'Khó',
    language: 'python',
    fn_name: 'second_max',
    statement: 'Viết hàm second_max(nums) trả về giá trị lớn thứ hai khác giá trị lớn nhất trong list. Nếu không tồn tại, trả về -1.',
    starter_code: 'def second_max(nums):\n    unique = sorted(set(nums), reverse=True)\n    if len(unique) < 2:\n        return -1\n    return unique[1]\n\nprint(second_max([5, 9, 2, 9, 7]))',
    sample_io: 'second_max([5, 9, 2, 9, 7]) -> 7',
    tests: [
      { name: 'Danh sách có lặp', args: [[5, 9, 2, 9, 7]], expected: 7, visible: true },
      { name: 'Tất cả bằng nhau', args: [[3, 3, 3]], expected: -1, visible: true },
      { name: 'Một phần tử', args: [[10]], expected: -1, visible: false },
    ],
    is_public: 0,
  },
];

const insertProblem = db.prepare(
  `INSERT OR IGNORE INTO problems
   (id, title, topic, difficulty, language, fn_name, statement, starter_code, sample_io, tests_json, is_public, created_at)
   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
);
for (const p of seedProblems) {
  insertProblem.run(
    p.id,
    p.title,
    p.topic,
    p.difficulty,
    p.language,
    p.fn_name,
    p.statement,
    p.starter_code,
    p.sample_io,
    JSON.stringify(p.tests),
    p.is_public,
    now(),
  );
}

// Dọn dữ liệu C++ còn lại từ phiên bản cũ: hệ thống chỉ còn bài tập Python.
db.prepare(`DELETE FROM problems WHERE language <> 'python'`).run();

db.prepare(
  `UPDATE system_config
      SET value_json = json_set(value_json, '$.primaryLanguage', 'python', '$.allowedLanguages', json('["python"]'))
    WHERE key = 'platform'`,
).run();

lockDownDbPermissions();
