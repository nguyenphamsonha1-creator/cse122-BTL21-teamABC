// Rate limiter that uses sessionStorage (works in both browser and MSW contexts)

const STORAGE_KEY = 'msw_rate_limit_attempts';
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 60 * 1000; // 1 phút

function getAttempts() {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function isRateLimited() {
  const now = Date.now();
  let attempts = getAttempts().filter(t => now - t < WINDOW_MS);
  
  if (attempts.length >= MAX_ATTEMPTS) {
    return true;
  }
  
  return false;
}

export function recordAttempt() {
  const now = Date.now();
  const existing = getAttempts().filter(t => now - t < WINDOW_MS);
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, now]));
}

export function clearRateLimit() {
  sessionStorage.removeItem(STORAGE_KEY);
}
