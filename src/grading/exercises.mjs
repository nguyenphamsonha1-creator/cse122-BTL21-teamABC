// Bộ test chấm bài phía server — lấy từ bảng problems trong SQLite (Python cơ bản).
import { db } from '../db.mjs';

export const EXERCISES = {
  p3: {
    id: 'p3',
    key: 'sum-even',
    lang: 'python',
    title: 'Tổng các số chẵn (Python)',
    fnName: 'sum_even',
    tests: [
      { name: 'Danh sách cơ bản', args: [[1, 2, 3, 4, 5]], expected: 6, visible: true },
      { name: 'Danh sách rỗng', args: [[]], expected: 0, visible: true },
      { name: 'Có số âm', args: [[-2, 7, 8, 10]], expected: 16, visible: true },
      { name: 'Trường hợp biên', args: [[0, -4, 5]], expected: -4, visible: false },
    ],
  },
};

export function getExercise(pageId) {
  const key = String(pageId ?? '').trim();
  if (!key) return null;

  const row = db.prepare(`SELECT * FROM problems WHERE id = ?`).get(key);
  if (row) {
    let tests = [];
    try {
      const parsed = JSON.parse(row.tests_json);
      if (Array.isArray(parsed)) tests = parsed;
    } catch { /* empty */ }
    return {
      id: row.id,
      key: row.id,
      lang: row.language,
      title: row.title,
      fnName: row.fn_name || 'solve',
      timeLimitMs: Number(process.env.PYTHON_TEST_TIMEOUT_MS || 1000),
      tests,
    };
  }

  return Object.prototype.hasOwnProperty.call(EXERCISES, key) ? EXERCISES[key] : null;
}
