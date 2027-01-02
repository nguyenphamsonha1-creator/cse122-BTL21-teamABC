import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { DB_STORAGE_KEY, hydrateDB } from "../src/lib/db.js";

const rawDb = JSON.parse(readFileSync(resolve("db.json"), "utf8"));

function expectUniqueIds(items, label) {
  expect(Array.isArray(items), `${label} phải là mảng`).toBe(true);
  const seen = new Set();
  for (const item of items) {
    expect(typeof item.id, `${label} có bản ghi thiếu id`).toBe("string");
    expect(item.id.trim().length, `${label} có id rỗng`).toBeGreaterThan(0);
    expect(seen.has(item.id), `${label} bị trùng id: ${item.id}`).toBe(false);
    seen.add(item.id);
  }
  return seen;
}

describe("P4.2: cấu trúc chuẩn hóa db.json", () => {
  it("đủ 8 thực thể chính và số lượng bản ghi đúng yêu cầu", () => {
    expect(Array.isArray(rawDb.users)).toBe(true);
    expect(rawDb.users.length).toBeGreaterThanOrEqual(6);
    expect(rawDb.users.some((u) => u.role === "student")).toBe(true);
    expect(rawDb.users.some((u) => u.role === "lecturer")).toBe(true);
    expect(rawDb.users.some((u) => u.role === "admin")).toBe(true);
    expect(rawDb.users.some((u) => u.disabled === true)).toBe(true);

    // Ngoại lệ: languages có đúng 2 bản ghi (python, cpp)
    expect(Array.isArray(rawDb.languages)).toBe(true);
    expect(rawDb.languages.map((l) => l.id).sort()).toEqual(["cpp", "python"]);

    expect(Array.isArray(rawDb.topics)).toBe(true);
    expect(rawDb.topics.length).toBeGreaterThanOrEqual(5);

    expect(Array.isArray(rawDb.assignments)).toBe(true);
    expect(rawDb.assignments.length).toBeGreaterThanOrEqual(5);

    expect(Array.isArray(rawDb.testCases)).toBe(true);
    expect(rawDb.testCases.length).toBeGreaterThanOrEqual(rawDb.assignments.length);

    expect(Array.isArray(rawDb.submissions)).toBe(true);
    expect(rawDb.submissions.length).toBeGreaterThanOrEqual(5);

    expect(Array.isArray(rawDb.submissionResults)).toBe(true);
    expect(rawDb.submissionResults.length).toBeGreaterThanOrEqual(rawDb.submissions.length);

    expect(Array.isArray(rawDb.notes)).toBe(true);
    expect(rawDb.notes.length).toBeGreaterThanOrEqual(1);

    expect(Array.isArray(rawDb.quizQuestions)).toBe(true);
    expect(rawDb.quizQuestions.length).toBeGreaterThanOrEqual(15);
  });

  it("không trùng id ở mọi thực thể và không trùng email ở users", () => {
    const collections = [
      "users",
      "languages",
      "topics",
      "assignments",
      "testCases",
      "submissions",
      "submissionResults",
      "notes",
      "lessons",
      "courses",
      "quizQuestions",
      "attendanceSessions",
      "attendanceRecords",
      "leaderboard",
      "notifications",
      "questions",
      "schedules",
      "feedbacks",
    ];
    for (const key of collections) {
      expectUniqueIds(rawDb[key], key);
    }

    const emails = rawDb.users.map((u) => u.email.toLowerCase());
    expect(new Set(emails).size).toBe(emails.length);
  });

  it("mọi khóa ngoại đều trỏ đúng bản ghi tồn tại", () => {
    const userIds = new Set(rawDb.users.map((u) => u.id));
    const languageIds = new Set(rawDb.languages.map((l) => l.id));
    const topicIds = new Set(rawDb.topics.map((t) => t.id));
    const assignmentIds = new Set(rawDb.assignments.map((a) => a.id));
    const testCaseIds = new Set(rawDb.testCases.map((tc) => tc.id));
    const submissionIds = new Set(rawDb.submissions.map((s) => s.id));
    const sessionIds = new Set(rawDb.attendanceSessions.map((s) => s.id));

    for (const a of rawDb.assignments) {
      expect(topicIds.has(a.topicId), `assignment ${a.id} thiếu/sai topicId`).toBe(true);
      expect(languageIds.has(a.languageId), `assignment ${a.id} thiếu/sai languageId`).toBe(true);
      expect(a.testCases, `assignment ${a.id} không được nhúng testCases`).toBeUndefined();
      expect(a.topic, `assignment ${a.id} không dùng chuỗi topic`).toBeUndefined();
      expect(a.language, `assignment ${a.id} không dùng chuỗi language`).toBeUndefined();
    }

    for (const tc of rawDb.testCases) {
      expect(assignmentIds.has(tc.assignmentId), `testCase ${tc.id} sai assignmentId`).toBe(true);
    }

    for (const s of rawDb.submissions) {
      expect(userIds.has(s.studentId), `submission ${s.id} sai studentId`).toBe(true);
      expect(assignmentIds.has(s.assignmentId), `submission ${s.id} sai assignmentId`).toBe(true);
      expect(typeof s.code).toBe("string");
      expect(s.code.trim().length).toBeGreaterThan(0);
      expect(typeof s.submittedAt).toBe("string");
      expect(Number.isNaN(Date.parse(s.submittedAt))).toBe(false);
    }

    for (const r of rawDb.submissionResults) {
      expect(submissionIds.has(r.submissionId), `result ${r.id} sai submissionId`).toBe(true);
      expect(testCaseIds.has(r.testCaseId), `result ${r.id} sai testCaseId`).toBe(true);
      expect(typeof r.passed).toBe("boolean");
    }

    for (const n of rawDb.notes) {
      expect(userIds.has(n.userId), `note ${n.id} sai userId`).toBe(true);
      expect(typeof n.content).toBe("string");
    }

    for (const rec of rawDb.attendanceRecords) {
      expect(sessionIds.has(rec.sessionId), `attendanceRecord ${rec.id} sai sessionId`).toBe(true);
      expect(userIds.has(rec.studentId), `attendanceRecord ${rec.id} sai studentId`).toBe(true);
    }

    for (const row of rawDb.leaderboard) {
      if (row.userId !== undefined) {
        expect(userIds.has(row.userId), `leaderboard ${row.id} sai userId`).toBe(true);
      }
    }
  });

  it("submissions.status khớp với tổng hợp từ submissionResults", () => {
    for (const sub of rawDb.submissions) {
      const results = rawDb.submissionResults.filter((r) => r.submissionId === sub.id);
      const expectedCases = rawDb.testCases.filter((tc) => tc.assignmentId === sub.assignmentId);
      expect(results.length, `submission ${sub.id} thiếu kết quả test`).toBe(expectedCases.length);
      const passedCount = results.filter((r) => r.passed).length;
      const total = results.length;
      const expectedStatus =
        passedCount === total ? `PASS (${passedCount}/${total})` : `FAIL (${passedCount}/${total})`;
      expect(sub.status, `submission ${sub.id} status không khớp submissionResults`).toBe(
        expectedStatus,
      );
    }
  });
});

describe("P4.2: hydrateDB và storage key v2", () => {
  it("đổi DB_STORAGE_KEY sang codeskill_db_v2", () => {
    expect(DB_STORAGE_KEY).toBe("codeskill_db_v2");
  });

  it("hydrateDB ghép lại hình dạng cũ cho các trang không cần sửa", () => {
    const hydrated = hydrateDB(rawDb);

    // notes dạng chuỗi cho profile.js và student-code-editor.js
    expect(typeof hydrated.notes).toBe("string");
    expect(hydrated.notes.length).toBeGreaterThan(0);

    // assignments có đủ topic, language, testCases đã ghép từ bảng con
    expect(hydrated.assignments.length).toBe(rawDb.assignments.length);
    for (const a of hydrated.assignments) {
      expect(typeof a.topic).toBe("string");
      expect(a.topic.length).toBeGreaterThan(0);
      expect(["python", "cpp"]).toContain(a.language);
      expect(Array.isArray(a.testCases)).toBe(true);
      expect(a.testCases.length).toBeGreaterThan(0);
    }

    // submissions có studentName, studentEmail, assignmentTitle, results
    for (const s of hydrated.submissions) {
      expect(typeof s.studentName).toBe("string");
      expect(typeof s.studentEmail).toBe("string");
      expect(typeof s.assignmentTitle).toBe("string");
      expect(Array.isArray(s.results)).toBe(true);
      expect(s.results.length).toBeGreaterThan(0);
    }
  });
});

// Lời giải mẫu CHỈ nằm trong test để xác minh expected của các bài mới.
const SAMPLE_SOLUTIONS = {
  "ass-4": {
    lang: "python",
    code: [
      "import sys",
      "def count_vowels(text):",
      "    return sum(1 for ch in text.lower() if ch in 'aeiou')",
      "print(count_vowels(sys.stdin.read().strip()))",
    ].join("\n"),
  },
  "ass-5": {
    lang: "python",
    code: [
      "import sys",
      "def sum_list(nums):",
      "    return sum(nums)",
      "parts = sys.stdin.read().split()",
      "print(sum_list([int(x) for x in parts]))",
    ].join("\n"),
  },
  "ass-6": {
    lang: "cpp",
    code: [
      "#include <iostream>",
      "#include <vector>",
      "using namespace std;",
      "int countEven(const vector<int>& values) {",
      "    int cnt = 0;",
      "    for (int v : values) if (v % 2 == 0) cnt++;",
      "    return cnt;",
      "}",
      "int main() {",
      "    int n; if (!(cin >> n)) return 0;",
      "    vector<int> values(n);",
      "    for (int& v : values) cin >> v;",
      "    cout << countEven(values) << '\\n';",
      "}",
    ].join("\n"),
  },
};

function hasCommand(cmd) {
  const res = spawnSync(cmd, ["--version"], { encoding: "utf8" });
  return !res.error && res.status === 0;
}

const HAS_RUNTIME = hasCommand("python3") && hasCommand("g++");
const IS_CI = Boolean(process.env.CI);
const runWithToolchain = !HAS_RUNTIME && !IS_CI ? it.skip : it;

function runCodeAgainstCases({ dir, id, lang, code, cases }) {
  let binPath = null;
  let pyPath = null;

  if (lang === "python") {
    pyPath = join(dir, `${id}.py`);
    writeFileSync(pyPath, code, "utf8");
  } else {
    const cppPath = join(dir, `${id}.cpp`);
    binPath = join(dir, `${id}.out`);
    writeFileSync(cppPath, code, "utf8");
    const compile = spawnSync("g++", ["-std=c++20", "-O2", cppPath, "-o", binPath], {
      encoding: "utf8",
    });
    expect(compile.status, `biên dịch ${id} lỗi: ${compile.stderr}`).toBe(0);
  }

  return cases.map((tc) => {
    const run =
      lang === "python"
        ? spawnSync("python3", [pyPath], { input: tc.stdin, encoding: "utf8" })
        : spawnSync(binPath, [], { input: tc.stdin, encoding: "utf8" });
    expect(run.status, `${id} / ${tc.id} lỗi: ${run.stderr}`).toBe(0);
    const actualOutput = run.stdout.trim();
    const passed = actualOutput === String(tc.expected).trim();
    return { tc, actualOutput, passed };
  });
}

describe("P4.2: lời giải mẫu vượt qua toàn bộ testCases của các bài mới", () => {
  runWithToolchain("chạy qua hết test case của ass-4, ass-5, ass-6", () => {
    const dir = mkdtempSync(join(tmpdir(), "codeskill-db-test-"));
    try {
      for (const [assignmentId, solution] of Object.entries(SAMPLE_SOLUTIONS)) {
        const cases = (rawDb.testCases || []).filter((tc) => tc.assignmentId === assignmentId);
        expect(cases.length, `thiếu testCases cho ${assignmentId}`).toBeGreaterThan(0);

        const outcomes = runCodeAgainstCases({
          dir,
          id: assignmentId,
          lang: solution.lang,
          code: solution.code,
          cases,
        });
        for (const { tc, actualOutput, passed } of outcomes) {
          expect(actualOutput, `${assignmentId} / ${tc.id} sai output`).toBe(
            String(tc.expected).trim(),
          );
          expect(passed, `${assignmentId} / ${tc.id} không pass`).toBe(true);
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("P4.2: code của mọi submission khớp với submissionResults", () => {
  runWithToolchain("chạy thật toàn bộ submissions đối chiếu passed và actualOutput", () => {
    const assignmentsById = new Map(rawDb.assignments.map((a) => [a.id, a]));
    const dir = mkdtempSync(join(tmpdir(), "codeskill-sub-test-"));
    try {
      for (const sub of rawDb.submissions) {
        const assignment = assignmentsById.get(sub.assignmentId);
        expect(assignment, `submission ${sub.id} thiếu assignment`).toBeTruthy();
        const cases = rawDb.testCases
          .filter((tc) => tc.assignmentId === sub.assignmentId)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        expect(cases.length, `thiếu testCases cho ${sub.assignmentId}`).toBeGreaterThan(0);

        const outcomes = runCodeAgainstCases({
          dir,
          id: sub.id,
          lang: assignment.languageId,
          code: sub.code,
          cases,
        });

        for (const { tc, actualOutput, passed } of outcomes) {
          const recorded = rawDb.submissionResults.find(
            (r) => r.submissionId === sub.id && r.testCaseId === tc.id,
          );
          expect(recorded, `thiếu submissionResult cho ${sub.id}/${tc.id}`).toBeTruthy();
          expect(recorded.actualOutput, `${sub.id}/${tc.id} sai actualOutput`).toBe(actualOutput);
          expect(recorded.passed, `${sub.id}/${tc.id} sai passed`).toBe(passed);
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
