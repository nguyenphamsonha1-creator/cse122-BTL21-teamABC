// Ví dụ bảo vệ tài nguyên theo role: khóa học & đăng ký học.
import { db, now } from '../db.mjs';
import { badRequest, conflict, forbidden, notFound, readJson, requireRole, requireUser } from '../http.mjs';
import { can, roleOf } from '../roles.mjs';

const LEVELS = ['beginner', 'intermediate', 'advanced'];

function courseRow(id) {
  const row = db
    .prepare(
      `SELECT c.*, u.full_name AS teacher_name
         FROM courses c JOIN users u ON u.id = c.teacher_id
        WHERE c.id = ?`,
    )
    .get(Number(id));
  if (!row) throw notFound('Không tìm thấy khóa học.');
  return row;
}

function toCourse(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    level: row.level,
    teacherId: row.teacher_id,
    teacherName: row.teacher_name,
    createdAt: row.created_at,
  };
}

function canManage(user, row) {
  return roleOf(user) === 'admin' || (roleOf(user) === 'teacher' && row.teacher_id === user.id);
}

export const courseRoutes = [
  // Công khai: khách cũng xem được danh sách khóa học
  {
    method: 'GET',
    path: '/api/courses',
    handler: async (ctx) => {
      // Phân trang + tìm kiếm: ?page=1&pageSize=6&q=javascript&level=beginner
      const page = Math.max(1, Number(ctx.query.page) || 1);
      const pageSize = Math.min(50, Math.max(1, Number(ctx.query.pageSize) || 6));
      const q = String(ctx.query.q ?? '').trim();
      const level = LEVELS.includes(ctx.query.level) ? ctx.query.level : null;

      const where = [];
      const params = [];
      if (q) {
        where.push('(c.title LIKE ? OR c.description LIKE ? OR u.full_name LIKE ?)');
        params.push(`%${q}%`, `%${q}%`, `%${q}%`);
      }
      if (level) {
        where.push('c.level = ?');
        params.push(level);
      }
      const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

      const total = Number(
        db
          .prepare(
            `SELECT COUNT(*) AS n FROM courses c JOIN users u ON u.id = c.teacher_id ${whereSql}`,
          )
          .get(...params).n,
      );
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.min(page, totalPages);

      const rows = db
        .prepare(
          `SELECT c.*, u.full_name AS teacher_name,
                  (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count
             FROM courses c JOIN users u ON u.id = c.teacher_id
            ${whereSql}
            ORDER BY c.id DESC
            LIMIT ? OFFSET ?`,
        )
        .all(...params, pageSize, (safePage - 1) * pageSize);

      const mine = new Set();
      if (ctx.user) {
        for (const r of db
          .prepare(`SELECT course_id FROM enrollments WHERE user_id = ?`)
          .all(ctx.user.id)) {
          mine.add(r.course_id);
        }
      }

      return {
        status: 200,
        body: {
          courses: rows.map((r) => ({
            ...toCourse(r),
            studentCount: Number(r.student_count),
            enrolled: mine.has(r.id),
          })),
          page: safePage,
          pageSize,
          total,
          totalPages,
          query: q,
        },
      };
    },
  },

  {
    method: 'GET',
    path: '/api/courses/:id',
    handler: async (ctx) => {
      const row = courseRow(ctx.params.id);
      return { status: 200, body: { course: toCourse(row) } };
    },
  },

  // Giảng viên / quản trị viên tạo khóa học
  {
    method: 'POST',
    path: '/api/courses',
    handler: async (ctx) => {
      const user = requireRole(ctx, 'teacher', 'admin');
      const body = await readJson(ctx.req);
      const title = String(body.title ?? '').trim();
      const description = String(body.description ?? '').trim();
      const level = LEVELS.includes(body.level) ? body.level : 'beginner';
      if (title.length < 3) throw badRequest('Tên khóa học phải có ít nhất 3 ký tự.');

      const info = db
        .prepare(
          `INSERT INTO courses (title, description, level, teacher_id, created_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .run(title, description, level, user.id, now());
      return { status: 201, body: { course: toCourse(courseRow(info.lastInsertRowid)) } };
    },
  },

  // Chỉ chủ khóa học hoặc admin mới sửa được
  {
    method: 'PATCH',
    path: '/api/courses/:id',
    handler: async (ctx) => {
      const user = requireRole(ctx, 'teacher', 'admin');
      const row = courseRow(ctx.params.id);
      if (!canManage(user, row)) throw forbidden('Bạn chỉ có thể sửa khóa học của mình.');

      const body = await readJson(ctx.req);
      const title = body.title === undefined ? row.title : String(body.title).trim();
      const description = body.description === undefined ? row.description : String(body.description).trim();
      const level = LEVELS.includes(body.level) ? body.level : row.level;
      if (title.length < 3) throw badRequest('Tên khóa học phải có ít nhất 3 ký tự.');

      db.prepare(`UPDATE courses SET title = ?, description = ?, level = ? WHERE id = ?`).run(
        title,
        description,
        level,
        row.id,
      );
      return { status: 200, body: { course: toCourse(courseRow(row.id)) } };
    },
  },

  {
    method: 'DELETE',
    path: '/api/courses/:id',
    handler: async (ctx) => {
      const user = requireRole(ctx, 'teacher', 'admin');
      const row = courseRow(ctx.params.id);
      if (!canManage(user, row)) throw forbidden('Bạn chỉ có thể xóa khóa học của mình.');
      db.prepare(`DELETE FROM courses WHERE id = ?`).run(row.id);
      return { status: 200, body: { message: 'Đã xóa khóa học.' } };
    },
  },

  // Học sinh đăng ký học
  {
    method: 'POST',
    path: '/api/courses/:id/enroll',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      if (!can(user, 'course:enroll')) throw forbidden();
      const row = courseRow(ctx.params.id);

      const existing = db
        .prepare(`SELECT 1 AS x FROM enrollments WHERE course_id = ? AND user_id = ?`)
        .get(row.id, user.id);
      if (existing) throw conflict('Bạn đã đăng ký khóa học này rồi.', 'already_enrolled');

      db.prepare(`INSERT INTO enrollments (course_id, user_id, created_at) VALUES (?, ?, ?)`).run(
        row.id,
        user.id,
        now(),
      );
      return { status: 201, body: { message: 'Đăng ký khóa học thành công.' } };
    },
  },

  {
    method: 'DELETE',
    path: '/api/courses/:id/enroll',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      if (!can(user, 'course:enroll')) throw forbidden();
      db.prepare(`DELETE FROM enrollments WHERE course_id = ? AND user_id = ?`).run(
        Number(ctx.params.id),
        user.id,
      );
      return { status: 200, body: { message: 'Đã hủy đăng ký.' } };
    },
  },

  // Danh sách khóa học của tôi (học sinh: đã đăng ký; giảng viên: đã tạo)
  {
    method: 'GET',
    path: '/api/me/courses',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      if (roleOf(user) === 'teacher') {
        const rows = db
          .prepare(
            `SELECT c.*, u.full_name AS teacher_name,
                    (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS student_count
               FROM courses c JOIN users u ON u.id = c.teacher_id
              WHERE c.teacher_id = ? ORDER BY c.id DESC`,
          )
          .all(user.id);
        return {
          status: 200,
          body: {
            courses: rows.map((r) => ({ ...toCourse(r), studentCount: Number(r.student_count) })),
          },
        };
      }

      const rows = db
        .prepare(
          `SELECT c.*, u.full_name AS teacher_name, e.progress, e.created_at AS enrolled_at
             FROM enrollments e
             JOIN courses c ON c.id = e.course_id
             JOIN users u ON u.id = c.teacher_id
            WHERE e.user_id = ? ORDER BY e.created_at DESC`,
        )
        .all(user.id);
      return {
        status: 200,
        body: {
          courses: rows.map((r) => ({ ...toCourse(r), progress: r.progress, enrolledAt: r.enrolled_at })),
        },
      };
    },
  },

  // Giảng viên xem học sinh của khóa mình dạy
  {
    method: 'GET',
    path: '/api/courses/:id/students',
    handler: async (ctx) => {
      const user = requireRole(ctx, 'teacher', 'admin');
      const row = courseRow(ctx.params.id);
      if (!canManage(user, row)) throw forbidden('Bạn chỉ có thể xem học sinh khóa học của mình.');

      const students = db
        .prepare(
          `SELECT u.id, u.full_name AS fullName, u.email, e.progress, e.created_at AS enrolledAt
             FROM enrollments e JOIN users u ON u.id = e.user_id
            WHERE e.course_id = ? ORDER BY e.created_at DESC`,
        )
        .all(row.id);
      return { status: 200, body: { students } };
    },
  },
];
