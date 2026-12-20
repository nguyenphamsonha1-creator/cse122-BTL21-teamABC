import { schoolEmailSchema } from './schemas.js';

const SESSION_KEY = 'codeskill_school_session';

export function roleFromEmail(email) {
  const parsed = schoolEmailSchema.safeParse(email);
  if (!parsed.success) return '';
  const value = parsed.data;
  if (value.endsWith('@gv.edu.vn')) return 'teacher';
  if (value.endsWith('@sv.edu.vn')) return 'student';
  if (value.endsWith('@codeskill.edu.vn')) return 'admin';
  return '';
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function loginWithSchoolEmail(email, fullName = '') {
  const role = roleFromEmail(email);
  if (!role) return null;
  const session = {
    email: String(email).trim().toLowerCase(),
    role,
    fullName: fullName || String(email).split('@')[0],
    loginAt: new Date().toISOString(),
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  localStorage.setItem('codeskill_demo_role', JSON.stringify(role));
  return session;
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem('codeskill_demo_role');
}

export function requireAuth(allowedRoles = []) {
  const session = getSession();
  if (!session) {
    window.location.href = 'login.html';
    return null;
  }
  if (allowedRoles.length && !allowedRoles.includes(session.role)) {
    window.location.href = '403.html';
    return null;
  }
  return session;
}
