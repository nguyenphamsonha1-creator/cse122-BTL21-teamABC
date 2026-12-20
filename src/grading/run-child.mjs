// Tiến trình con chấm MỘT bài nộp: nhận JSON qua stdin, chạy từng test trong vm có timeout,
// in JSON kết quả ra stdout. Chạy riêng tiến trình để code của học sinh không treo được server.
import vm from 'node:vm';

let raw = '';
process.stdin.setEncoding('utf8');
for await (const chunk of process.stdin) raw += chunk;

const { code, fnName, tests, testTimeoutMs } = JSON.parse(raw);

function fmt(value) {
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value;
  try { return JSON.stringify(value); } catch { return String(value); }
}

function clip(text) {
  const s = String(text ?? '');
  return s.length > 300 ? s.slice(0, 300) + '…' : s;
}

const results = [];
for (const test of tests) {
  const source = `(function () {
    ${code}
    var fn = typeof ${fnName} === 'function' ? ${fnName} : null;
    if (!fn) return { notFound: true };
    return { value: fn.apply(null, ${JSON.stringify(test.args)}) };
  })()`;

  try {
    const outcome = vm.runInNewContext(
      source,
      { console: { log() {}, info() {}, warn() {}, error() {} } },
      { timeout: testTimeoutMs, displayErrors: false },
    );
    if (outcome && outcome.notFound) {
      process.stdout.write(JSON.stringify({ notFound: true, results: [] }));
      process.exit(0);
    }
    const got = fmt(outcome ? outcome.value : undefined);
    const expected = fmt(test.expected);
    results.push({ passed: got === expected, got: clip(got), expected: clip(expected), error: null });
  } catch (err) {
    const timedOut = err && err.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT';
    results.push({
      passed: false,
      got: '',
      expected: clip(fmt(test.expected)),
      error: timedOut ? 'Chạy quá thời gian cho phép' : String((err && err.message) || err),
    });
    if (timedOut) {
      // Hết thời gian thì các test còn lại cũng coi như không đạt, khỏi chạy lại.
      while (results.length < tests.length) {
        results.push({ passed: false, got: '', expected: '', error: 'Chưa chạy do bài trước hết thời gian' });
      }
      break;
    }
  }
}

process.stdout.write(JSON.stringify({ notFound: false, results }));
