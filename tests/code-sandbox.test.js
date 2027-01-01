import { describe, expect, it } from "vitest";
import { runInSandbox, sandboxTestInput } from "../src/lib/code-sandbox.js";

describe("IDE sandbox inputs", () => {
  it("passes stdin when present and otherwise uses input verbatim without rule rewriting", () => {
    expect(sandboxTestInput({ input: "n = 17", rule: "prime_17" })).toBe("n = 17");
    expect(sandboxTestInput({ input: "[5, 9, -2, 7]", rule: "second_max" })).toBe("[5, 9, -2, 7]");
    expect(sandboxTestInput({ input: "n = 17", rule: "custom" })).toBe("n = 17");
    expect(sandboxTestInput({ input: "Displayed", stdin: "", rule: "custom" })).toBe("");
    expect(sandboxTestInput({ input: "n = 17", stdin: "42", rule: "prime_17" })).toBe("42");
  });

  it("rejects unsupported languages and oversized jobs before spawning a worker", () => {
    expect(() => runInSandbox("javascript", "", [""])).toThrow("Python và C++");
    expect(() => runInSandbox("cpp", "a".repeat(32 * 1024 + 1), [""])).toThrow("32 KiB");
    expect(() => runInSandbox("python", "", ["a".repeat(8193)])).toThrow("8 KiB");
    expect(() => runInSandbox("python", "", Array(21).fill(""))).toThrow("20 lượt chạy");
  });
});
