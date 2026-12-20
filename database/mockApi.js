/**
 * CodeskillDB — Mock API sử dụng LocalStorage + db.json
 * Tự động nạp dữ liệu mẫu từ db.json vào LocalStorage ở lần chạy đầu tiên.
 */

const STORAGE_KEY = 'codeskill_db';

const PRIMARY_KEYS = {
  Users: 'UserID',
  InstructorGroups: 'GroupID',
  InstructorGroupMembers: ['GroupID', 'UserID'],
  Courses: 'CourseID',
  Chapters: 'ChapterID',
  CoursePages: 'PageID',
  Enrollments: 'EnrollmentID',
  Exercises: 'ExerciseID',
  TestCases: 'TestCaseID',
  Submissions: 'SubmissionID',
  Reviews: 'ReviewID',
};

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

async function loadSeedData(dbJsonUrl = './db.json') {
  const res = await fetch(dbJsonUrl);
  if (!res.ok) {
    throw new Error(`Không thể tải ${dbJsonUrl}: ${res.status}`);
  }
  return res.json();
}

export async function initDatabase(dbJsonUrl = './db.json') {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) {
    return JSON.parse(existing);
  }
  const seed = await loadSeedData(dbJsonUrl);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

export async function resetDatabase(dbJsonUrl = './db.json') {
  const seed = await loadSeedData(dbJsonUrl);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function readDB() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    throw new Error('Database chưa được khởi tạo. Hãy gọi initDatabase() trước.');
  }
  return JSON.parse(raw);
}

function writeDB(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function matchRecord(record, pk, id) {
  if (Array.isArray(pk)) {
    return pk.every((k) => String(record[k]) === String(id[k]));
  }
  return String(record[pk]) === String(id);
}

export const mockApi = {
  async getAll(table, filter = null) {
    await delay();
    const db = readDB();
    const rows = db[table] || [];
    if (!filter) return [...rows];
    return rows.filter((row) =>
      Object.entries(filter).every(([k, v]) => row[k] === v)
    );
  },

  async getById(table, id) {
    await delay();
    const db = readDB();
    const pk = PRIMARY_KEYS[table];
    const rows = db[table] || [];
    return rows.find((row) => matchRecord(row, pk, id)) || null;
  },

  async create(table, payload) {
    await delay();
    const db = readDB();
    const rows = db[table] || [];
    const pk = PRIMARY_KEYS[table];

    const newItem = { ...payload };
    if (!Array.isArray(pk) && newItem[pk] == null) {
      const maxId = rows.reduce((max, r) => Math.max(max, Number(r[pk]) || 0), 0);
      newItem[pk] = maxId + 1;
    }

    rows.push(newItem);
    db[table] = rows;
    writeDB(db);
    return newItem;
  },

  async update(table, id, updates) {
    await delay();
    const db = readDB();
    const pk = PRIMARY_KEYS[table];
    const rows = db[table] || [];
    const idx = rows.findIndex((row) => matchRecord(row, pk, id));
    if (idx === -1) return null;

    rows[idx] = { ...rows[idx], ...updates };
    db[table] = rows;
    writeDB(db);
    return rows[idx];
  },

  async remove(table, id) {
    await delay();
    const db = readDB();
    const pk = PRIMARY_KEYS[table];
    const rows = db[table] || [];
    const next = rows.filter((row) => !matchRecord(row, pk, id));
    if (next.length === rows.length) return false;

    db[table] = next;
    writeDB(db);
    return true;
  },
};
