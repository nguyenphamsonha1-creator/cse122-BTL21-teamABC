export const PROGRESS_STORAGE_KEY = "codeskill_student_progress_v1";

const storage = () => (typeof localStorage !== "undefined" ? localStorage : null);

function emptyProgress() {
  return {
    readLessons: [],
    readSeconds: {},
    quizResults: [],
    gamePlays: [],
    xp: 0,
    streak: 0,
    lastActiveDate: "",
  };
}

/**
 * Load the student's local learning progress.
 */
export function loadProgress() {
  try {
    const saved = storage()?.getItem(PROGRESS_STORAGE_KEY);
    if (!saved) return emptyProgress();
    const parsed = JSON.parse(saved);
    return { ...emptyProgress(), ...(parsed || {}) };
  } catch {
    return emptyProgress();
  }
}

/**
 * Persist the student's learning progress.
 * @param {Record<string, any>} progress
 */
export function saveProgress(progress) {
  try {
    storage()?.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ ...emptyProgress(), ...progress }),
    );
  } catch {}
}

function update(mutator) {
  const progress = loadProgress();
  mutator(progress);
  saveProgress(progress);
  return progress;
}

/**
 * Mark a lesson as read.
 * @param {string} lessonId
 */
export function markLessonRead(lessonId) {
  if (!lessonId) return loadProgress();
  return update((progress) => {
    if (!progress.readLessons.includes(lessonId)) {
      progress.readLessons.push(lessonId);
    }
  });
}

export function isLessonRead(lessonId) {
  return loadProgress().readLessons.includes(lessonId);
}

/**
 * Mark a lesson as unread.
 * @param {string} lessonId
 */
export function unmarkLessonRead(lessonId) {
  return update((progress) => {
    progress.readLessons = progress.readLessons.filter((id) => id !== lessonId);
  });
}

/**
 * Add reading time (in seconds) for a lesson.
 * @param {string} lessonId
 * @param {number} seconds
 */
export function addReadingSeconds(lessonId, seconds) {
  if (!lessonId || !seconds) return loadProgress();
  return update((progress) => {
    progress.readSeconds[lessonId] =
      (Number(progress.readSeconds[lessonId]) || 0) + Number(seconds);
  });
}

export function getReadingSeconds(lessonId) {
  return Number(loadProgress().readSeconds[lessonId]) || 0;
}

/**
 * Save a chapter quiz result.
 * @param {{ courseId: string, chapterId: string, correct: number, total: number }} result
 */
export function recordQuizResult({ courseId, chapterId, correct, total }) {
  const score = total ? Math.round((correct / total) * 100) : 0;
  return update((progress) => {
    progress.quizResults.unshift({
      courseId,
      chapterId,
      correct,
      total,
      score,
      at: new Date().toISOString(),
    });
    progress.quizResults = progress.quizResults.slice(0, 30);
  });
}

export function getQuizResults() {
  return loadProgress().quizResults;
}

/**
 * Latest quiz result for one chapter, or null.
 */
export function getLatestQuizResult(courseId, chapterId) {
  return (
    loadProgress().quizResults.find(
      (item) => item.courseId === courseId && item.chapterId === chapterId,
    ) || null
  );
}

/**
 * Save a practice game round.
 * @param {{ correct: number, total: number, xp: number }} round
 */
export function recordGameRound({ correct, total, xp }) {
  return update((progress) => {
    progress.gamePlays.unshift({
      correct,
      total,
      xp,
      at: new Date().toISOString(),
    });
    progress.gamePlays = progress.gamePlays.slice(0, 20);
    progress.xp = (Number(progress.xp) || 0) + (Number(xp) || 0);
  });
}

export function getGamePlays() {
  return loadProgress().gamePlays || [];
}

/**
 * Add XP to the local progress wallet.
 * @param {number} points
 */
export function addXp(points) {
  return update((progress) => {
    progress.xp = (Number(progress.xp) || 0) + (Number(points) || 0);
  });
}

export function getXp() {
  return Number(loadProgress().xp) || 0;
}

function todayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/**
 * Touch today's study streak. Call once per study action.
 */
export function touchStreak() {
  const today = todayKey();
  return update((progress) => {
    if (progress.lastActiveDate === today) return;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
    progress.streak = progress.lastActiveDate === yKey ? (progress.streak || 0) + 1 : 1;
    progress.lastActiveDate = today;
  });
}

export function getStreak() {
  return Number(loadProgress().streak) || 0;
}

/**
 * Aggregate learning stats for the student UI.
 * @param {{ readCount: number, quizCount: number }} extra
 */
export function getStudyStats(extra = {}) {
  const progress = loadProgress();
  return {
    readCount: progress.readLessons.length,
    quizCount: progress.quizResults.length,
    gameCount: progress.gamePlays.length,
    xp: Number(progress.xp) || 0,
    streak: Number(progress.streak) || 0,
    ...extra,
  };
}
