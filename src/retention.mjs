// Chính sách lưu trữ bài nộp: giữ số bài gần nhất mỗi sinh viên và dọn bài quá cũ.
// Cấu hình qua .env; đặt 0 để tắt từng quy tắc.
import { db } from './db.mjs';

function envNumber(name, fallback) {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}

const PER_USER = envNumber('SUBMISSION_RETENTION_PER_USER', 50);
const MAX_AGE_DAYS = envNumber('SUBMISSION_RETENTION_DAYS', 180);

export const submissionRetention = {
  perUser: PER_USER,
  maxAgeDays: MAX_AGE_DAYS,
};

/**
 * Dọn bài nộp cũ. Trả về số bản ghi đã xóa.
 * - Xóa bài nộp cũ hơn SUBMISSION_RETENTION_DAYS ngày.
 * - Mỗi user chỉ giữ SUBMISSION_RETENTION_PER_USER bài mới nhất.
 * Feedback gắn với bài nộp bị xóa sẽ tự xóa theo khóa ngoại ON DELETE CASCADE.
 */
export function pruneSubmissionsForUser(userId) {
  if (!submissionRetention.perUser) return 0;
  return db
    .prepare(
      `DELETE FROM submissions
        WHERE user_id = ?
          AND id NOT IN (
            SELECT id FROM submissions
             WHERE user_id = ?
             ORDER BY id DESC
             LIMIT ?
          )`,
    )
    .run(userId, userId, submissionRetention.perUser).changes;
}

export function pruneSubmissions() {
  let removed = 0;

  if (submissionRetention.maxAgeDays > 0) {
    const cutoff = new Date(Date.now() - submissionRetention.maxAgeDays * 24 * 60 * 60 * 1000).toISOString();
    removed += db.prepare('DELETE FROM submissions WHERE created_at < ?').run(cutoff).changes;
  }

  if (submissionRetention.perUser > 0) {
    // Giữ các bài mới nhất theo id cho từng user; chạy khi khởi động và mỗi ngày.
    removed += db
      .prepare(
        `DELETE FROM submissions
          WHERE id IN (
            SELECT id FROM (
              SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY id DESC) AS row_num
                FROM submissions
            )
            WHERE row_num > ?
          )`,
      )
      .run(submissionRetention.perUser).changes;
  }

  return removed;
}
