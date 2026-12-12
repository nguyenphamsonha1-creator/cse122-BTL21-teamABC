import { enableMocking } from "../mocks/enableMocking.js";
import { showToast } from "../lib/toast.js";
import { isRateLimited, recordAttempt } from "../lib/rateLimiter.js";

enableMocking().catch((err) => console.warn("MSW init warning:", err));
localStorage.setItem("codeskill_active_role", "");

/* ---------- CSRF token ---------- */
function generateCsrfToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => b.toString(16).padStart(2, '0')).join('');
}

function initCsrf() {
  const input = document.getElementById('csrf-token');
  if (input && !input.value) {
    input.value = generateCsrfToken();
    sessionStorage.setItem('csrf_token', input.value);
  } else if (input) {
    input.value = sessionStorage.getItem('csrf_token') || generateCsrfToken();
  }
}

/* ---------- Validation helpers ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function clearInputError(inputId, errorId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) input.classList.remove('input-error');
  if (error) error.textContent = '';
  if (input) input.removeAttribute('aria-invalid');
}

export function showInputError(inputId, errorId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(errorId);
  if (input) input.classList.add('input-error');
  if (error) error.textContent = message;
  if (input) input.setAttribute('aria-invalid', 'true');
  input?.focus();
}

export function clearAllErrors() {
  [
    'login-email', 'login-password',
    'forgot-email', 'forgot-otp',
    'forgot-student-id', 'forgot-new-password', 'forgot-confirm-password'
  ].forEach(id => {
    clearInputError(id, id + '-error');
  });
}

/* ---------- Screen navigation ---------- */
function showLogin() {
  clearAllErrors();
  document.getElementById('screen-login').classList.remove('hidden');
  document.getElementById('screen-forgot-1').classList.add('hidden');
  document.getElementById('screen-forgot-2').classList.add('hidden');
}

function showForgotStep1() {
  clearAllErrors();
  document.getElementById('screen-login').classList.add('hidden');
  document.getElementById('screen-forgot-1').classList.remove('hidden');
  document.getElementById('screen-forgot-2').classList.add('hidden');
}

function showForgotStep2() {
  clearAllErrors();
  document.getElementById('screen-login').classList.add('hidden');
  document.getElementById('screen-forgot-1').classList.add('hidden');
  document.getElementById('screen-forgot-2').classList.remove('hidden');
}

/* ---------- Guest login ---------- */
function loginAsGuest() {
  showToast('Đăng nhập với tư cách Khách...');
  setTimeout(() => {
    // Chuyển hướng hoặc mở trang xem thử
    // window.location.href = '../student-dashboard.html?role=guest';
  }, 800);
}

function logout() {
  sessionStorage.removeItem('csrf_token');
  showToast('Đã thoát.');
}

/* ---------- Form handlers ---------- */
async function handleLoginSubmit(e) {
  e.preventDefault();
  clearAllErrors();
  
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  
  // If rate limited, show error (but don't record attempt if validation fails)
  if (isRateLimited()) {
    showToast('Quá nhiều lần thử. Vui lòng đợi 1 phút rồi thử lại.', 'error');
    return;
  }

  let valid = true;

  if (!email || !EMAIL_RE.test(email)) {
    showInputError('login-email', 'email-error', 'Email không đúng chuẩn');
    valid = false;
  }
  if (!password || password.length < 12) {
    showInputError('login-password', 'password-error', 'Mật khẩu phải tối thiểu 12 ký tự');
    valid = false;
  }
  
  // If validation fails, record attempt for rate limiting
  if (!valid) {
    recordAttempt();
    
    // Add error border classes to both fields per spec
    if (!email || !EMAIL_RE.test(email)) {
      document.getElementById('login-password')?.classList.add('input-error');
    }
    if (!password || password.length < 12) {
      document.getElementById('login-email')?.classList.add('input-error');
    }
    
    showToast('Vui lòng kiểm tra lại email và mật khẩu.', 'error');
    return;
  }

  // Valid credentials - proceed with login
  recordAttempt();
  
  const btn = document.getElementById('login-btn');
  if (!btn) return;
  
  const originalText = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Đang đăng nhập...';

  try {
    const csrf = document.getElementById('csrf-token')?.value;
    
    // Simulate API call
    await new Promise(r => setTimeout(r, 800));
    
    showToast('Đăng nhập thành công!', 'success');
    window.location.href = '/student-dashboard.html';
  } catch (err) {
    showToast('Đăng nhập thất bại. Vui lòng thử lại.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = originalText;
  }
}

async function handleForgotStep1(e) {
  e.preventDefault();
  clearAllErrors();
  
  const email = document.getElementById('forgot-email').value.trim();
  const otp = document.getElementById('forgot-otp').value.trim();
  
  let valid = true;
  
  if (!email || !EMAIL_RE.test(email)) {
    showInputError('forgot-email', 'forgot-email-error', 'Email không đúng chuẩn');
    valid = false;
  }
  if (!otp || otp.length < 6) {
    showInputError('forgot-otp', 'forgot-otp-error', 'Mã xác thực không đúng');
    valid = false;
  }
  
  if (!valid) return;
  
  try {
    await new Promise(r => setTimeout(r, 800));
    showToast('Xác minh thành công. Vui lòng đặt mật khẩu mới.', 'success');
    showForgotStep2();
  } catch {
    showToast('Xác minh thất bại.', 'error');
  }
}

async function handleForgotStep2(e) {
  e.preventDefault();
  clearAllErrors();
  
  const studentId = document.getElementById('forgot-student-id').value.trim();
  const newPass = document.getElementById('forgot-new-password').value;
  const confirmPass = document.getElementById('forgot-confirm-password').value;
  
  let valid = true;
  
  if (!studentId) {
    showInputError('forgot-student-id', 'forgot-student-id-error', 'Vui lòng nhập mã sinh viên');
    valid = false;
  }
  if (!newPass || newPass.length < 12) {
    showInputError('forgot-new-password', 'forgot-new-password-error', 'Mật khẩu tối thiểu 12 ký tự');
    valid = false;
  }
  if (newPass !== confirmPass) {
    showInputError('forgot-confirm-password', 'forgot-confirm-password-error', 'Mật khẩu xác thực không khớp');
    valid = false;
  }
  
  if (!valid) return;
  
  try {
    await new Promise(r => setTimeout(r, 800));
    showToast('Đã cập nhật mật khẩu mới. Vui lòng đăng nhập lại.', 'success');
    setTimeout(showLogin, 1200);
  } catch {
    showToast('Cập nhật thất bại.', 'error');
  }
}

/* ---------- Quick demo roles (dev only) ---------- */
function quickSwitchRole(role) {
  localStorage.setItem('codeskill_active_role', role);
  showToast(`Đang vào với vai trò: ${role}...`, 'success');
  setTimeout(() => {
    if (role === 'student') {
      window.location.href = '/student-dashboard.html';
    } else if (role === 'lecturer') {
      window.location.href = '/teacher-dashboard.html';
    } else {
      window.location.href = '/student-dashboard.html';
    }
  }, 400);
}

window.showLogin = showLogin;
window.showForgotStep1 = showForgotStep1;
window.showForgotStep2 = showForgotStep2;
window.loginAsGuest = loginAsGuest;
window.logout = logout;
window.handleForgotStep1 = handleForgotStep1;
window.handleForgotStep2 = handleForgotStep2;
window.quickSwitchRole = quickSwitchRole;

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initCsrf();
  
  // Clear errors when user types again
  [
    'login-email', 'login-password',
    'forgot-email', 'forgot-otp',
    'forgot-student-id', 'forgot-new-password', 'forgot-confirm-password'
  ].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', () => clearInputError(id, id + '-error'));
  });
});
