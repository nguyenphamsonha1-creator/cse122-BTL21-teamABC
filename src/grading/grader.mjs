// Chấm bài nộp: giao cho tiến trình con, giới hạn tổng thời gian để bài lỗi không treo server.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const childScript = path.join(path.dirname(fileURLToPath(import.meta.url)), 'run-child.mjs');
const GRADE_TIMEOUT_MS = Number(process.env.GRADE_TIMEOUT_MS || 5000);
const TEST_TIMEOUT_MS = Number(process.env.GRADE_TEST_TIMEOUT_MS || 800);

function result(status, total, extra = {}) {
  return { status, results: [], passed: 0, total, score: 0, error: null, ...extra };
}

export function gradeSubmission({ exercise, code }) {
  const total = exercise.tests.length;
  const payload = JSON.stringify({
    code,
    fnName: exercise.fnName,
    tests: exercise.tests.map((t) => ({ args: t.args, expected: t.expected })),
    testTimeoutMs: TEST_TIMEOUT_MS,
  });

  return new Promise((resolve) => {
    const child = spawn(process.execPath, [childScript], {
      stdio: ['pipe', 'pipe', 'pipe'],
      windowsHide: true,
    });

    let stdout = '';
    let stderr = '';
    let settled = false;

    const finish = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };

    const timer = setTimeout(() => {
      child.kill();
      finish(result('timeout', total, { error: 'Bài làm chạy quá thời gian cho phép.' }));
    }, GRADE_TIMEOUT_MS);

    child.on('error', () => finish(result('error', total, { error: 'Không chạy được tiến trình chấm bài.' })));
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });

    child.on('close', () => {
      let parsed = null;
      try { parsed = JSON.parse(stdout); } catch { /* để bên dưới báo lỗi */ }

      if (!parsed) {
        finish(result('error', total, {
          error: 'Máy chấm không trả về kết quả. ' + (stderr ? stderr.trim().slice(0, 200) : ''),
        }));
        return;
      }

      if (parsed.notFound) {
        finish(result('error', total, { error: `Chưa tìm thấy hàm ${exercise.fnName}.` }));
        return;
      }

      const results = Array.isArray(parsed.results) ? parsed.results : [];
      const passed = results.filter((r) => r.passed).length;
      finish({
        status: 'graded',
        results,
        passed,
        total,
        score: total ? Math.round((passed / total) * 100) : 0,
        error: null,
      });
    });

    child.stdin.end(payload);
  });
}
