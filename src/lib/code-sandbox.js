const MAX_SOURCE_BYTES = 32 * 1024;
const MAX_INPUT_BYTES = 8 * 1024;
const MAX_CASES = 20;
const PREPARATION_TIMEOUT_MS = 60_000;
const EXECUTION_TIMEOUT_MS = 4_000;
const encoder = new TextEncoder();

export function sandboxTestInput(testCase) {
  const input = String(testCase.stdin ?? testCase.input ?? "");
  if (testCase.stdin != null) return input;
  if (["even_sum", "even_sum_5", "zero", "prime_17", "prime_1", "prime_9"].includes(testCase.rule)) {
    return input.match(/^\s*n\s*=\s*(-?\d+)\s*$/)?.[1] ?? input;
  }
  if (["second_max", "all_same"].includes(testCase.rule) && /^\s*\[\s*-?\d+(?:\s*,\s*-?\d+)*\s*\]\s*$/.test(input)) {
    const values = input.match(/-?\d+/g);
    return `${values.length}\n${values.join(" ")}`;
  }
  return input;
}

export function runInSandbox(language, source, inputs, onProgress) {
  if (!["python", "cpp"].includes(language)) {
    throw new Error("Sandbox hỗ trợ Python và C++.");
  }
  if (encoder.encode(source).length > MAX_SOURCE_BYTES) {
    throw new Error("Mã nguồn vượt giới hạn 32 KiB.");
  }
  if (!inputs.length || inputs.length > MAX_CASES || inputs.some((input) => encoder.encode(input).length > MAX_INPUT_BYTES)) {
    throw new Error("Sandbox hỗ trợ tối đa 20 lượt chạy, mỗi đầu vào không quá 8 KiB.");
  }

  const worker = new Worker(new URL("./code-sandbox.worker.js", import.meta.url), { type: "module" });
  return new Promise((resolve, reject) => {
    const results = [];
    let diagnostics = "";
    let compiled = false;
    let timeout;

    function finish(error) {
      clearTimeout(timeout);
      worker.terminate();
      if (error) reject(new Error(error));
      else resolve({ compiled, diagnostics, results });
    }

    function setDeadline(ms, message) {
      clearTimeout(timeout);
      timeout = setTimeout(() => finish(message), ms);
    }

    setDeadline(PREPARATION_TIMEOUT_MS, "Hết thời gian tải hoặc biên dịch chương trình.");
    worker.addEventListener("error", (event) => finish(event.message || "Không khởi động được sandbox."), { once: true });
    worker.addEventListener("messageerror", () => finish("Không đọc được kết quả sandbox."), { once: true });
    worker.addEventListener("message", ({ data }) => {
      switch (data.type) {
        case "prepared":
          ({ diagnostics, compiled } = data);
          break;
        case "executing":
          setDeadline(EXECUTION_TIMEOUT_MS, `Lượt chạy ${results.length + 1} vượt giới hạn 4 giây.`);
          onProgress?.(results.length + 1);
          break;
        case "result":
          results.push(data.result);
          break;
        case "done":
          finish();
          break;
        case "error":
          finish(data.message);
          break;
      }
    });
    worker.postMessage({ language, source, inputs });
  });
}
