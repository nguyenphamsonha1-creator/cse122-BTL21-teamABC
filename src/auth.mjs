// Băm / kiểm tra mật khẩu bằng scrypt (có sẵn trong Node, không cần bcrypt).
// Định dạng lưu DB: scrypt$<salt hex>$<key hex>
import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;
const SALT_BYTES = 16;

export async function hashPassword(password) {
  const salt = randomBytes(SALT_BYTES).toString('hex');
  const key = await scryptAsync(password, salt, KEY_LENGTH);
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export async function verifyPassword(password, stored) {
  try {
    const [scheme, salt, hash] = String(stored ?? '').split('$');
    if (scheme !== 'scrypt' || !salt || !hash) return false;
    const expected = Buffer.from(hash, 'hex');
    const key = await scryptAsync(password, salt, expected.length || KEY_LENGTH);
    return expected.length === key.length && timingSafeEqual(expected, key);
  } catch {
    return false;
  }
}

// ---- Kiểm tra dữ liệu đầu vào ----
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

export function validateEmail(email) {
  if (!EMAIL_RE.test(email)) throw new AuthValidationError('Email không hợp lệ.');
  if (email.length > 190) throw new AuthValidationError('Email quá dài.');
}

export function validatePassword(password) {
  const value = String(password ?? '');
  if (value.length < 8) throw new AuthValidationError('Mật khẩu phải có ít nhất 8 ký tự.');
  if (value.length > 200) throw new AuthValidationError('Mật khẩu quá dài.');
  if (!/[a-zA-Z]/.test(value) || !/[0-9]/.test(value)) {
    throw new AuthValidationError('Mật khẩu phải có cả chữ và số.');
  }
}

export function validateFullName(name) {
  const value = String(name ?? '').trim();
  if (value.length < 2) throw new AuthValidationError('Họ tên phải có ít nhất 2 ký tự.');
  if (value.length > 120) throw new AuthValidationError('Họ tên quá dài.');
  return value;
}

// Lỗi dữ liệu đầu vào -> server trả 400 thay vì 500.
export class AuthValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'AuthValidationError';
    this.status = 400;
    this.code = 'validation';
  }
}
