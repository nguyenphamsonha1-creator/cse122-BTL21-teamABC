import { z } from 'zod';

export const schoolEmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .email('Email không hợp lệ')
  .refine(
    (value) => /@(gv|sv)\.edu\.vn$/.test(value) || /@codeskill\.edu\.vn$/.test(value),
    'Email phải thuộc miền gv.edu.vn, sv.edu.vn hoặc codeskill.edu.vn',
  );

export const topicFeedbackSchema = z.object({
  topicName: z.string().trim().min(3, 'Tên chủ đề quá ngắn').max(160),
  description: z.string().trim().min(10, 'Mô tả quá ngắn').max(2000),
  authorName: z.string().trim().min(2).max(100).optional(),
});

export const courseSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(3),
  slug: z.string().min(3),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
});
