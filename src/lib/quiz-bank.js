/**
 * Các hàm thuần xử lý dữ liệu trắc nghiệm đã tải từ API.
 * Không đọc localStorage/db.js và không chứa dữ liệu fallback cứng.
 */

export function chapterKey(courseId, chapterId) {
  return `${courseId || "py-basic"}:${chapterId || "chuong-1"}`;
}

/**
 * Nhóm danh sách câu hỏi theo khóa học và chương.
 * @param {Array<Record<string, any>>} questions
 * @returns {Array<{ key: string, courseId: string, chapterId: string, chapter: string, count: number }>}
 */
export function groupQuizChapters(questions) {
  if (!Array.isArray(questions) || !questions.length) return [];
  const groups = new Map();
  for (const question of questions) {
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
 * Lọc câu hỏi theo khóa học và chương từ danh sách đã tải.
 * @param {Array<Record<string, any>>} questions
 * @param {string} courseId
 * @param {string} chapterId
 */
export function filterQuestionsForChapter(questions, courseId, chapterId) {
  if (!Array.isArray(questions)) return [];
  return questions.filter(
    (question) =>
      (question.courseId || "py-basic") === courseId &&
      (question.chapterId || "chuong-1") === chapterId,
  );
}

/**
 * Chấm điểm bài trắc nghiệm. `answers` là mảng index đáp án đã chọn (hoặc null).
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
