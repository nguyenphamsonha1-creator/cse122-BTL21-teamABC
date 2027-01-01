import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const db = JSON.parse(readFileSync(resolve("db.json"), "utf8"));

describe("assignment starterCode", () => {
  it("ass-1 không chứa lời giải tính tổng số chẵn trong starterCode", () => {
    const ass1 = db.assignments.find((a) => a.id === "ass-1");
    expect(ass1).toBeTruthy();
    expect(ass1.starterCode).not.toContain("range(2, n + 1, 2)");
    expect(ass1.starterCode).not.toContain("total += i");
    expect(ass1.starterCode).toContain("def solve(n):");
  });

  it("ass-2 không chứa lời giải kiểm tra số nguyên tố trong starterCode", () => {
    const ass2 = db.assignments.find((a) => a.id === "ass-2");
    expect(ass2).toBeTruthy();
    expect(ass2.starterCode).not.toContain("n % i == 0");
    expect(ass2.starterCode).not.toContain("i <= n / i");
    expect(ass2.starterCode).toContain("bool isPrime(int n)");
  });

  it("mọi bài tập trong db.json đều giữ khung starterCode khác rỗng", () => {
    for (const assignment of db.assignments) {
      expect(typeof assignment.starterCode).toBe("string");
      expect(assignment.starterCode.trim().length).toBeGreaterThan(0);
    }
  });
});
