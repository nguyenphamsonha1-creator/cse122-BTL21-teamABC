import { db, DEFAULT_DB } from "./db.js";

export const SELECTED_COURSE_KEY = "codeskill_selected_course";

const storage = () => (typeof localStorage !== "undefined" ? localStorage : null);

/**
 * Return the list of published courses. Falls back to db.json when the
 * saved localStorage database does not have the `courses` table yet.
 * @returns {Array<Record<string, any>>}
 */
export function getCourses() {
  if (Array.isArray(db.courses) && db.courses.length) return db.courses;
  return Array.isArray(DEFAULT_DB.courses) ? DEFAULT_DB.courses : [];
}

/**
 * Find a course by its id.
 * @param {string} id
 */
export function getCourse(id) {
  return getCourses().find((course) => course.id === id) || null;
}

/**
 * Read the id of the course the student selected (synced across pages).
 * @returns {string}
 */
export function getSelectedCourseId() {
  try {
    return storage()?.getItem(SELECTED_COURSE_KEY) || "";
  } catch {
    return "";
  }
}

/**
 * Read the selected course object.
 */
export function getSelectedCourse() {
  return getCourse(getSelectedCourseId());
}

/**
 * Save the selected course for all student pages.
 * @param {string} id
 */
export function selectCourse(id) {
  try {
    storage()?.setItem(SELECTED_COURSE_KEY, id || "");
  } catch {}
}

/**
 * Lessons that belong to a course, sorted by chapter and order.
 * @param {string} courseId
 */
export function lessonsForCourse(courseId) {
  const lessons = Array.isArray(db.lessons) ? db.lessons : [];
  return lessons
    .filter((lesson) => lessonCourseId(lesson) === courseId)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
}

/**
 * Infer the course of a lesson when older saved data has no courseId.
 * @param {Record<string, any>} lesson
 */
export function lessonCourseId(lesson) {
  if (lesson.courseId) return lesson.courseId;
  return String(lesson.exampleCode || "").includes("iostream")
    ? "cpp-basic"
    : "py-basic";
}

/**
 * Group lessons of a course by chapter.
 * @param {string} courseId
 * @returns {Array<{ chapterId: string, chapter: string, lessons: Array<Record<string, any>> }>}
 */
export function chaptersForCourse(courseId) {
  const groups = new Map();
  for (const lesson of lessonsForCourse(courseId)) {
    const chapterId = lesson.chapterId || "chuong-1";
    if (!groups.has(chapterId)) {
      groups.set(chapterId, {
        chapterId,
        chapter: lesson.chapter || "Chương 1",
        lessons: [],
      });
    }
    groups.get(chapterId).lessons.push(lesson);
  }
  return Array.from(groups.values());
}

/**
 * Assignments that match the language of a course.
 * @param {string} courseId
 * @param {Array<Record<string, any>>} [assignmentsList]
 */
export function assignmentsForCourse(courseId, assignmentsList) {
  const course = getCourse(courseId);
  const assignments = Array.isArray(assignmentsList)
    ? assignmentsList
    : Array.isArray(db.assignments)
      ? db.assignments
      : [];
  if (!course) return assignments;
  const language = String(course.language || "").toLowerCase();
  return assignments.filter(
    (item) => String(item.language || "").toLowerCase() === language,
  );
}

/**
 * Vietnamese label for a language key.
 * @param {string} lang
 */
export function languageLabel(lang) {
  const key = String(lang || "").toLowerCase();
  const labels = {
    python: "Python",
    cpp: "C++",
    c: "C",
    java: "Java",
    javascript: "JavaScript",
    js: "JavaScript",
    sql: "SQL",
  };
  return labels[key] || key.toUpperCase() || "Khác";
}
