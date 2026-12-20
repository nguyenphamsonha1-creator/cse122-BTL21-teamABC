import { apiRequest } from './client.js';
import { loginWithSchoolEmail, logout, roleFromEmail } from '../lib/auth.js';

export async function login(email) {
  const role = roleFromEmail(email);
  if (!role) throw new Error('Email không thuộc miền trường được hỗ trợ.');
  return loginWithSchoolEmail(email);
}

export async function currentUser() {
  return apiRequest('/api/auth/me');
}

export function signOut() {
  logout();
  window.location.href = 'login.html';
}
