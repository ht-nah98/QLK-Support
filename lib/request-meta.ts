import type { RequestType, RequestPriority, RequestStatus } from './types';

export const TYPE_META: Record<
  RequestType,
  { label: string; emoji: string; description: string; color: string }
> = {
  bug: {
    label: 'Báo lỗi',
    emoji: '🐞',
    description: 'Tool chạy sai, báo lỗi, crash',
    color: 'text-red-400',
  },
  feature: {
    label: 'Tính năng mới',
    emoji: '✨',
    description: 'Đề xuất tính năng chưa có',
    color: 'text-violet-400',
  },
  update: {
    label: 'Cập nhật',
    emoji: '🔄',
    description: 'Cập nhật dữ liệu, cấu hình',
    color: 'text-blue-400',
  },
  improvement: {
    label: 'Cải tiến',
    emoji: '⚡',
    description: 'Nâng cao trải nghiệm hiện có',
    color: 'text-amber-400',
  },
};

export const PRIORITY_META: Record<
  RequestPriority,
  { label: string; description: string; badge: string }
> = {
  critical: {
    label: 'Nghiêm trọng',
    description: 'Cản trở công việc hoàn toàn, cần xử lý ngay',
    badge: 'bg-red-500/15 text-red-300 border-red-500/30',
  },
  urgent: {
    label: 'Khẩn',
    description: 'Ảnh hưởng lớn, cần xử lý sớm',
    badge: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  },
  improvement: {
    label: 'Cải thiện',
    description: 'Không gấp, có thể xếp lịch sau',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
};

export const STATUS_META: Record<
  RequestStatus,
  { label: string; badge: string }
> = {
  new: {
    label: 'Mới',
    badge: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
  },
  received: {
    label: 'Đã nhận',
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
  },
  in_progress: {
    label: 'Đang xử lý',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  done: {
    label: 'Hoàn thành',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  rejected: {
    label: 'Từ chối',
    badge: 'bg-red-500/15 text-red-300 border-red-500/30',
  },
  archived: {
    label: 'Đã lưu trữ',
    badge: 'bg-zinc-500/15 text-zinc-300 border-zinc-500/30',
  },
};

/**
 * Guided prompts per request type — giúp user viết description chất lượng.
 */
export const DESCRIPTION_PROMPTS: Record<RequestType, string> = {
  bug: `Ví dụ cấu trúc:
• Bước tái hiện: ...
• Kết quả mong đợi: ...
• Kết quả thực tế: ...
• Môi trường (OS, version tool, ...): ...`,
  feature: `Ví dụ cấu trúc:
• Vấn đề hiện tại: ...
• Giải pháp đề xuất: ...
• Lý do cần thiết / lợi ích: ...
• Kịch bản sử dụng: ...`,
  update: `Ví dụ cấu trúc:
• Cần cập nhật cái gì: ...
• Giá trị hiện tại: ...
• Giá trị mong muốn: ...
• Lý do: ...`,
  improvement: `Ví dụ cấu trúc:
• Hiện tại hoạt động ra sao: ...
• Đề xuất cải tiến: ...
• Tác động dự kiến: ...`,
};
