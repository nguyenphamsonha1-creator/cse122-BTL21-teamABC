// Server HTTP/HTTPS thuần Node (không cần Express).
// Chạy: npm start   ->  http://localhost:3000 (hoặc https://localhost:3000 khi cấu hình TLS)
import http from 'node:http';
import https from 'node:https';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(root, '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

await import('./src/db.mjs');
const { authRoutes } = await import('./src/routes/auth.mjs');
const { courseRoutes } = await import('./src/routes/courses.mjs');
const { adminRoutes } = await import('./src/routes/admin.mjs');
const { submissionRoutes } = await import('./src/routes/submissions.mjs');
const { lmsRoutes } = await import('./src/routes/lms.mjs');
const { cleanupExpiredSessions, findSessionUser, HTTPS_ENABLED, SESSION_COOKIE } = await import('./src/sessions.mjs');
const { pruneSubmissions, submissionRetention } = await import('./src/retention.mjs');
const { ensureCsrfCookie, HttpError, isHttpsRequest, parseCookies, readJson, verifyCsrf } = await import('./src/http.mjs');

const publicDir = path.join(root, 'public');
const PORT = Number(process.env.PORT || 3000);

const routes = [...authRoutes, ...courseRoutes, ...adminRoutes, ...submissionRoutes, ...lmsRoutes];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/');
  const pathParts = pathname.split('/');
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const p = patternParts[i];
    if (p.startsWith(':')) {
      if (!pathParts[i]) return null;
      params[p.slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (p !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const BLOCKED_EXT = new Set(['.db', '.db-wal', '.db-shm', '.sqlite', '.bak', '.backup', '.sql', '.env', '.pem', '.key', '.crt']);

function applySecurityHeaders(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (isHttpsRequest(req)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
}

function sendJson(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(payload),
    'Cache-Control': 'no-store',
  });
  res.end(payload);
}

function serveFile(res, target, status = 200) {
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) return false;
  const ext = path.extname(target).toLowerCase();
  if (BLOCKED_EXT.has(ext) || path.basename(target).startsWith('.')) return false;

  const data = fs.readFileSync(target);
  res.writeHead(status, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Content-Length': data.length,
  });
  res.end(data);
  return true;
}

function serveStatic(req, res, pathname) {
  // Bảo mật: không phục vụ file ẩn, DB hoặc file backup trong thư mục web
  if (pathname.includes('..') || pathname.split('/').some((seg) => seg.startsWith('.'))) {
    return false;
  }
  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const target = path.resolve(publicDir, relative);
  if (target !== publicDir && !target.startsWith(publicDir + path.sep)) return false;

  if (path.extname(target) === '.html' || pathname === '/') {
    ensureCsrfCookie(req, res);
  }
  return serveFile(res, target, 200);
}

/** Chặn CSRF: kiểm tra cùng Origin + CSRF double-submit token. */
function assertSameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return;
  const host = req.headers.host;
  try {
    if (new URL(origin).host !== host) throw new HttpError(403, 'Origin không được phép.', 'csrf');
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(403, 'Origin không hợp lệ.', 'csrf');
  }
}

async function handleRequest(req, res) {
  applySecurityHeaders(req, res);
  const proto = isHttpsRequest(req) ? 'https' : 'http';
  const url = new URL(req.url, `${proto}://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  // API
  if (pathname.startsWith('/api/')) {
    try {
      const cookies = parseCookies(req);
      const sessionToken = cookies[SESSION_COOKIE];
      const ctx = {
        req,
        res,
        url,
        query: Object.fromEntries(url.searchParams),
        params: {},
        body: undefined,
        user: findSessionUser(sessionToken),
        sessionToken,
        ip: req.socket.remoteAddress || 'unknown',
      };

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        assertSameOrigin(req);
        verifyCsrf(req);
      }

      let matched = null;
      let methodMismatch = false;
      for (const route of routes) {
        const params = matchPath(route.path, pathname);
        if (!params) continue;
        if (route.method !== req.method) {
          methodMismatch = true;
          continue;
        }
        matched = { route, params };
        break;
      }

      if (!matched) {
        throw new HttpError(methodMismatch ? 405 : 404, 'Không tìm thấy API.', 'not_found');
      }

      ctx.params = matched.params;
      if (['POST', 'PATCH', 'PUT', 'DELETE'].includes(req.method)) {
        ctx.body = await readJson(req);
      }

      const result = (await matched.route.handler(ctx)) ?? {};
      sendJson(res, result.status ?? 200, result.body ?? {});
    } catch (err) {
      if (err instanceof HttpError || (typeof err.status === 'number' && err.status < 500)) {
        sendJson(res, err.status, { error: err.code ?? 'error', message: err.message });
      } else {
        console.error('[api]', err);
        sendJson(res, 500, { error: 'internal_error', message: 'Lỗi máy chủ.' });
      }
    }
    return;
  }

  // Trang tĩnh
  if (req.method === 'GET' || req.method === 'HEAD') {
    if (serveStatic(req, res, pathname)) return;
    const notFoundPage = path.join(publicDir, '404.html');
    if (serveFile(res, notFoundPage, 404)) return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('404 Not Found');
}

const server = HTTPS_ENABLED
  ? https.createServer(
      {
        key: fs.readFileSync(path.resolve(process.env.HTTPS_KEY_FILE)),
        cert: fs.readFileSync(path.resolve(process.env.HTTPS_CERT_FILE)),
      },
      handleRequest,
    )
  : http.createServer(handleRequest);

// Dọn phiên hết hạn mỗi giờ
setInterval(cleanupExpiredSessions, 60 * 60 * 1000).unref();
cleanupExpiredSessions();

// Chính sách lưu trữ bài nộp: dọn khi khởi động và mỗi ngày.
function runSubmissionRetention() {
  const removed = pruneSubmissions();
  if (removed > 0) {
    console.log(`[retention] Đã dọn ${removed} bài nộp cũ (giữ ${submissionRetention.perUser || 'không giới hạn'} bài/người, tuổi tối đa ${submissionRetention.maxAgeDays || 'không giới hạn'} ngày).`);
  }
}
runSubmissionRetention();
setInterval(runSubmissionRetention, 24 * 60 * 60 * 1000).unref();

server.listen(PORT, () => {
  const scheme = HTTPS_ENABLED ? 'https' : 'http';
  console.log(`\n  Website Codeskill Python LMS đang chạy: ${scheme}://localhost:${PORT}\n`);
});
