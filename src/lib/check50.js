// Mô phỏng check50 của CS50 cho bản demo frontend.
// Chạy các test-case cục bộ và trình bày kết quả theo kiểu check50.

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
