/**
 * Format a simulated check50 report from assignment test results.
 * @param {string} assignmentTitle
 * @param {Array<{ input?: string, expected?: string, actual?: string, passed?: boolean }>} results
 * @returns {string}
 */
export function buildCheck50Text(assignmentTitle, results = []) {
  const lines = [`check50 · ${assignmentTitle || "Bài tập"}`];
  results.forEach((result, index) => {
    const mark = result.passed ? ":)" : ":(";
    lines.push(
      `${mark} test_${index + 1}  input: ${result.input ?? "?"}  |  expected: ${result.expected ?? "?"}  |  actual: ${result.actual ?? "?"}`,
    );
  });
  const passed = results.filter((result) => result.passed).length;
  lines.push(
    passed === results.length && results.length
      ? `OK · Đạt ${passed}/${results.length} test`
      : `FAIL · Đạt ${passed}/${results.length} test`,
  );
  return lines.join("\n");
}

// Mô phỏng check50 của CS50 cho bản demo frontend.
export function runCheck50(problemTitle, results) {
  const list = Array.isArray(results) ? results : [];
  const passed = list.filter((item) => item.passed).length;
  const total = list.length;
  const lines = [`check50 ${problemTitle || "problem"}...`, ""];
  list.forEach((item, index) => {
    lines.push(
      `  ${item.passed ? ":) PASS" : ":( FAIL"}  Test #${index + 1}` +
        (item.passed
          ? ""
          : ` (mong đợi: ${item.expected ?? ""}, nhận: ${item.error || item.got || item.actual || ""})`),
    );
  });
  lines.push("", `Tổng kết check50: ${passed}/${total} test đạt.`);
  return { passed, total, ok: total > 0 && passed === total, lines };
}
