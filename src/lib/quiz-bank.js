import { db, DEFAULT_DB } from "./db.js";

const FALLBACK_QUESTIONS = [
  {
    id: "fb-1",
    courseId: "py-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Hàm & Module",
    question: "Từ khóa nào khai báo hàm trong Python?",
    options: ["func", "def", "function", "lambda"],
    correctAnswer: 1,
    explanation: "def dùng để định nghĩa hàm.",
  },
  {
    id: "fb-2",
    courseId: "py-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Hàm & Module",
    question: "Từ khóa nào trả về giá trị từ hàm Python?",
    options: ["break", "return", "output", "yield"],
    correctAnswer: 1,
    explanation: "return trả về giá trị.",
  },
  {
    id: "fb-3",
    courseId: "cpp-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Cấu trúc điều khiển",
    question: "Kiểu dữ liệu nào lưu số nguyên trong C++?",
    options: ["int", "string", "char", "void"],
    correctAnswer: 0,
    explanation: "int lưu số nguyên.",
  },
  {
    id: "fb-4",
    courseId: "cpp-basic",
    chapterId: "chuong-1",
    chapter: "Chương 1: Cấu trúc điều khiển",
    question: "Toán tử nào kiểm tra bằng nhau trong C++?",
    options: ["=", "==", "!=", "=>"],
    correctAnswer: 1,
    explanation: "== so sánh bằng, = là gán.",
  },
];

/**
 * All quiz questions from db.json (or a small built-in fallback).
 */
export function getQuizQuestions() {
  if (Array.isArray(db.quizQuestions) && db.quizQuestions.length) {
    return db.quizQuestions;
  }
  const defaults = Array.isArray(DEFAULT_DB.quizQuestions)
    ? DEFAULT_DB.quizQuestions
    : [];
  return defaults.length ? defaults : FALLBACK_QUESTIONS;
}

export function chapterKey(courseId, chapterId) {
  return `${courseId || "py-basic"}:${chapterId || "chuong-1"}`;
}

/**
 * List quiz chapters grouped by course + chapter.
 * @returns {Array<{ key: string, courseId: string, chapterId: string, chapter: string, count: number }>}
 */
export function getQuizChapters() {
  const groups = new Map();
  for (const question of getQuizQuestions()) {
    const courseId = question.courseId || "py-basic";
    const chapterId = question.chapterId || "chuong-1";
    const key = chapterKey(courseId, chapterId);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        courseId,
        chapterId,
        chapter: question.chapter || "Chương 1",
        count: 0,
      });
    }
    groups.get(key).count += 1;
  }
  return Array.from(groups.values());
}

/**
 * Questions of one chapter.
 */
export function getQuestionsForChapter(courseId, chapterId) {
  return getQuizQuestions().filter(
    (question) =>
      (question.courseId || "py-basic") === courseId &&
      (question.chapterId || "chuong-1") === chapterId,
  );
}

/**
 * Grade a quiz. `answers` is an array of selected option indexes (or null).
 * @param {Array<Record<string, any>>} questions
 * @param {Array<number|null>} answers
 */
export function gradeQuiz(questions, answers) {
  const details = questions.map((question, index) => {
    const picked = answers[index];
    const correct = picked === question.correctAnswer;
    return {
      question,
      picked,
      correct,
      correctAnswer: question.correctAnswer,
    };
  });
  const correctCount = details.filter((item) => item.correct).length;
  const total = questions.length || 0;
  return {
    correct: correctCount,
    total,
    score: total ? Math.round((correctCount / total) * 100) : 0,
    details,
  };
}
