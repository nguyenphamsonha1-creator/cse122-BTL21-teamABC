import { describe, expect, it } from "vitest";
import {
  createSubmissionRecord,
  resolveActiveUser,
} from "../src/lib/submission.js";

const USERS = [
  { id: "sv01", name: "Nguyễn Minh Khoa", email: "khoa@sv.edu.vn", role: "student" },
  { id: "sv02", name: "Trần Thị Lan", email: "lan@sv.edu.vn", role: "student" },
  { id: "gv01", name: "TS. Trần Hoàng Nam", email: "nam@gv.edu.vn", role: "lecturer" },
];

const ASSIGNMENT = {
  id: "ass-1",
  title: "Tính tổng 1..n",
  language: "python",
};

describe("submission record builder", () => {
  it("chọn đúng người đang đăng nhập theo email/id/currentUser trong session", () => {
    expect(resolveActiveUser(USERS, { activeUserEmail: "lan@sv.edu.vn" }, "student")?.id).toBe("sv02");
    expect(resolveActiveUser(USERS, { activeUserId: "sv02" }, "student")?.email).toBe("lan@sv.edu.vn");
    expect(
      resolveActiveUser(
        USERS,
        { currentUser: { id: "sv99", name: "Lê Văn A", email: "a@sv.edu.vn" } },
        "student",
      ),
    ).toEqual({ id: "sv99", name: "Lê Văn A", email: "a@sv.edu.vn" });
  });

  it("fallback về user đầu tiên cùng vai trò nếu session chưa có thông tin user", () => {
    expect(resolveActiveUser(USERS, {}, "student")?.id).toBe("sv01");
    expect(resolveActiveUser(USERS, {}, "lecturer")?.id).toBe("gv01");
  });

  it("lưu đầy đủ người nộp, code, assignmentId và thời gian thật", () => {
    const fixedNow = new Date("2026-12-31T13:30:45.000Z");
    const record = createSubmissionRecord({
      assignment: ASSIGNMENT,
      code: "print(sum(range(1, 6)))",
      results: [{ expected: "15", actual: "15", passed: true }],
      passed: 1,
      total: 1,
      pasteAlert: true,
      users: USERS,
      session: { activeUserEmail: "lan@sv.edu.vn" },
      role: "student",
      now: fixedNow,
    });

    expect(record.studentId).toBe("sv02");
    expect(record.studentName).toBe("Trần Thị Lan");
    expect(record.studentEmail).toBe("lan@sv.edu.vn");
    expect(record.assignmentId).toBe("ass-1");
    expect(record.assignmentTitle).toBe("Tính tổng 1..n");
    expect(record.language).toBe("python");
    expect(record.code).toBe("print(sum(range(1, 6)))");
    expect(record.status).toBe("PASS (1/1)");
    expect(record.score).toBe(100);
    expect(record.pasteAlert).toBe(true);
    expect(record.submittedAt).toBe("2026-12-31T13:30:45.000Z");
    expect(record.time).not.toBe("Vừa xong");
    expect(record.time.length).toBeGreaterThan(5);
    expect(record.id).toBe(`sub-${fixedNow.getTime()}`);
  });
});
