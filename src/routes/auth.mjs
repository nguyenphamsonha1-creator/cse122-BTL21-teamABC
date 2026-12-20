// API đăng ký / đăng nhập / đăng xuất / hồ sơ cá nhân.
import { db, now } from '../db.mjs';
import {
  hashPassword,
  normalizeEmail,
  validateEmail,
  validateFullName,
  validatePassword,
  verifyPassword,
} from '../auth.mjs';
import {
  badRequest,
  clearSessionCookie,
  conflict,
  ensureCsrfCookie,
  forbidden,
  HttpError,
  readJson,
  requireUser,
  setSessionCookie,
  unauthorized,
} from '../http.mjs';
import { createSession, destroyAllSessions, destroySession, toPublicUser } from '../sessions.mjs';

// ---- Chống dò mật khẩu: giới hạn số lần đăng nhập sai theo IP + email ----
const MAX_ATTEMPTS = Number(process.env.LOGIN_MAX_ATTEMPTS || 8);
const WINDOW_MS = Number(process.env.LOGIN_WINDOW_MS || 10 * 60 * 1000);
const attempts = new Map();

function attemptKey(ctx, email) {
  return `${ctx.ip}|${email}`;
}

function assertNotRateLimited(key) {
  const entry = attempts.get(key);
  if (!entry) return;
  if (Date.now() > entry.resetAt) {
    attempts.delete(key);
    return;
  }
  if (entry.count >= MAX_ATTEMPTS) {
    const minutes = Math.ceil((entry.resetAt - Date.now()) / 60000);
    throw new HttpError(429, `Bạn đã thử quá nhiều lần. Vui lòng đợi ${minutes} phút.`, 'rate_limited');
  }
}

function recordFailure(key) {
  const entry = attempts.get(key);
  if (!entry || Date.now() > entry.resetAt) {
    attempts.set(key, { count: 1, resetAt: Date.now() + WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearFailures(key) {
  attempts.delete(key);
}

async function loginAs(ctx, row) {
  const { token } = createSession(row.id);
  setSessionCookie(ctx.res, token, ctx.req);
  ctx.sessionToken = token;
  return toPublicUser(row);
}

export const authRoutes = [
  // Cấp CSRF token cho client
  {
    method: 'GET',
    path: '/api/auth/csrf',
    handler: async (ctx) => {
      const csrfToken = ensureCsrfCookie(ctx.req, ctx.res);
      return { status: 200, body: { csrfToken } };
    },
  },

  // Đăng ký: mặc định là học sinh, có thể xin làm giảng viên (chờ duyệt).
  {
    method: 'POST',
    path: '/api/auth/register',
    handler: async (ctx) => {
      const body = await readJson(ctx.req);
      const email = normalizeEmail(body.email);
      const password = String(body.password ?? '');
      const passwordConfirm = String(body.passwordConfirm ?? password);

      validateEmail(email);
      validatePassword(password);
      const fullName = validateFullName(body.fullName);
      if (password !== passwordConfirm) throw badRequest('Mật khẩu xác nhận không khớp.');

      const existing = db.prepare(`SELECT id FROM users WHERE email = ?`).get(email);
      if (existing) throw conflict('Email này đã được sử dụng.', 'email_taken');

      const wantsTeacher = body.asTeacher === true;
      const role = wantsTeacher ? 'teacher' : 'student';
      const status = wantsTeacher ? 'pending' : 'active';

      const info = db
        .prepare(
          `INSERT INTO users (email, password_hash, full_name, role, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?)`,
        )
        .run(email, await hashPassword(password), fullName, role, status, now());

      const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(info.lastInsertRowid);

      if (status === 'pending') {
        return {
          status: 201,
          body: {
            message: 'Đăng ký giảng viên thành công. Vui lòng chờ quản trị viên duyệt tài khoản.',
            user: toPublicUser(row),
            needsApproval: true,
          },
        };
      }

      return {
        status: 201,
        body: {
          message: 'Đăng ký thành công.',
          user: await loginAs(ctx, row),
        },
      };
    },
  },

  // Đăng nhập
  {
    method: 'POST',
    path: '/api/auth/login',
    handler: async (ctx) => {
      const body = await readJson(ctx.req);
      const email = normalizeEmail(body.email);
      const password = String(body.password ?? '');
      if (!email || !password) throw badRequest('Vui lòng nhập email và mật khẩu.');

      const key = attemptKey(ctx, email);
      assertNotRateLimited(key);

      const row = db.prepare(`SELECT * FROM users WHERE email = ?`).get(email);
      const ok = row ? await verifyPassword(password, row.password_hash) : false;
      if (!row || !ok) {
        recordFailure(key);
        throw unauthorized('Email hoặc mật khẩu không đúng.');
      }

      if (row.status === 'locked') {
        throw forbidden('Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.');
      }
      if (row.status === 'pending') {
        throw forbidden('Tài khoản đang chờ quản trị viên duyệt.');
      }

      clearFailures(key);
      return {
        status: 200,
        body: {
          message: 'Đăng nhập thành công.',
          user: await loginAs(ctx, row),
        },
      };
    },
  },

  // Đăng xuất (chỉ hủy phiên hiện tại)
  {
    method: 'POST',
    path: '/api/auth/logout',
    handler: async (ctx) => {
      destroySession(ctx.sessionToken);
      clearSessionCookie(ctx.res, ctx.req);
      return { status: 200, body: { message: 'Đã đăng xuất.' } };
    },
  },

  // Thông tin người đang đăng nhập (dùng để render UI theo role)
  {
    method: 'GET',
    path: '/api/auth/me',
    handler: async (ctx) => {
      const csrfToken = ensureCsrfCookie(ctx.req, ctx.res);
      if (!ctx.user) return { status: 200, body: { user: null, role: 'guest', csrfToken } };
      return { status: 200, body: { user: ctx.user, role: ctx.user.role, csrfToken } };
    },
  },

  // Cập nhật hồ sơ
  {
    method: 'PATCH',
    path: '/api/auth/me',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      const body = await readJson(ctx.req);
      const fullName = body.fullName === undefined ? user.fullName : validateFullName(body.fullName);
      db.prepare(`UPDATE users SET full_name = ? WHERE id = ?`).run(fullName, user.id);
      const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(user.id);
      return { status: 200, body: { message: 'Đã cập nhật hồ sơ.', user: toPublicUser(row) } };
    },
  },

  // Đổi mật khẩu -> đăng xuất khỏi mọi thiết bị
  {
    method: 'POST',
    path: '/api/auth/change-password',
    handler: async (ctx) => {
      const user = requireUser(ctx);
      const body = await readJson(ctx.req);
      const currentPassword = String(body.currentPassword ?? '');
      const newPassword = String(body.newPassword ?? '');

      const row = db.prepare(`SELECT * FROM users WHERE id = ?`).get(user.id);
      if (!(await verifyPassword(currentPassword, row.password_hash))) {
        throw unauthorized('Mật khẩu hiện tại không đúng.');
      }
      validatePassword(newPassword);
      if (newPassword === currentPassword) throw badRequest('Mật khẩu mới phải khác mật khẩu cũ.');

      db.prepare(`UPDATE users SET password_hash = ? WHERE id = ?`).run(await hashPassword(newPassword), user.id);
      destroyAllSessions(user.id);
      clearSessionCookie(ctx.res, ctx.req);
      return { status: 200, body: { message: 'Đã đổi mật khẩu. Vui lòng đăng nhập lại.' } };
    },
  },
];
