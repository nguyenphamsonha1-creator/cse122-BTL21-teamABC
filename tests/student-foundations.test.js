import { describe, it, expect, beforeEach, vi } from "vitest";
import DEFAULT_DB from "../db.json" with { type: "json" };
import {
  ensureCoursesData,
  getCourses,
  getCourse,
  lessonsForCourse,
  chaptersForCourse,
  assignmentsForCourse,
  languageLabel,
} from "../src/lib/course-store.js";
import {
  groupQuizChapters,
  filterQuestionsForChapter,
  gradeQuiz,
} from "../src/lib/quiz-bank.js";

function jsonResponse(data) {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}
import {
  buildGameQuestions,
  xpForRound,
  getRankedLeaderboard,
} from "../src/lib/practice-game.js";
import {
  getActiveSessions,
  validateCheckIn,
  getAttendanceStats,
  hasAttended,
} from "../src/lib/student-attendance.js";
import {
  markLessonRead,
  isLessonRead,
  addXp,
  getXp,
  touchStreak,
  getStreak,
  recordQuizResult,
  getLatestQuizResult,
  addReadingSeconds,
  getReadingSeconds,
} from "../src/lib/learning-progress.js";

function installLocalStorage() {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
  return store;
}

describe("Student foundation data and stores", () => {
  beforeEach(() => {
    installLocalStorage();
  });

  it("db.json has courses, quiz questions, attendance and notifications", () => {
    expect(Array.isArray(DEFAULT_DB.courses)).toBe(true);
    expect(DEFAULT_DB.courses.length).toBeGreaterThanOrEqual(4);
    expect(DEFAULT_DB.quizQuestions.length).toBeGreaterThanOrEqual(10);
    expect(DEFAULT_DB.attendanceSessions.length).toBeGreaterThanOrEqual(2);
    expect(DEFAULT_DB.leaderboard.length).toBeGreaterThanOrEqual(3);
    expect(DEFAULT_DB.notifications.length).toBeGreaterThanOrEqual(2);
  });

  it("course store groups lessons and assignments by course", async () => {
    vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
      const text = String(url);
      if (text.includes("/courses")) return jsonResponse(DEFAULT_DB.courses);
      if (text.includes("/lessons")) return jsonResponse(DEFAULT_DB.lessons);
      if (text.includes("/assignments")) return jsonResponse(DEFAULT_DB.assignments);
      return jsonResponse([]);
    });
    await ensureCoursesData();
    expect(getCourses().length).toBeGreaterThanOrEqual(4);
    expect(getCourse("py-basic")?.title).toBe("Python cơ bản");
    expect(lessonsForCourse("py-basic").length).toBeGreaterThanOrEqual(2);
    expect(chaptersForCourse("py-basic").length).toBeGreaterThanOrEqual(1);
    expect(assignmentsForCourse("cpp-basic").every((a) => a.language === "cpp")).toBe(true);
    expect(languageLabel("cpp")).toBe("C++");
  });

  it("quiz bank groups chapters and grades answers", () => {
    const questions = DEFAULT_DB.quizQuestions;
    expect(questions.length).toBeGreaterThanOrEqual(10);
    const chapters = groupQuizChapters(questions);
    expect(chapters.length).toBeGreaterThanOrEqual(3);
    const chapter = chapters[0];
    const chapterQuestions = filterQuestionsForChapter(
      questions,
      chapter.courseId,
      chapter.chapterId,
    );
    expect(chapterQuestions.length).toBe(chapter.count);
    const answers = chapterQuestions.map((q) => q.correctAnswer);
    const graded = gradeQuiz(chapterQuestions, answers);
    expect(graded.correct).toBe(chapterQuestions.length);
    expect(graded.score).toBe(100);
    const wrong = gradeQuiz(chapterQuestions, chapterQuestions.map(() => null));
    expect(wrong.correct).toBe(0);
    expect(wrong.score).toBe(0);
    expect(groupQuizChapters([])).toEqual([]);
  });

  it("practice game builds a round and ranks the leaderboard", () => {
    const round = buildGameQuestions({ questions: DEFAULT_DB.quizQuestions, limit: 5 });
    expect(round.length).toBe(5);
    expect(new Set(round.map((item) => item.id)).size).toBe(5);
    expect(buildGameQuestions({ questions: [], limit: 5 })).toEqual([]);
    expect(xpForRound(3)).toBe(60);
    const ranked = getRankedLeaderboard(DEFAULT_DB.leaderboard, {
      name: "Sinh viên thử",
      xp: 99999,
    });
    expect(ranked[0].isCurrent).toBe(true);
    expect(ranked[0].rank).toBe(1);
    for (let i = 1; i < ranked.length; i += 1) {
      expect(ranked[i - 1].xp).toBeGreaterThanOrEqual(ranked[i].xp);
    }
    expect(getRankedLeaderboard([], {})).toEqual([]);
  });

  it("attendance accepts the open session code once", () => {
    const sessions = DEFAULT_DB.attendanceSessions;
    const records = DEFAULT_DB.attendanceRecords.slice();
    const active = getActiveSessions(sessions);
    expect(active.length).toBeGreaterThanOrEqual(1);
    const session = active[0];
    expect(
      validateCheckIn({ code: "ZZZZZZ", studentId: "sv01", sessions, records }).ok,
    ).toBe(false);
    const check = validateCheckIn({
      code: session.code.toLowerCase(),
      studentId: "sv01",
      sessions,
      records,
    });
    expect(check.ok).toBe(true);
    records.push(check.record);
    expect(hasAttended(records, session.id, "sv01")).toBe(true);
    const duplicate = validateCheckIn({
      code: session.code,
      studentId: "sv01",
      sessions,
      records,
    });
    expect(duplicate.ok).toBe(false);
    expect(duplicate.message).toContain("đã điểm danh");
    const stats = getAttendanceStats(sessions, records, "sv01");
    expect(stats.attended).toBeGreaterThanOrEqual(1);
    expect(stats.total).toBeGreaterThanOrEqual(stats.attended);
  });

  it("learning progress stores lessons, XP, quiz results and reading time", () => {
    markLessonRead("les-1");
    expect(isLessonRead("les-1")).toBe(true);
    expect(isLessonRead("les-2")).toBe(false);

    addXp(30);
    expect(getXp()).toBe(30);

    recordQuizResult({ courseId: "py-basic", chapterId: "chuong-1", correct: 4, total: 5 });
    const latest = getLatestQuizResult("py-basic", "chuong-1");
    expect(latest.score).toBe(80);
    expect(latest.correct).toBe(4);

    addReadingSeconds("les-1", 15);
    expect(getReadingSeconds("les-1")).toBe(15);

    touchStreak();
    expect(getStreak()).toBe(1);
    expect(Array.isArray(DEFAULT_DB.assignments)).toBe(true);
  });
});
