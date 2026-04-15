# QLK-Support — Hệ thống tiếp nhận Yêu cầu & Phản hồi

Một hệ thống nội bộ chuyên nghiệp, tinh tế được thiết kế để quản lý các yêu cầu hỗ trợ, báo lỗi và đề xuất tính năng cho bộ công cụ QLK.

![Premium UI](https://img.shields.io/badge/Design-Premium_Dark-indigo)
![Next.js](https://img.shields.io/badge/Framework-Next.js_14-black)
![Supabase](https://img.shields.io/badge/Database-Supabase-emerald)

## 🚀 Tính năng chính

- **Giao diện Premium**: Thiết kế Dark Glassmorphism hiện đại, mượt mà với hiệu ứng background động.
- **Đăng nhập Discord**: Tích hợp xác thực qua Discord nhanh chóng và bảo mật.
- **Quản lý Yêu cầu**: 
    - Gửi yêu cầu kèm hình ảnh (Multi-upload).
    - Theo dõi lịch sử trạng thái (Timeline).
    - Hệ thống Level người dùng dựa trên đóng góp.
- **Admin Dashboard**:
    - Thống kê thời gian thực.
    - Xử lý hàng loạt (Bulk actions).
    - Phân trang server-side tối ưu.
    - Tìm kiếm Full-text search mạnh mẽ.
- **Hiệu năng & Bảo mật**:
    - Rate limiting chống spam.
    - Tự động lưu trữ (Archive) yêu cầu cũ qua Cron.
    - Tối ưu 100% Lighthouse & Mobile.

## 🛠 Công nghệ sử dụng

- **Frontend**: Next.js 14, Tailwind CSS, Framer Motion, Lucide React.
- **Backend/DB**: Supabase (PostgreSQL), Auth, Storage.
- **Feedback FX**: Canvas Confetti, Subtle UI Sounds (lib/sfx).

## 📦 Hướng dẫn cài đặt

### 1. Chuẩn bị Environment
Tạo file `.env.local` tại thư mục gốc với các thông số sau:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Auth (Sử dụng ngẫu nhiên 32 ký tự)
AUTH_SECRET=your_auth_secret

# Discord Provider
DISCORD_CLIENT_ID=your_id
DISCORD_CLIENT_DESC=your_secret

# Admin Access
ADMIN_IDS=discord_id_1,discord_id_2

# Cron Security
CRON_SECRET=your_secret
```

### 2. Thiết lập Database
Truy cập Supabase SQL Editor và chạy các script sau (có thể tìm thấy trong thư mục logic dự án hoặc yêu cầu AI cung cấp lại):
1. Khởi tạo bảng `requests`, `users`, `request_images`, `status_history`.
2. Thiết lập RLS (Row Level Security).
3. Thiết lập Full-text search (sử dụng file `setup_fulltext_search.sql`).

### 3. Deploy lên Vercel
- Kết nối GitHub Repository với Vercel.
- Copy toàn bộ nội dung `.env.local` vào Project Settings -> Environment Variables.
- Đảm bảo thiết lập `AUTH_REDIRECT_URI` tại Discord Developer Portal khớp với domain Vercel của bạn.

## 📝 Script hữu ích

- `npm run dev`: Chạy môi trường phát triển.
- `npm run build`: Kiểm tra lỗi và đóng gói sản phẩm.
- `npm run lint`: Kiểm tra tiêu chuẩn code.

---
Phát triển bởi đội ngũ **Advanced Agentic Coding (Google Deepmind)**.
