export const COURSE_NAMES = {
  python: "Python cơ bản (Python 3)",
  cpp: "Lập trình C++ cơ bản",
  c: "Lập trình C căn bản",
  java: "Java hướng đối tượng nhập môn",
  sql: "SQL và truy vấn dữ liệu",
};

export function lessonCourseName(course) {
  return Object.hasOwn(COURSE_NAMES, course) ? COURSE_NAMES[course] : "Bài giảng mẫu";
}
