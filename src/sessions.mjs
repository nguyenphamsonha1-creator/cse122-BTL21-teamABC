// Quản lý phiên đăng nhập: token ngẫu nhiên -> DB chỉ lưu hash (giống mật khẩu).
import { createHash, randomBytes } from 'node:crypto';
import { db, now } from './db.mjs';

export const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 7 * 24 * 60 * 60 * 1000);
export const SESSION_COOKIE = process.env.SESSION_COOKIE_NAME || 'sid';
export const CSRF_COOKIE = 'csrf_token';
export const HTTPS_ENABLED = Boolean(process.env.HTTPS_KEY_FILE && process.env.HTTPS_CERT_FILE);
export const TRUST_PROXY = String(process.env.TRUST_PROXY || '') === 'true';

// Tự động bật Secure cookie khi chạy HTTPS hoặc NODE_ENV=production (trừ khi ép COOKIE_SECURE=false cho dev).
export const COOKIE_SECURE =
  process.env.COOKIE_SECURE !== undefined
    ? String(process.env.COOKIE_SECURE) === 'true'
    : HTTPS_ENABLED || process.env.NODE_ENV === 'production';

function hashToken(token) {
  return createHash('sha256').update(String(token)).digest('hex');
}

export function createSession(userId) {
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)`,
  ).run(hashToken(token), userId, now(), expiresAt);
  return { token, expiresAt };
}

export function toPublicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function findSessionUser(token) {
  if (!token) return null;
  const row = db
    .prepare(
      `SELECT u.*, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ?`,
    )
    .get(hashToken(token));
  if (!row) return null;
  if (row.expires_at <= now()) {
    destroySession(token);
    return null;
  }
  if (row.status === 'locked') return null;
  return toPublicUser(row);
}

export function destroySession(token) {
  if (!token) return;
  db.prepare(`DELETE FROM sessions WHERE token_hash = ?`).run(hashToken(token));
}

export function destroyAllSessions(userId) {
  db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(userId);
}

export function cleanupExpiredSessions() {
  db.prepare(`DELETE FROM sessions WHERE expires_at <= ?`).run(now());
}
