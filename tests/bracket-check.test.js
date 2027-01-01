import { describe, expect, it } from "vitest";
import { checkBrackets } from "../src/lib/bracket-check.js";

describe("bracket checker", () => {
  it("chấp nhận mã nguồn có các cặp ngoặc hợp lệ", () => {
    expect(checkBrackets("def f(a):\n  return [a, {'k': (1 + 2)}]", "python")).toEqual({
      ok: true,
      errors: [],
    });
    expect(checkBrackets("int main() { int a[3] = {1, 2, 3}; return 0; }", "cpp")).toEqual({
      ok: true,
      errors: [],
    });
  });

  it("phát hiện thiếu ngoặc đóng và sai thứ tự ngoặc", () => {
    const missing = checkBrackets("def f(x):\n  return (x + 1", "python");
    expect(missing.ok).toBe(false);
    expect(missing.errors.length).toBeGreaterThan(0);

    const wrongOrder = checkBrackets("int main() { return )(; }", "cpp");
    expect(wrongOrder.ok).toBe(false);

    const mismatched = checkBrackets("([)]", "python");
    expect(mismatched.ok).toBe(false);
  });

  it("bỏ qua dấu ngoặc nằm trong chuỗi và chú thích Python", () => {
    const code = '# comment with ( { [\ns = "text with ) } ]"\nprint(s)';
    expect(checkBrackets(code, "python")).toEqual({
      ok: true,
      errors: [],
    });
  });

  it("bỏ qua dấu ngoặc nằm trong chuỗi và chú thích C++", () => {
    const code = '// ({\n/* ) ] */\nconst char* s = "({[";\nint main() { return 0; }';
    expect(checkBrackets(code, "cpp")).toEqual({
      ok: true,
      errors: [],
    });
  });
});
