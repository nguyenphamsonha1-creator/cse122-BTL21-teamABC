import { db, DEFAULT_DB } from "./db.js";

const FALLBACK_LEADERBOARD = [
  { name: "Nguyễn Minh Khoa", xp: 1450 },
  { name: "Lê Thu Hà", xp: 1320 },
  { name: "Phạm Quốc Anh", xp: 1180 },
];

/**
 * Shuffle a copy of an array.
 */
export function shuffleArray(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Build a random set of game questions from a pre-fetched list,
 * preferring the selected course.
 * @param {{ questions?: Array<Record<string, any>>, courseId?: string, limit?: number }} options
 */
export function buildGameQuestions({ questions = [], courseId = "", limit = 5 } = {}) {
  const all = Array.isArray(questions) ? questions : [];
  if (!all.length) return [];
  const preferred = courseId
    ? all.filter((question) => (question.courseId || "py-basic") === courseId)
    : [];
  const pool = preferred.length >= 2 ? preferred : all;
  return shuffleArray(pool)
    .slice(0, limit)
    .map((question) => ({
      id: question.id,
      question: question.question,
      options: question.options,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation || "",
      courseId: question.courseId || "py-basic",
    }));
}

/**
 * XP earned for one correct answer.
 */
export const XP_PER_CORRECT = 20;

export function xpForRound(correct) {
  return Math.max(0, Number(correct) || 0) * XP_PER_CORRECT;
}

/**
 * Leaderboard from db.json (with fallback when stored data is older).
 */
export function getLeaderboard() {
  if (Array.isArray(db.leaderboard) && db.leaderboard.length) {
    return db.leaderboard;
  }
  if (Array.isArray(DEFAULT_DB.leaderboard) && DEFAULT_DB.leaderboard.length) {
    return DEFAULT_DB.leaderboard;
  }
  return FALLBACK_LEADERBOARD;
}

/**
 * Leaderboard sorted by XP plus the current student's live XP.
 * @param {{ name?: string, xp?: number }} current
 */
export function getRankedLeaderboard(current = {}) {
  const entries = getLeaderboard().map((item) => ({
    name: item.name,
    xp: Number(item.xp) || 0,
  }));
  if (current.name && !entries.some((item) => item.name === current.name)) {
    entries.push({ name: current.name, xp: Number(current.xp) || 0 });
  }
  return entries
    .sort((a, b) => b.xp - a.xp)
    .map((item, index) => ({
      ...item,
      rank: index + 1,
      isCurrent: Boolean(current.name && item.name === current.name),
    }));
}
