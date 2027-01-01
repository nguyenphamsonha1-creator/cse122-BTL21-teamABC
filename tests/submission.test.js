import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  resolveActiveUser,
  createSubmissionRecord,
  getSubmissionsForUser,
} from "../src/lib/submission.js";

const users = [
  { id: "sv01", name: "Nguyễn Minh Khoa", email: "khoa.nm24@sv.edu.vn", role: "student" },
  { id: "sv02", name: "Lê Thu Hà", email: "ha.lt24@sv.edu.vn", role: "student" },
  { id: "gv01", name: "TS. Trần Hoàng Nam", email: "nam.th@gv.edu.vn", role: "lecturer" },
];

describe("resolveActiveUser", () => {
  it("lấy user hiện hành từ session.currentUser.id", () => {
    const session = { currentUser: { id: "sv02" } };
    const user = resolveActiveUser(users, session, "student");
    expect(user.id).toBe("sv02");
    expect(user.name).toBe("Lê Thu Hà");
  });

  it("fallback lấy user từ session.activeUserEmail", () => {
    const session = { activeUserEmail: "khoa.nm24@sv.edu.vn" };
    const user = resolveActiveUser(users, session, "student");
    expect(user.id).toBe("sv01");
  });

  it("fallback lấy user đầu tiên có role khi không có session", () => {
    const session = {};
    const user = resolveActiveUser(users, session, "student");
    expect(user.id).toBe("sv01");
  });
});

describe("createSubmissionRecord", () => {
  it("ghi đúng studentId, studentName, studentEmail của user hiện hành", () => {
    const session = { currentUser: { id: "sv02", email: "ha.lt24@sv.edu.vn" } };
    const assignment = { id: "ass-1", title: "Kiểm tra số nguyên tố", language: "python" };
    const sub = createSubmissionRecord({
      assignment,
      code: "def solve(): ...",
      users,
      session,
      role: "student",
      passed: 2,
      total: 3,
    });
    expect(sub.studentId).toBe("sv02");
    expect(sub.studentName).toBe("Lê Thu Hà");
    expect(sub.studentEmail).toBe("ha.lt24@sv.edu.vn");
    expect(sub.assignmentId).toBe("ass-1");
    expect(sub.status).toBe("FAIL (2/3)");
    expect(sub.score).toBe(67);
  });
});

describe("getSubmissionsForUser", () => {
  const submissions = [
    { id: "sub-1", studentId: "sv01", studentEmail: "khoa.nm24@sv.edu.vn", assignmentTitle: "Bài A", status: "PASS (3/3)" },
    { id: "sub-2", studentId: "sv02", studentEmail: "ha.lt24@sv.edu.vn", assignmentTitle: "Bài B", status: "FAIL (1/3)" },
    { id: "sub-3", studentId: "sv01", studentEmail: "khoa.nm24@sv.edu.vn", assignmentTitle: "Bài C", status: "PASS (2/2)" },
    { id: "sub-4", studentId: "", studentEmail: "khoa.nm24@sv.edu.vn", assignmentTitle: "Bài D (không có studentId)", status: "PASS (1/1)" },
  ];

  it("lọc đúng submissions của user hiện hành theo studentId", () => {
    const user = { id: "sv01", email: "khoa.nm24@sv.edu.vn" };
    const result = getSubmissionsForUser(submissions, user);
    expect(result.map((s) => s.id)).toEqual(["sub-1", "sub-3", "sub-4"]);
  });

  it("không trả submissions của sinh viên khác", () => {
    const user = { id: "sv02", email: "ha.lt24@sv.edu.vn" };
    const result = getSubmissionsForUser(submissions, user);
    expect(result.map((s) => s.id)).toEqual(["sub-2"]);
  });

  it("trả mảng rỗng khi user không có submission nào", () => {
    const user = { id: "sv99", email: "none@sv.edu.vn" };
    const result = getSubmissionsForUser(submissions, user);
    expect(result).toEqual([]);
  });
});

describe("Trang sinh viên chỉ đọc submissions của mình (P2.4)", () => {
  const pages = [
    "notifications.js",
    "student-code-editor.js",
    "student-problem-list.js",
    "student-today.js",
  ];

  it.each(pages)("%s lọc bài nộp theo user hiện hành (không đọc db.submissions thô)", (file) => {
    const source = readFileSync(resolve("src/pages", file), "utf8");
    expect(source, `${file} chưa dùng getSubmissionsForUser`).toContain(
      "getSubmissionsForUser",
    );
  });

  it.each(["student-problem-list.js", "student-today.js"])(
    "%s dùng resolveActiveUser thay cho cách tìm student đầu tiên trong db.users",
    (file) => {
      const source = readFileSync(resolve("src/pages", file), "utf8");
      expect(source, `${file} chưa dùng resolveActiveUser`).toContain(
        "resolveActiveUser",
      );
      expect(source, `${file} còn hàm currentStudent tìm student đầu tiên`).not.toMatch(
        /db\.users\.find\(\s*\(user\) => user\.role === "student"\s*\)/,
      );
    },
  );
});
