// Nộp bài & chấm bài kiểu FineTest: máy chủ chấm lại từng test rồi lưu kết quả,
// học sinh xem điểm của mình, giảng viên/quản trị viên xem bài đã nộp.
import { db, now } from '../db.mjs';
import { badRequest, forbidden, notFound, readJson, requireRole, requireUser } from '../http.mjs';
import { can, roleOf } from '../roles.mjs';
import { getExercise } from '../grading/exercises.mjs';
import { gradeSubmission } from '../grading/grader.mjs';
import { gradePython } from '../grading/python.mjs';
import { pruneSubmissionsForUser, submissionRetention } from '../retention.mjs';

const MAX_CODE_LENGTH = 100_000;
const MAX_LIMIT = 50;

function isStaff(user) {
  return roleOf(user) === 'teacher' || roleOf(user) === 'admin';
}

function parseResults(row) {
  try {
    const value = JSON.parse(row.results_json);
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

/** Học sinh không được xem input/kết quả mong đợi của test ẩn. */
function clientResults(row, exercise, user) {
  const tests = exercise ? exercise.tests : [];
  const full = isStaff(user);
  return parseResults(row).map((r, index) => {
    const test = tests[index] || {};
    const visible = test.visible !== false;
    const item = { passed: Boolean(r.passed), visible };
    if (!full && !visible) return item;

    item.name = test.name || `Test ${index + 1}`;
    item.visible = visible;
    item.input = test.input ?? null;
    item.got = r.got ?? '';
    item.expected = r.expected ?? (test.expected !== undefined ? String(test.expected) : '');
    item.error = r.error || null;
    return item;
  });
}

const MAX_COMMENT_LENGTH = 2000;

/** Nhận xét của giảng viên cho một bài nộp (mới nhất trước). */
function feedbackFor(submissionId, limit = 10) {
  return db
    .prepare(
      `SELECT f.id, f.comment, f.created_at, u.full_name AS teacher_name
         FROM submission_feedback f JOIN users u ON u.id = f.teacher_id
        WHERE f.submission_id = ?
        ORDER BY f.id DESC
        LIMIT ?`,
    )
    .all(Number(submissionId), limit)
    .map((r) => ({
      id: Number(r.id),
      comment: r.comment,
      teacherName: r.teacher_name,
      createdAt: r.created_at,
    }));
}

function toSummary(row) {
  return {
    id: Number(row.id),
    pageId: row.page_id,
    score: Number(row.score),
    passed: Number(row.passed),
    total: Number(row.total),
    status: row.status,
    createdAt: row.created_at,
  };
}

function exerciseTitle(pageId) {
  const exercise = getExercise(pageId);
  return exercise ? exercise.title : pageId;
}

function limitOf(value) {
  return Math.min(MAX_LIMIT, Math.max(1, Number(value) || 20));
}

function pageFilter(ctx) {
  const pageId = String(ctx.query.pageId ?? '').trim();
  return pageId ? pageId : null;
}

export const submissionRoutes = [
  // Nộp bài: server chấm lại, lưu điểm và trả kết quả từng test.
  {
    method: 'POST',
    path: '/api/submissions',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      if (!can(user, 'submission:create')) throw forbidden('Bạn không có quyền nộp bài.');

      const body = await readJson(ctx.req);
      const exercise = getExercise(body.pageId);
      if (!exercise) throw badRequest('Bài học này chưa bật chấm bài tự động.');

      const code = String(body.code ?? '');
      if (!code.trim()) throw badRequest('Bạn chưa viết dòng code nào.');
      if (code.length > MAX_CODE_LENGTH) {
        throw badRequest(`Bài nộp quá dài (tối đa ${MAX_CODE_LENGTH.toLocaleString('vi-VN')} ký tự).`);
      }

      const graded = exercise.lang === 'python'
        ? await gradePython({ exercise, code })
        : await gradeSubmission({ exercise, code });
      const info = db
        .prepare(
          `INSERT INTO submissions
             (user_id, page_id, code, score, passed, total, status, error, results_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          user.id,
          exercise.id,
          code,
          graded.score,
          graded.passed,
          graded.total,
          graded.status,
          graded.error,
          JSON.stringify(graded.results),
          now(),
        );

      // Giữ tối đa N bài mới nhất của sinh viên này (cấu hình SUBMISSION_RETENTION_PER_USER).
      pruneSubmissionsForUser(user.id);

      const row = db.prepare(`SELECT * FROM submissions WHERE id = ?`).get(Number(info.lastInsertRowid));
      return {
        status: 201,
        body: {
          submission: {
            ...toSummary(row),
            exercise: exercise.title,
            language: exercise.lang,
            error: row.error,
            results: clientResults(row, exercise, user),
          },
          retention: {
            keptPerUser: submissionRetention.perUser,
            maxAgeDays: submissionRetention.maxAgeDays,
          },
        },
      };
    },
  },

  // Lịch sử nộp bài của chính mình
  {
    method: 'GET',
    path: '/api/me/submissions',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      const pageId = pageFilter(ctx);
      const limit = limitOf(ctx.query.limit);
      const rows = pageId
        ? db
          .prepare(`SELECT * FROM submissions WHERE user_id = ? AND page_id = ? ORDER BY id DESC LIMIT ?`)
          .all(user.id, pageId, limit)
        : db
          .prepare(`SELECT * FROM submissions WHERE user_id = ? ORDER BY id DESC LIMIT ?`)
          .all(user.id, limit);

      return {
        status: 200,
        body: {
          submissions: rows.map((r) => ({
            ...toSummary(r),
            exercise: exerciseTitle(r.page_id),
            feedback: feedbackFor(r.id),
          })),
        },
      };
    },
  },

  // Giảng viên / quản trị viên: danh sách bài đã nộp (mới nhất trước)
  {
    method: 'GET',
    path: '/api/submissions',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      if (!can(user, 'submission:read:all')) throw forbidden('Bạn không có quyền xem bài nộp của lớp.');

      const pageId = pageFilter(ctx);
      const limit = limitOf(ctx.query.limit);
      const rows = pageId
        ? db
          .prepare(
            `SELECT s.*, u.full_name AS user_name, u.email AS user_email
               FROM submissions s JOIN users u ON u.id = s.user_id
              WHERE s.page_id = ?
              ORDER BY s.id DESC LIMIT ?`,
          )
          .all(pageId, limit)
        : db
          .prepare(
            `SELECT s.*, u.full_name AS user_name, u.email AS user_email
               FROM submissions s JOIN users u ON u.id = s.user_id
              ORDER BY s.id DESC LIMIT ?`,
          )
          .all(limit);

      return {
        status: 200,
        body: {
          submissions: rows.map((r) => ({
            ...toSummary(r),
            exercise: exerciseTitle(r.page_id),
            userName: r.user_name,
            userEmail: r.user_email,
          })),
        },
      };
    },
  },

  // Chi tiết một bài nộp: chủ bài hoặc giảng viên/quản trị viên
  {
    method: 'GET',
    path: '/api/submissions/:id',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      const row = db
        .prepare(
          `SELECT s.*, u.full_name AS user_name, u.email AS user_email
             FROM submissions s JOIN users u ON u.id = s.user_id
            WHERE s.id = ?`,
        )
        .get(Number(ctx.params.id));
      if (!row) throw notFound('Không tìm thấy bài nộp.');
      if (Number(row.user_id) !== Number(user.id) && !isStaff(user)) {
        throw forbidden('Bạn chỉ xem được bài nộp của mình.');
      }

      const exercise = getExercise(row.page_id);
      return {
        status: 200,
        body: {
          submission: {
            ...toSummary(row),
            exercise: exerciseTitle(row.page_id),
            userName: row.user_name,
            userEmail: row.user_email,
            language: exercise ? exercise.lang : 'js',
            code: row.code,
            error: row.error,
            results: clientResults(row, exercise, user),
            feedback: feedbackFor(row.id),
          },
        },
      };
    },
  },

  // Giảng viên/quản trị viên ghi nhận xét cho một bài nộp
  {
    method: 'POST',
    path: '/api/submissions/:id/feedback',
    handler: async (ctx) => {
      const teacher = requireRole(ctx, 'teacher', 'admin');
      const body = await readJson(ctx.req);
      const comment = String(body.comment ?? '').trim();
      if (comment.length < 3) throw badRequest('Nhận xét cần ít nhất 3 ký tự.');
      if (comment.length > MAX_COMMENT_LENGTH) {
        throw badRequest(`Nhận xét tối đa ${MAX_COMMENT_LENGTH} ký tự.`);
      }

      const submission = db.prepare('SELECT id FROM submissions WHERE id = ?').get(Number(ctx.params.id));
      if (!submission) throw notFound('Không tìm thấy bài nộp.');

      db.prepare(
        `INSERT INTO submission_feedback (submission_id, teacher_id, comment, created_at)
         VALUES (?, ?, ?, ?)`,
      ).run(submission.id, teacher.id, comment, now());

      return { status: 201, body: { feedback: feedbackFor(submission.id) } };
    },
  },

  // Giảng viên/quản trị viên điều chỉnh điểm cho bài nộp
  {
    method: 'PATCH',
    path: '/api/submissions/:id/grade',
    handler: async (ctx) => {
      const teacher = requireRole(ctx, 'teacher', 'admin');
      const body = await readJson(ctx.req);
      const score = Number(body.score);
      if (!Number.isInteger(score) || score < 0 || score > 100) {
        throw badRequest('Điểm phải là số nguyên từ 0 đến 100.');
      }
      const row = db.prepare('SELECT id FROM submissions WHERE id = ?').get(Number(ctx.params.id));
      if (!row) throw notFound('Không tìm thấy bài nộp.');

      db.prepare('UPDATE submissions SET score = ? WHERE id = ?').run(score, row.id);
      if (typeof body.comment === 'string' && body.comment.trim().length >= 3) {
        const comment = body.comment.trim().slice(0, MAX_COMMENT_LENGTH);
        db.prepare(
          `INSERT INTO submission_feedback (submission_id, teacher_id, comment, created_at)
           VALUES (?, ?, ?, ?)`,
        ).run(row.id, teacher.id, comment, now());
      }
      return { status: 200, body: { id: row.id, score, feedback: feedbackFor(row.id) } };
    },
  },

  // Học sinh xem nhận xét của bài mình nộp
  {
    method: 'GET',
    path: '/api/submissions/:id/feedback',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      const row = db.prepare('SELECT id, user_id FROM submissions WHERE id = ?').get(Number(ctx.params.id));
      if (!row) throw notFound('Không tìm thấy bài nộp.');
      if (Number(row.user_id) !== Number(user.id) && !isStaff(user)) {
        throw forbidden('Bạn chỉ xem được nhận xét của bài mình nộp.');
      }
      return { status: 200, body: { feedback: feedbackFor(row.id) } };
    },
  },
];
