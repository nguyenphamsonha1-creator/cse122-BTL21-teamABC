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
