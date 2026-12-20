import { getSession } from '../lib/auth.js';

export async function apiRequest(path, options = {}) {
  const session = getSession();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (session?.email) headers['X-School-Email'] = session.email;

  const response = await fetch(path, {
    ...options,
    credentials: 'same-origin',
    headers,
    body: options.body && typeof options.body !== 'string'
      ? JSON.stringify(options.body)
      : options.body,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Lỗi ${response.status}`);
  }
  return data;
}
