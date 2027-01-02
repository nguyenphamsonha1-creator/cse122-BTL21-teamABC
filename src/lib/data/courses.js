import { apiGet, ApiError } from "../api.js";

const COURSES_ENDPOINT = "/courses";

/**
 * Tải danh sách khóa học từ API (/courses).
 * Đã kiểm chứng trên json-server 1.0.0-beta.15: `?status=PUBLISHED` lọc được
 * nhưng query param case-sensitive, nên lọc phía client cho an toàn.
 * Không fallback về db.js hay localStorage khi lỗi.
 *
 * @param {{ onlyPublished?: boolean, signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Array<Record<string, any>>>}
 */
export async function fetchCourses(options = {}) {
  const data = await apiGet(COURSES_ENDPOINT, options);
  if (!Array.isArray(data)) {
    throw new ApiError("Dữ liệu khóa học từ API không hợp lệ.", {
      code: "INVALID_RESPONSE",
      data,
    });
  }
  const active = data.filter((course) => course?.archived !== true);
  return options.onlyPublished
    ? active.filter(
        (course) => String(course?.status ?? "").toUpperCase() === "PUBLISHED",
      )
    : active;
}

/**
 * Tìm một khóa học theo id từ danh sách đã tải.
 *
 * @param {string} courseId
 * @param {{ signal?: AbortSignal, timeoutMs?: number, baseUrl?: string }} [options]
 * @returns {Promise<Record<string, any>|null>}
 */
export async function fetchCourseById(courseId, options = {}) {
  const safeId = String(courseId ?? "").trim();
  if (!safeId) return null;
  const courses = await fetchCourses(options);
  return courses.find((course) => String(course?.id ?? "") === safeId) || null;
}