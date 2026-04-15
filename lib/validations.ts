import { z } from 'zod';

export const RequestTypeEnum = z.enum([
  'bug',
  'feature',
  'update',
  'improvement',
]);

export const RequestPriorityEnum = z.enum([
  'critical',
  'urgent',
  'improvement',
]);

export const RequestStatusEnum = z.enum([
  'new',
  'received',
  'in_progress',
  'done',
  'rejected',
  'archived',
]);

/**
 * Schema cho form tạo request.
 */
export const createRequestSchema = z.object({
  type: RequestTypeEnum,
  title: z
    .string()
    .trim()
    .min(10, 'Tên yêu cầu cần ít nhất 10 ký tự')
    .max(100, 'Tên yêu cầu không được vượt quá 100 ký tự'),
  description: z
    .string()
    .trim()
    .min(30, 'Mô tả cần ít nhất 30 ký tự để đảm bảo thông tin đầy đủ')
    .max(3000, 'Mô tả không được vượt quá 3000 ký tự'),
  priority: RequestPriorityEnum,
  images: z.array(z.string().url()).max(5, 'Tối đa 5 ảnh').optional().default([]),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;

/**
 * Schema cho PATCH request (admin).
 */
export const updateRequestSchema = z.object({
  status: RequestStatusEnum.optional(),
  admin_note: z.string().max(2000).optional().nullable(),
});

export type UpdateRequestInput = z.infer<typeof updateRequestSchema>;

/**
 * Schema cho admin login.
 */
export const adminLoginSchema = z.object({
  username: z.string().trim().min(1, 'Vui lòng nhập username'),
  password: z.string().min(1, 'Vui lòng nhập password'),
});

export type AdminLoginInput = z.infer<typeof adminLoginSchema>;

/**
 * Valid status transitions.
 */
export const STATUS_TRANSITIONS: Record<string, string[]> = {
  new: ['received', 'rejected'],
  received: ['in_progress', 'rejected'],
  in_progress: ['done', 'rejected'],
  done: [],
  rejected: ['received'],
  archived: [],
};

export function isValidStatusTransition(
  from: string,
  to: string
): boolean {
  if (from === to) return true;
  return (STATUS_TRANSITIONS[from] || []).includes(to);
}
