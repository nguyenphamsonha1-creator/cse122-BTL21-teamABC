const pythonUrl = new URL("../assets/micropython-wasi/micropython.wasm", import.meta.url);
const encoder = new TextEncoder();
const OUTPUT_LIMIT = 8192;

async function getProgram(language, source) {
  if (language === "python") {
    const response = await fetch(pythonUrl);
    if (!response.ok) throw new Error("Không tải được MicroPython.");
    const module = await WebAssembly.compile(await response.arrayBuffer());

    // The WASI argv shim uses character lengths. Pass the source as ASCII, including for UTF-8 text.
    const bytes = Array.from(encoder.encode(source), (byte) => `\\x${byte.toString(16).padStart(2, "0")}`).join("");
    const script = `exec(compile(b"${bytes}", "main.py", "exec"))`;
    return { module, args: ["micropython", "-X", "heapsize=16777216", "-c", script], diagnostics: "" };
  }

  const { compile } = import.meta.env
    ? await import("browsercc")
    : await import("https://cdn.jsdelivr.net/npm/browsercc@0.1.1/dist/index.js");
  const { module, compileOutput } = await compile({
    source,
    fileName: "main.cpp",
    flags: ["-std=c++20", "-fno-exceptions", "-Wl,--max-memory=67108864"],
  });
  return { module, args: ["main"], diagnostics: compileOutput.slice(0, OUTPUT_LIMIT) };
}

async function execute(program, input, { ConsoleStdout, File, OpenFile, WASI }) {
  const stdout = new TextDecoder();
  const stderr = new TextDecoder();
  const result = { stdout: "", stderr: "", exitCode: null, error: "" };
  let bytesRemaining = OUTPUT_LIMIT;
  const capture = (stream, decoder) => new ConsoleStdout((bytes) => {
    const accepted = bytes.subarray(0, bytesRemaining);
    result[stream] += decoder.decode(accepted, { stream: true });
    bytesRemaining -= accepted.length;
    if (accepted.length !== bytes.length) {
      throw new Error("Đã vượt giới hạn output 8 KiB.");
    }
  });
  const stdin = new OpenFile(new File(encoder.encode(input), { readonly: true }));
  // Only stdio is exposed. There are no host files, directories, or environment variables.
  const wasi = new WASI(program.args, [], [stdin, capture("stdout", stdout), capture("stderr", stderr)]);
  try {
    const instance = await WebAssembly.instantiate(program.module, {
      wasi_snapshot_preview1: wasi.wasiImport,
      micropython_wasm: {
        host_result_cap: () => 0,
        host_call: () => { throw new Error("Sandbox không cho phép gọi hàm bên ngoài."); },
      },
    });
    result.exitCode = wasi.start(instance);
  } catch (error) {
    result.error = error.message;
  }
  result.stdout += stdout.decode();
  result.stderr += stderr.decode();
  return result;
}

self.addEventListener("message", async ({ data: { language, source, inputs } }) => {
  try {
    const program = await getProgram(language, source);
    self.postMessage({ type: "prepared", diagnostics: program.diagnostics, compiled: !!program.module });
    if (program.module) {
      const wasiShim = import.meta.env
        ? await import("@bjorn3/browser_wasi_shim")
        : await import("https://cdn.jsdelivr.net/npm/@bjorn3/browser_wasi_shim@0.4.2/dist/index.js");
      for (const input of inputs) {
        self.postMessage({ type: "executing" });
        self.postMessage({ type: "result", result: await execute(program, input, wasiShim) });
      }
    }
    self.postMessage({ type: "done" });
  } catch (error) {
    self.postMessage({ type: "error", message: error.message });
  }
}, { once: true });
