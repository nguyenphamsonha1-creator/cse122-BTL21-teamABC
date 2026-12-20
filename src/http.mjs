// Tiện ích HTTP dùng chung: lỗi, đọc body, cookie, CSRF token, chặn quyền truy cập.
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { ROLES, can, roleOf } from './roles.mjs';
import { COOKIE_SECURE, CSRF_COOKIE, SESSION_COOKIE, SESSION_TTL_MS, TRUST_PROXY } from './sessions.mjs';

export class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code ?? 'error';
  }
}

export function badRequest(message) {
  return new HttpError(400, message, 'bad_request');
}

export function unauthorized(message = 'Bạn cần đăng nhập để thực hiện thao tác này.') {
  return new HttpError(401, message, 'unauthorized');
}

export function forbidden(message = 'Bạn không có quyền thực hiện thao tác này.') {
  return new HttpError(403, message, 'forbidden');
}

export function notFound(message = 'Không tìm thấy dữ liệu.') {
  return new HttpError(404, message, 'not_found');
}

export function conflict(message, code = 'conflict') {
  return new HttpError(409, message, code);
}

const MAX_BODY_BYTES = Number(process.env.MAX_BODY_BYTES || 1024 * 1024);

export async function readJson(req) {
  if (req.__parsedBody !== undefined) return req.__parsedBody;
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, 'Dữ liệu gửi lên quá lớn.', 'too_large');
    chunks.push(chunk);
  }
  if (!size) {
    req.__parsedBody = {};
    return req.__parsedBody;
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw badRequest('Body phải là JSON object.');
    }
    req.__parsedBody = parsed;
    return parsed;
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw badRequest('JSON không hợp lệ.');
  }
}

export function parseCookies(req) {
  const header = req.headers.cookie;
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key) continue;
    try {
      out[key] = decodeURIComponent(value);
    } catch {
      out[key] = value;
    }
  }
  return out;
}

export function isHttpsRequest(req) {
  if (req?.socket?.encrypted) return true;
  if (TRUST_PROXY && req?.headers?.['x-forwarded-proto'] === 'https') return true;
  return false;
}

function appendSetCookie(res, cookieStr) {
  const current = res.getHeader('Set-Cookie');
  if (!current) {
    res.setHeader('Set-Cookie', [cookieStr]);
  } else if (Array.isArray(current)) {
    res.setHeader('Set-Cookie', [...current, cookieStr]);
  } else {
    res.setHeader('Set-Cookie', [String(current), cookieStr]);
  }
}

export function setSessionCookie(res, token, req) {
  const maxAge = Math.floor(SESSION_TTL_MS / 1000);
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (COOKIE_SECURE || isHttpsRequest(req)) parts.push('Secure');
  appendSetCookie(res, parts.join('; '));
}

export function clearSessionCookie(res, req) {
  const parts = [`${SESSION_COOKIE}=`, 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  if (COOKIE_SECURE || isHttpsRequest(req)) parts.push('Secure');
  appendSetCookie(res, parts.join('; '));
}

/** Đảm bảo trình duyệt có cookie CSRF token hợp lệ (double-submit cookie). */
export function ensureCsrfCookie(req, res) {
  const cookies = parseCookies(req);
  let token = cookies[CSRF_COOKIE];
  if (!token || !/^[A-Za-z0-9_-]{32,128}$/.test(token)) {
    token = randomBytes(32).toString('base64url');
    const parts = [
      `${CSRF_COOKIE}=${encodeURIComponent(token)}`,
      'Path=/',
      'SameSite=Lax',
      `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    ];
    if (COOKIE_SECURE || isHttpsRequest(req)) parts.push('Secure');
    appendSetCookie(res, parts.join('; '));
  }
  return token;
}

/** Kiểm tra CSRF token trong header X-CSRF-Token khớp với cookie csrf_token. */
export function verifyCsrf(req) {
  const cookies = parseCookies(req);
  const cookieToken = String(cookies[CSRF_COOKIE] || '');
  const headerToken = String(req.headers['x-csrf-token'] || '');
  if (!cookieToken || !headerToken) {
    throw new HttpError(403, 'Thiếu CSRF token hợp lệ.', 'csrf_token');
  }
  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new HttpError(403, 'CSRF token không khớp.', 'csrf_token');
  }
}

/** Bắt buộc đã đăng nhập & tài khoản đang hoạt động. */
export function requireUser(ctx) {
  if (!ctx.user) throw unauthorized();
  if (ctx.user.status === 'pending') {
    throw forbidden('Tài khoản đang chờ quản trị viên duyệt.');
  }
  return ctx.user;
}

/** Bắt buộc thuộc một trong các role được liệt kê. */
export function requireRole(ctx, ...roles) {
  const user = requireUser(ctx);
  if (!roles.includes(roleOf(user))) throw forbidden();
  return user;
}

/** Kiểm tra theo permission thay vì role cứng (linh hoạt hơn khi mở rộng). */
export function requirePermission(ctx, permission) {
  const user = requireUser(ctx);
  if (!can(user, permission)) throw forbidden();
  return user;
}

export function describeRoles() {
  return Object.fromEntries(
    Object.entries(ROLES).map(([name, def]) => [name, { label: def.label, level: def.level, permissions: def.permissions }]),
  );
}
