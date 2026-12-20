// API quản trị: duyệt giảng viên, đổi role, khóa/xóa tài khoản, cấu hình hệ thống.
import { db, now } from '../db.mjs';
import { badRequest, notFound, readJson, requireRole } from '../http.mjs';
import { ASSIGNABLE_ROLES } from '../roles.mjs';
import { destroyAllSessions, toPublicUser } from '../sessions.mjs';

const STATUSES = ['active', 'pending', 'locked'];

function findUser(id) {
  const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(Number(id));
  if (!row) throw notFound('Không tìm thấy người dùng.');
  return row;
}

export const adminRoutes = [
  {
    method: 'GET',
    path: '/api/admin/users',
    handler: async (ctx) => {
      requireRole(ctx, 'admin');
      const { role, status, q } = ctx.query;
      const page = Math.max(1, Number(ctx.query.page) || 1);
      const pageSize = Math.min(100, Math.max(1, Number(ctx.query.pageSize) || 10));

      const where = [];
      const params = [];
      if (role && ASSIGNABLE_ROLES.includes(role)) {
        where.push('role = ?');
        params.push(role);
      }
      if (status && STATUSES.includes(status)) {
        where.push('status = ?');
        params.push(status);
      }
      if (q) {
        where.push('(email LIKE ? OR full_name LIKE ?)');
        params.push(`%${q}%`, `%${q}%`);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

      const total = Number(db.prepare(`SELECT COUNT(*) AS n FROM users ${whereSql}`).get(...params).n);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.min(page, totalPages);

      const users = db
        .prepare(`SELECT * FROM users ${whereSql} ORDER BY id DESC LIMIT ? OFFSET ?`)
        .all(...params, pageSize, (safePage - 1) * pageSize)
        .map(toPublicUser);

      return {
        status: 200,
        body: { users, page: safePage, pageSize, total, totalPages, query: String(q ?? '') },
      };
    },
  },

  // Duyệt giảng viên đang chờ
  {
    method: 'GET',
    path: '/api/admin/pending-teachers',
    handler: async (ctx) => {
      requireRole(ctx, 'admin');
      const users = db
        .prepare(`SELECT * FROM users WHERE role = 'teacher' AND status = 'pending' ORDER BY id DESC`)
        .all()
        .map(toPublicUser);
      return { status: 200, body: { users } };
    },
  },

  // Duyệt / đổi role
  {
    method: 'PATCH',
    path: '/api/admin/users/:id/role',
    handler: async (ctx) => {
      const admin = requireRole(ctx, 'admin');
      const row = findUser(ctx.params.id);
      const body = await readJson(ctx.req);
      const role = String(body.role ?? '');
      if (!ASSIGNABLE_ROLES.includes(role)) throw badRequest('Role không hợp lệ.');
      if (row.id === admin.id) throw badRequest('Không thể tự đổi role của chính mình.');

      const status = row.status === 'pending' && role !== 'student' ? 'active' : row.status;
      db.prepare(`UPDATE users SET role = ?, status = ? WHERE id = ?`).run(role, status, row.id);
      destroyAllSessions(row.id); // buộc đăng nhập lại để nhận quyền mới
      return { status: 200, body: { user: toPublicUser(findUser(row.id)) } };
    },
  },

  // Khóa / mở khóa / duyệt tài khoản
  {
    method: 'PATCH',
    path: '/api/admin/users/:id/status',
    handler: async (ctx) => {
      const admin = requireRole(ctx, 'admin');
      const row = findUser(ctx.params.id);
      const body = await readJson(ctx.req);
      const status = String(body.status ?? '');
      if (!STATUSES.includes(status)) throw badRequest('Trạng thái không hợp lệ.');
      if (row.id === admin.id) throw badRequest('Không thể tự đổi trạng thái của chính mình.');

      db.prepare(`UPDATE users SET status = ? WHERE id = ?`).run(status, row.id);
      if (status !== 'active') destroyAllSessions(row.id);
      return { status: 200, body: { user: toPublicUser(findUser(row.id)) } };
    },
  },

  // Xóa tài khoản (admin only, không cho tự xóa chính mình)
  {
    method: 'DELETE',
    path: '/api/admin/users/:id',
    handler: async (ctx) => {
      const admin = requireRole(ctx, 'admin');
      const row = findUser(ctx.params.id);
      if (row.id === admin.id) throw badRequest('Không thể tự xóa tài khoản của chính mình.');
      destroyAllSessions(row.id);
      db.prepare(`DELETE FROM users WHERE id = ?`).run(row.id);
      return { status: 200, body: { message: 'Đã xóa tài khoản.' } };
    },
  },

  // Cấu hình hệ thống (ngôn ngữ, chủ đề, độ khó)
  {
    method: 'GET',
    path: '/api/admin/config',
    handler: async (ctx) => {
      requireRole(ctx, 'admin');
      const row = db.prepare(`SELECT value_json, updated_at FROM system_config WHERE key = 'platform'`).get();
      const config = row ? JSON.parse(row.value_json) : {};
      return { status: 200, body: { config, updatedAt: row?.updated_at || null } };
    },
  },

  {
    method: 'PATCH',
    path: '/api/admin/config',
    handler: async (ctx) => {
      requireRole(ctx, 'admin');
      const body = await readJson(ctx.req);
      const row = db.prepare(`SELECT value_json FROM system_config WHERE key = 'platform'`).get();
      const current = row ? JSON.parse(row.value_json) : {};

      const next = {
        ...current,
        primaryLanguage: 'python',
        allowedLanguages: ['python'],
        topics: Array.isArray(body.topics)
          ? body.topics.map((t) => String(t).trim()).filter(Boolean).slice(0, 30)
          : current.topics || [],
        difficulties: Array.isArray(body.difficulties)
          ? body.difficulties.map((d) => String(d).trim()).filter(Boolean).slice(0, 10)
          : current.difficulties || ['Dễ', 'Trung bình', 'Khó'],
        pythonTimeoutMs: Math.min(5000, Math.max(200, Number(body.pythonTimeoutMs) || current.pythonTimeoutMs || 1000)),
        allowGuestPreview: typeof body.allowGuestPreview === 'boolean' ? body.allowGuestPreview : Boolean(current.allowGuestPreview),
      };

      db.prepare(
        `INSERT INTO system_config (key, value_json, updated_at) VALUES ('platform', ?, ?)
         ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      ).run(JSON.stringify(next), now());

      return { status: 200, body: { config: next } };
    },
  },

  // Thống kê nhanh cho dashboard
  {
    method: 'GET',
    path: '/api/admin/stats',
    handler: async (ctx) => {
      requireRole(ctx, 'admin');
      const count = (sql, ...params) => Number(db.prepare(sql).get(...params).n);
      return {
        status: 200,
        body: {
          users: count(`SELECT COUNT(*) AS n FROM users`),
          students: count(`SELECT COUNT(*) AS n FROM users WHERE role = 'student'`),
          teachers: count(`SELECT COUNT(*) AS n FROM users WHERE role = 'teacher'`),
          pendingTeachers: count(
            `SELECT COUNT(*) AS n FROM users WHERE role = 'teacher' AND status = 'pending'`,
          ),
          courses: count(`SELECT COUNT(*) AS n FROM courses`),
          enrollments: count(`SELECT COUNT(*) AS n FROM enrollments`),
        },
      };
    },
  },
];
