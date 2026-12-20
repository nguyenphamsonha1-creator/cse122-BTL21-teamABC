// API cho kho bài tập Python, góp ý chủ đề và cấu hình công khai (kiểm tra quyền chặt chẽ ở API).
import { db, now } from '../db.mjs';
import { badRequest, notFound, readJson, requireRole } from '../http.mjs';
import { roleOf } from '../roles.mjs';

const DIFFICULTIES = ['Dễ', 'Trung bình', 'Khó'];
const LANGUAGES = ['python'];

function isStaff(user) {
  const role = roleOf(user);
  return role === 'teacher' || role === 'admin';
}

function toProblemDto(row, user) {
  let tests = [];
  try {
    const parsed = JSON.parse(row.tests_json);
    if (Array.isArray(parsed)) tests = parsed;
  } catch { /* empty */ }

  const full = isStaff(user);
  const safeTests = tests.map((t, index) => {
    const visible = t.visible !== false;
    if (!full && !visible) {
      return { name: `Test ẩn ${index + 1}`, visible: false };
    }
    return { ...t, visible };
  });

  return {
    id: row.id,
    title: row.title,
    topic: row.topic,
    difficulty: row.difficulty,
    language: row.language,
    fnName: row.fn_name,
    statement: row.statement,
    starterCode: row.starter_code,
    sampleIo: row.sample_io,
    tests: safeTests,
    isPublic: Boolean(row.is_public),
    createdAt: row.created_at,
  };
}

// Chống spam góp ý chủ đề theo IP
const feedbackRate = new Map();

export const lmsRoutes = [
  // Danh sách bài tập (khách chỉ thấy is_public = 1; student/staff thấy toàn bộ)
  {
    method: 'GET',
    path: '/api/problems',
    handler: async (ctx) => {
      const canSeePrivate = Boolean(ctx.user);
      const rows = canSeePrivate
        ? db.prepare(`SELECT * FROM problems ORDER BY rowid ASC`).all()
        : db.prepare(`SELECT * FROM problems WHERE is_public = 1 ORDER BY rowid ASC`).all();
      return {
        status: 200,
        body: { problems: rows.map((r) => toProblemDto(r, ctx.user)) },
      };
    },
  },

  // Tạo bài tập mới (teacher/admin only)
  {
    method: 'POST',
    path: '/api/problems',
    handler: async (ctx) => {
      const user = requireRole(ctx, 'teacher', 'admin');
      const body = await readJson(ctx.req);
      const title = String(body.title ?? '').trim();
      const topic = String(body.topic ?? '').trim() || 'Cấu trúc lặp';
      const difficulty = DIFFICULTIES.includes(body.difficulty) ? body.difficulty : 'Dễ';
      const language = LANGUAGES.includes(body.language) ? body.language : 'python';
      const fnName = String(body.fnName ?? 'solve').trim().replace(/[^\w]/g, '') || 'solve';
      const statement = String(body.statement ?? '').trim();
      const starterCode = String(body.starterCode ?? '');
      const sampleIo = String(body.sampleIo ?? '').trim();
      const tests = Array.isArray(body.tests) ? body.tests.slice(0, 30) : [];
      const isPublic = body.isPublic === false ? 0 : 1;

      if (title.length < 3) throw badRequest('Tên bài tập phải có ít nhất 3 ký tự.');
      if (statement.length < 5) throw badRequest('Đề bài phải có ít nhất 5 ký tự.');

      const id = 'py-' + Date.now().toString(36);
      db.prepare(
        `INSERT INTO problems
         (id, title, topic, difficulty, language, fn_name, statement, starter_code, sample_io, tests_json, is_public, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(id, title, topic, difficulty, language, fnName, statement, starterCode, sampleIo, JSON.stringify(tests), isPublic, now());

      const created = db.prepare(`SELECT * FROM problems WHERE id = ?`).get(id);
      return { status: 201, body: { problem: toProblemDto(created, user) } };
    },
  },

  // Sửa bài tập / cập nhật test case (teacher/admin only)
  {
    method: 'PATCH',
    path: '/api/problems/:id',
    handler: async (ctx) => {
      const user = requireRole(ctx, 'teacher', 'admin');
      const row = db.prepare(`SELECT * FROM problems WHERE id = ?`).get(String(ctx.params.id));
      if (!row) throw notFound('Không tìm thấy bài tập.');

      const body = await readJson(ctx.req);
      const title = body.title === undefined ? row.title : String(body.title).trim();
      const topic = body.topic === undefined ? row.topic : String(body.topic).trim();
      const difficulty = DIFFICULTIES.includes(body.difficulty) ? body.difficulty : row.difficulty;
      const language = LANGUAGES.includes(body.language) ? body.language : row.language;
      const statement = body.statement === undefined ? row.statement : String(body.statement).trim();
      const starterCode = body.starterCode === undefined ? row.starter_code : String(body.starterCode);
      const sampleIo = body.sampleIo === undefined ? row.sample_io : String(body.sampleIo).trim();
      const testsJson = Array.isArray(body.tests) ? JSON.stringify(body.tests.slice(0, 30)) : row.tests_json;
      const isPublic = typeof body.isPublic === 'boolean' ? (body.isPublic ? 1 : 0) : row.is_public;

      if (title.length < 3) throw badRequest('Tên bài tập phải có ít nhất 3 ký tự.');

      db.prepare(
        `UPDATE problems
            SET title = ?, topic = ?, difficulty = ?, language = ?, statement = ?, starter_code = ?, sample_io = ?, tests_json = ?, is_public = ?
          WHERE id = ?`,
      ).run(title, topic, difficulty, language, statement, starterCode, sampleIo, testsJson, isPublic, row.id);

      const updated = db.prepare(`SELECT * FROM problems WHERE id = ?`).get(row.id);
      return { status: 200, body: { problem: toProblemDto(updated, user) } };
    },
  },

  // Xóa bài tập (teacher/admin only)
  {
    method: 'DELETE',
    path: '/api/problems/:id',
    handler: async (ctx) => {
      requireRole(ctx, 'teacher', 'admin');
      const info = db.prepare(`DELETE FROM problems WHERE id = ?`).run(String(ctx.params.id));
      if (!info.changes) throw notFound('Không tìm thấy bài tập.');
      return { status: 200, body: { message: 'Đã xóa bài tập.' } };
    },
  },

  // Góp ý chủ đề (Visitor C/R)
  {
    method: 'GET',
    path: '/api/topic-feedback',
    handler: async () => {
      const items = db
        .prepare(`SELECT id, topic_name AS topicName, description, author_name AS authorName, status, created_at AS createdAt FROM topic_feedback ORDER BY id DESC LIMIT 50`)
        .all();
      return { status: 200, body: { items } };
    },
  },

  {
    method: 'POST',
    path: '/api/topic-feedback',
    handler: async (ctx) => {
      const last = feedbackRate.get(ctx.ip) || 0;
      if (Date.now() - last < 3000) {
        throw badRequest('Bạn gửi quá nhanh, vui lòng đợi vài giây.');
      }
      const body = await readJson(ctx.req);
      const topicName = String(body.topicName ?? '').trim();
      const description = String(body.description ?? '').trim();
      const authorName = String(body.authorName ?? 'Khách tham quan').trim().slice(0, 60) || 'Khách tham quan';

      if (topicName.length < 3 || topicName.length > 100) {
        throw badRequest('Tên chủ đề cần từ 3 đến 100 ký tự.');
      }
      if (description.length < 5 || description.length > 600) {
        throw badRequest('Mô tả góp ý cần từ 5 đến 600 ký tự.');
      }

      feedbackRate.set(ctx.ip, Date.now());
      const info = db
        .prepare(`INSERT INTO topic_feedback (topic_name, description, author_name, status, created_at) VALUES (?, ?, ?, 'pending', ?)`)
        .run(topicName, description, authorName, now());
      const item = db
        .prepare(`SELECT id, topic_name AS topicName, description, author_name AS authorName, status, created_at AS createdAt FROM topic_feedback WHERE id = ?`)
        .get(Number(info.lastInsertRowid));
      return { status: 201, body: { item } };
    },
  },

  // Cấu hình công khai (không lộ secret)
  {
    method: 'GET',
    path: '/api/config/public',
    handler: async () => {
      const row = db.prepare(`SELECT value_json FROM system_config WHERE key = 'platform'`).get();
      const cfg = row ? JSON.parse(row.value_json) : {};
      return {
        status: 200,
        body: {
          config: {
            primaryLanguage: cfg.primaryLanguage || 'python',
            allowedLanguages: ['python'],
            topics: cfg.topics || [],
            difficulties: cfg.difficulties || DIFFICULTIES,
          },
        },
      };
    },
  },
];
