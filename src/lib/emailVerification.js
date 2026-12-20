// Mô phỏng Gmail verification cho bản demo frontend.
// Bản chạy thật sẽ gửi mã 6 số tới email trường; bản demo hiển thị mã ngay trên màn hình.

let pending = null;

export function createGmailVerification(email) {
  pending = {
    email: String(email || '').toLowerCase(),
    code: '123456',
    expiresAt: Date.now() + 5 * 60 * 1000,
  };
  return pending;
}

export function verifyGmailCode(email, code) {
  if (!pending) return { ok: false, message: 'Chưa có mã xác minh. Hãy gửi lại mã.' };
  if (String(email || '').toLowerCase() !== pending.email) {
    return { ok: false, message: 'Email xác minh không khớp.' };
  }
  if (Date.now() > pending.expiresAt) {
    pending = null;
    return { ok: false, message: 'Mã xác minh đã hết hạn. Hãy gửi lại mã.' };
  }
  if (String(code || '').trim() !== pending.code) {
    return { ok: false, message: 'Mã xác minh không đúng. Kiểm tra lại mã demo.' };
  }
  pending = null;
  return { ok: true };
}
