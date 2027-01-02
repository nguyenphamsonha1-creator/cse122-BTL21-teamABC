import { fetchLessons } from "./data/lessons.js";
import { fetchCourses } from "./data/courses.js";
import { fetchAssignments } from "./data/assignments.js";
import { fetchUsers } from "./data/users.js";
import { resolveActiveUser } from "./submission.js";
import { loadSession } from "./session.js";

export const SELECTED_COURSE_KEY = "codeskill_selected_course";

const storage = () => (typeof localStorage !== "undefined" ? localStorage : null);

/**
 * Cache khóa học/bài giảng/bài tập tải từ API (P4.9). Trang phải gọi
 * ensureCoursesData() (và ensureAssignmentsData() khi cần lọc) trước, sau đó
 * mới dùng các hàm đồng bộ bên dưới. Không fallback về db.js/localStorage
 * khi API lỗi — ném lỗi ra trang để hiển thị trạng thái lỗi kèm nút thử lại.
 */
let coursesCache = null;
let lessonsCache = null;
let assignmentsCache = null;

function sortLessons(list) {
  return list.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
}

/**
 * Tải và ghi nhớ khóa học + bài giảng từ API (GET /courses, /lessons).
 * An toàn khi gọi đồng thời (dùng chung một promise cho mỗi loại).
 * @returns {Promise<{ courses: Array<Record<string, any>>, lessons: Array<Record<string, any>> }>}
 */
export function ensureCoursesData() {
  const coursesPromise = coursesCache
    ? Promise.resolve(coursesCache)
    : fetchCourses()
        .then((list) => {
          coursesCache = list;
          return list;
        })
        .catch((error) => {
          coursesCache = null;
          throw error;
        });
  const lessonsPromise = lessonsCache
    ? Promise.resolve(lessonsCache)
    : fetchLessons()
        .then((list) => {
          lessonsCache = sortLessons(list);
          return lessonsCache;
        })
        .catch((error) => {
          lessonsCache = null;
          throw error;
        });
  return Promise.all([coursesPromise, lessonsPromise]).then(
    ([courses, lessons]) => ({ courses, lessons }),
  );
}

/**
 * Tải và ghi nhớ danh sách bài tập từ API (GET /assignments), phục vụ lọc
 * theo ngôn ngữ của khóa học.
 * @returns {Promise<Array<Record<string, any>>>}
 */
export function ensureAssignmentsData() {
  if (assignmentsCache) return Promise.resolve(assignmentsCache);
  return fetchAssignments({ includeTestCases: false })
    .then((list) => {
      assignmentsCache = list;
      return list;
    })
    .catch((error) => {
      assignmentsCache = null;
      throw error;
    });
}

/**
 * Xóa cache (dùng khi cần tải lại dữ liệu mới từ API).
 */
export function resetCoursesCache() {
  coursesCache = null;
  lessonsCache = null;
  assignmentsCache = null;
}

/**
 * Return the list of courses previously loaded via ensureCoursesData().
 * @returns {Array<Record<string, any>>}
 */
export function getCourses() {
  return Array.isArray(coursesCache) ? coursesCache : [];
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

/** All lessons currently held in the module cache (loaded from API). */
export function getLessons() {
  return Array.isArray(lessonsCache) ? lessonsCache : [];
}

/**
 * Lessons that belong to a course, sorted by order.
 * @param {string} courseId
 */
export function lessonsForCourse(courseId) {
  return getLessons().filter((lesson) => lessonCourseId(lesson) === courseId);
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
    : Array.isArray(assignmentsCache)
      ? assignmentsCache
      : [];
  if (!course) return assignments;
  const language = String(course.language || "").toLowerCase();
  return assignments.filter(
    (item) => String(item.language || "").toLowerCase() === language,
  );
}

/**
 * Resolve the active student from the API users list (/users) thay vì đọc
 * db.js/localStorage (P4.9).
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>>}
 */
export async function resolveActiveStudentFromApi(options) {
  const users = await fetchUsers(options);
  return resolveActiveUser(users, loadSession(), "student") || {};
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
