// Chấm bài Python trong môi trường bị chặn & giới hạn tài nguyên (Priority #7).
// Lưu ý: Chạy trong tiến trình con với -I -B -S, biến môi trường trống, kiểm tra AST,
// loại bỏ builtins nguy hiểm (open, __import__, eval, exec, os, sys...) và giới hạn timeout.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TEST_TIMEOUT_MS = Number(process.env.PYTHON_TEST_TIMEOUT_MS || 1000);
const TOTAL_TIMEOUT_MS = Number(process.env.PYTHON_TOTAL_TIMEOUT_MS || 5000);
const OUTPUT_LIMIT = 20000;

function pythonPath() {
  return process.env.PYTHON_PATH || 'python';
}

const RUNNER_PY = `
import ast
import json
import sys

sys.setrecursionlimit(200)

ALLOWED_MODULES = {"math"}
BLOCKED_CALLS = {
    "open", "eval", "exec", "compile", "__import__", "getattr", "setattr",
    "delattr", "globals", "locals", "vars", "dir", "breakpoint", "exit", "quit",
    "memoryview", "type"
}

def check_ast(source):
    tree = ast.parse(source, mode="exec")
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root_mod = alias.name.split(".")[0]
                if root_mod not in ALLOWED_MODULES:
                    raise ValueError(f"Không được phép import module '{alias.name}' trong sandbox.")
        elif isinstance(node, ast.ImportFrom):
            root_mod = (node.module or "").split(".")[0]
            if root_mod not in ALLOWED_MODULES:
                raise ValueError(f"Không được phép import từ '{node.module}' trong sandbox.")
        elif isinstance(node, ast.Attribute):
            if node.attr.startswith("__") or node.attr in {"gi_frame", "gi_code", "f_globals", "f_builtins"}:
                raise ValueError(f"Truy cập thuộc tính '{node.attr}' bị chặn trong sandbox.")
        elif isinstance(node, ast.Name):
            if node.id.startswith("__") and node.id != "__name__":
                raise ValueError(f"Định danh '{node.id}' bị chặn trong sandbox.")
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in BLOCKED_CALLS:
                raise ValueError(f"Hàm '{node.func.id}' bị chặn trong sandbox.")
    return tree

def safe_import(name, globals=None, locals=None, fromlist=(), level=0):
    root_mod = str(name).split(".")[0]
    if root_mod not in ALLOWED_MODULES:
        raise ImportError(f"Module '{name}' bị chặn trong sandbox.")
    return __import__(name, globals, locals, fromlist, level)

SAFE_BUILTINS = {
    "abs": abs,
    "all": all,
    "any": any,
    "bin": bin,
    "bool": bool,
    "chr": chr,
    "dict": dict,
    "divmod": divmod,
    "enumerate": enumerate,
    "filter": filter,
    "float": float,
    "format": format,
    "frozenset": frozenset,
    "hex": hex,
    "int": int,
    "isinstance": isinstance,
    "len": len,
    "list": list,
    "map": map,
    "max": max,
    "min": min,
    "next": next,
    "oct": oct,
    "ord": ord,
    "pow": pow,
    "print": lambda *a, **kw: None,
    "range": range,
    "reversed": reversed,
    "round": round,
    "set": set,
    "slice": slice,
    "sorted": sorted,
    "str": str,
    "sum": sum,
    "tuple": tuple,
    "zip": zip,
    "True": True,
    "False": False,
    "None": None,
    "__import__": safe_import,
    "Exception": Exception,
    "ValueError": ValueError,
    "TypeError": TypeError,
    "IndexError": IndexError,
    "KeyError": KeyError,
    "ZeroDivisionError": ZeroDivisionError,
}

def fmt(value):
    if value is None:
        return "None"
    if isinstance(value, bool):
        return "true" if value else "false"
    if isinstance(value, str):
        return value
    try:
        return json.dumps(value, ensure_ascii=False)
    except Exception:
        return str(value)

def clip(text):
    s = str(text or "")
    return s[:300] + "…" if len(s) > 300 else s

def main():
    payload = json.loads(sys.stdin.read())
    code = payload.get("code", "")
    fn_name = payload.get("fnName", "solve")
    tests = payload.get("tests", [])

    try:
        tree = check_ast(code)
    except SyntaxError as exc:
        print(json.dumps({"compileError": f"Lỗi cú pháp dòng {exc.lineno}: {exc.msg}"}))
        return
    except Exception as exc:
        print(json.dumps({"compileError": str(exc)}))
        return

    env = {"__builtins__": SAFE_BUILTINS, "__name__": "__sandbox__"}
    try:
        compiled = compile(tree, "<solution.py>", "exec")
        exec(compiled, env, env)
    except Exception as exc:
        print(json.dumps({"compileError": f"Lỗi khi nạp mã nguồn: {exc}"}))
        return

    fn = env.get(fn_name)
    if not callable(fn):
        print(json.dumps({"notFound": True, "results": []}))
        return

    results = []
    for t in tests:
        args = t.get("args") or []
        expected_raw = t.get("expected")
        expected = fmt(expected_raw)
        try:
            got_val = fn(*args)
            got = fmt(got_val)
            results.append({
                "passed": got == expected,
                "got": clip(got),
                "expected": clip(expected),
                "error": None,
            })
        except Exception as exc:
            results.append({
                "passed": False,
                "got": "",
                "expected": clip(expected),
                "error": str(exc),
            })

    print(json.dumps({"notFound": False, "results": results}, ensure_ascii=False))

if __name__ == "__main__":
    main()
`;

export function gradePython({ exercise, code }) {
  const total = exercise.tests.length;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'codeskill-py-'));
  const runnerFile = path.join(dir, 'runner.py');
  fs.writeFileSync(runnerFile, RUNNER_PY, 'utf8');

  const payload = JSON.stringify({
    code,
    fnName: exercise.fnName || 'solve',
    tests: exercise.tests.map((t) => ({ args: t.args || [], expected: t.expected })),
  });

  const timeoutMs = Math.min(TOTAL_TIMEOUT_MS, Math.max(TEST_TIMEOUT_MS, total * TEST_TIMEOUT_MS));

  return new Promise((resolve) => {
    let child;
    try {
      // -I: isolated mode; -B: no .pyc; -S: skip site module; stripped env
      child = spawn(pythonPath(), ['-I', '-B', '-S', runnerFile], {
        cwd: dir,
        env: { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
        windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe'],
      });
    } catch (err) {
      cleanup();
      resolve({ status: 'error', results: [], passed: 0, total, score: 0, error: String(err.message || err) });
      return;
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let settled = false;

    function cleanup() {
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ }
    }

    function finish(val) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      cleanup();
      resolve(val);
    }

    const timer = setTimeout(() => {
      timedOut = true;
      try { child.kill(); } catch { /* ignore */ }
      finish({
        status: 'timeout',
        results: [],
        passed: 0,
        total,
        score: 0,
        error: `Bài làm Python chạy quá ${timeoutMs}ms và đã bị dừng.`,
      });
    }, timeoutMs);

    child.stdout.on('data', (chunk) => {
      if (stdout.length < OUTPUT_LIMIT) stdout += chunk;
    });
    child.stderr.on('data', (chunk) => {
      if (stderr.length < OUTPUT_LIMIT) stderr += chunk;
    });
    child.stdin.on('error', () => {});

    child.on('error', (err) => {
      finish({ status: 'error', results: [], passed: 0, total, score: 0, error: 'Không chạy được Python sandbox: ' + err.message });
    });

    child.on('close', () => {
      if (timedOut) return;
      let parsed = null;
      try {
        parsed = JSON.parse(stdout);
      } catch {
        /* handled below */
      }

      if (!parsed) {
        finish({
          status: 'error',
          results: [],
          passed: 0,
          total,
          score: 0,
          error: 'Máy chấm Python không trả về kết quả hợp lệ. ' + (stderr ? stderr.trim().slice(0, 300) : ''),
        });
        return;
      }

      if (parsed.compileError) {
        finish({
          status: 'error',
          results: [],
          passed: 0,
          total,
          score: 0,
          error: parsed.compileError,
        });
        return;
      }

      if (parsed.notFound) {
        finish({
          status: 'error',
          results: [],
          passed: 0,
          total,
          score: 0,
          error: `Chưa tìm thấy hàm ${exercise.fnName || 'solve'}.`,
        });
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
