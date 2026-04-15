# API DESIGN - Thiết kế API Endpoints

## 1. Tổng quan

API được xây dựng bằng Next.js Route Handlers (App Router).
Base URL: `https://qlk-support.vercel.app/api`

### Conventions

- **Format**: JSON (request & response)
- **Auth**: JWT trong HTTP-only cookie `qlk-session`
- **Errors**: Chuẩn format `{ error: string, details?: any }`
- **Timestamps**: ISO 8601 UTC (`2026-04-13T14:30:00.000Z`)
- **Pagination**: Query params `page` (default 1) + `limit` (default 20)

---

## 2. Authentication Endpoints

### 2.1 `GET /api/auth/discord`

Khởi tạo Discord OAuth2 flow.

| | |
|---|---|
| Auth | Public |
| Action | Redirect user sang Discord authorization page |

**Query params:**
| Param | Type | Mô tả |
|-------|------|-------|
| redirect | string (optional) | URL redirect sau khi login thành công |

**Flow:**
```
GET /api/auth/discord?redirect=/new
  → Generate random state
  → Store state + redirect in cookie (short-lived)
  → 302 Redirect → https://discord.com/oauth2/authorize?...
```

---

### 2.2 `GET /api/auth/callback/discord`

OAuth2 callback từ Discord.

| | |
|---|---|
| Auth | Public (Discord callback) |
| Action | Exchange code, tạo session, redirect |

**Query params (từ Discord):**
| Param | Type | Mô tả |
|-------|------|-------|
| code | string | Authorization code |
| state | string | CSRF state |

**Flow:**
```
1. Verify state matches cookie
2. POST https://discord.com/api/oauth2/token (exchange code → access_token)
3. GET https://discord.com/api/v10/users/@me (fetch user info)
4. Upsert user in DB
5. Check discord_id in ADMIN_DISCORD_IDS → set role
6. Create JWT → set cookie
7. 302 Redirect → saved redirect URL or /
```

**Error responses:**
| Status | Khi nào |
|--------|---------|
| 400 | Missing code hoặc state mismatch |
| 502 | Discord API error |

---

### 2.3 `POST /api/auth/admin-login`

Đăng nhập admin bằng username/password.

| | |
|---|---|
| Auth | Public |
| Rate limit | 5 requests/minute/IP |

**Request body:**
```json
{
  "username": "admin",
  "password": "secret123"
}
```

**Success response (200):**
```json
{
  "success": true,
  "user": {
    "id": "uuid",
    "username": "admin",
    "role": "admin"
  }
}
```
+ Set cookie `qlk-session` (JWT)

**Error responses:**
| Status | Body | Khi nào |
|--------|------|---------|
| 400 | `{ "error": "Username và password không được để trống" }` | Missing fields |
| 401 | `{ "error": "Sai thông tin đăng nhập" }` | Wrong credentials |
| 429 | `{ "error": "Quá nhiều lần thử. Vui lòng đợi." }` | Rate limited |

---

### 2.4 `POST /api/auth/logout`

Đăng xuất.

| | |
|---|---|
| Auth | User hoặc Admin |

**Response (200):**
```json
{ "success": true }
```
+ Clear cookie `qlk-session`

---

### 2.5 `GET /api/auth/me`

Lấy thông tin user hiện tại từ session.

| | |
|---|---|
| Auth | User hoặc Admin |

**Success response (200):**
```json
{
  "user": {
    "id": "uuid",
    "discord_id": "123456789",
    "username": "displayname",
    "display_name": "Display Name",
    "avatar": "avatar-hash",
    "role": "user"
  }
}
```

**Error:** 401 nếu không có session.

---

## 3. Request Endpoints

### 3.1 `POST /api/requests`

Tạo yêu cầu mới.

| | |
|---|---|
| Auth | User (bất kỳ) |

**Request body:**
```json
{
  "type": "bug",
  "title": "Không xuất được báo cáo tháng 3",
  "description": "**Các bước thực hiện:**\n1. Vào trang báo cáo...",
  "priority": "critical",
  "images": [
    "https://xxx.supabase.co/storage/v1/object/public/request-images/...",
    "https://xxx.supabase.co/storage/v1/object/public/request-images/..."
  ]
}
```

**Validation (Zod schema):**
```typescript
{
  type: z.enum(['bug', 'feature', 'update', 'improvement']),
  title: z.string().min(10).max(100),
  description: z.string().min(30).max(3000),
  priority: z.enum(['critical', 'urgent', 'improvement']),
  images: z.array(z.string().url()).max(5).optional()
}
```

**Success response (201):**
```json
{
  "success": true,
  "request": {
    "id": "uuid",
    "request_number": 42,
    "type": "bug",
    "title": "Không xuất được báo cáo tháng 3",
    "priority": "critical",
    "status": "new",
    "created_at": "2026-04-13T14:30:00.000Z"
  }
}
```

**Error responses:**
| Status | Khi nào |
|--------|---------|
| 400 | Validation failed |
| 401 | Chưa đăng nhập |

---

### 3.2 `GET /api/requests`

Lấy danh sách requests.

| | |
|---|---|
| Auth | User (chỉ của mình) hoặc Admin (tất cả) |

**Query params:**
| Param | Type | Default | Mô tả |
|-------|------|---------|-------|
| page | number | 1 | Trang |
| limit | number | 20 | Số items/trang (max 50) |
| type | string | - | Filter loại: bug/feature/update/improvement |
| priority | string | - | Filter mức độ: critical/urgent/improvement |
| status | string | - | Filter trạng thái |
| from | string (ISO date) | - | Từ ngày |
| to | string (ISO date) | - | Đến ngày |
| search | string | - | Full-text search title + description |
| user_id | string (UUID) | - | Filter theo user (admin only) |
| sort | string | created_at:desc | Sort field:direction |
| archived | boolean | false | Bao gồm archived requests |

**Success response (200):**
```json
{
  "requests": [
    {
      "id": "uuid",
      "request_number": 42,
      "type": "bug",
      "title": "Không xuất được báo cáo tháng 3",
      "priority": "critical",
      "status": "new",
      "image_count": 2,
      "user": {
        "id": "uuid",
        "username": "user1",
        "display_name": "User One",
        "avatar": "hash"
      },
      "created_at": "2026-04-13T14:30:00.000Z",
      "updated_at": "2026-04-13T14:30:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "total_pages": 3
  }
}
```

---

### 3.3 `GET /api/requests/[id]`

Lấy chi tiết 1 request.

| | |
|---|---|
| Auth | User (chỉ request của mình) hoặc Admin (bất kỳ) |

**Success response (200):**
```json
{
  "request": {
    "id": "uuid",
    "request_number": 42,
    "type": "bug",
    "title": "Không xuất được báo cáo tháng 3",
    "description": "**Các bước thực hiện:**\n1. ...",
    "priority": "critical",
    "status": "received",
    "admin_note": "Đang kiểm tra module báo cáo",
    "user": {
      "id": "uuid",
      "discord_id": "123456789",
      "username": "user1",
      "display_name": "User One",
      "avatar": "hash"
    },
    "images": [
      {
        "id": "uuid",
        "image_url": "https://...",
        "file_name": "screenshot1.png",
        "file_size": 234567
      }
    ],
    "status_history": [
      {
        "old_status": null,
        "new_status": "new",
        "changed_by": null,
        "created_at": "2026-04-13T14:30:00.000Z"
      },
      {
        "old_status": "new",
        "new_status": "received",
        "changed_by": {
          "username": "admin",
          "display_name": "Admin"
        },
        "created_at": "2026-04-13T16:00:00.000Z"
      }
    ],
    "created_at": "2026-04-13T14:30:00.000Z",
    "updated_at": "2026-04-13T16:00:00.000Z"
  }
}
```

**Error responses:**
| Status | Khi nào |
|--------|---------|
| 401 | Chưa đăng nhập |
| 403 | User truy cập request không phải của mình |
| 404 | Request không tồn tại |

---

### 3.4 `PATCH /api/requests/[id]`

Cập nhật request (admin only).

| | |
|---|---|
| Auth | Admin only |

**Request body:**
```json
{
  "status": "in_progress",
  "admin_note": "Đang kiểm tra module báo cáo, dự kiến xong trong tuần"
}
```

**Validation:**
```typescript
{
  status: z.enum(['new', 'received', 'in_progress', 'done', 'rejected']).optional(),
  admin_note: z.string().max(2000).optional()
}
```

**Status transition rules** (enforced server-side):
```
new        → received, rejected
received   → in_progress, rejected
in_progress → done, rejected
done       → (không đổi)
rejected   → received (reopen)
```

**Success response (200):**
```json
{
  "success": true,
  "request": { ... }
}
```

**Error responses:**
| Status | Khi nào |
|--------|---------|
| 400 | Invalid status transition |
| 401 | Chưa đăng nhập |
| 403 | Không phải admin |
| 404 | Request không tồn tại |

---

### 3.5 `DELETE /api/requests/[id]`

Xóa request (admin only).

| | |
|---|---|
| Auth | Admin only |

**Flow:**
1. Lấy danh sách images của request
2. Xóa files từ Supabase Storage
3. Xóa record (CASCADE xóa request_images + status_history)

**Success response (200):**
```json
{ "success": true }
```

---

## 4. Upload Endpoint

### 4.1 `POST /api/upload`

Upload hình ảnh lên Supabase Storage.

| | |
|---|---|
| Auth | User (bất kỳ) |
| Content-Type | multipart/form-data |
| Max file size | 5MB |

**Request:**
```
FormData:
  file: File (PNG, JPG, WEBP)
```

**Validation:**
- File type: image/png, image/jpeg, image/webp
- File size: <= 5MB
- Magic bytes check (không chỉ tin extension)

**Success response (200):**
```json
{
  "success": true,
  "image": {
    "url": "https://xxx.supabase.co/storage/v1/object/public/request-images/...",
    "file_name": "screenshot.png",
    "file_size": 234567
  }
}
```

**Error responses:**
| Status | Khi nào |
|--------|---------|
| 400 | File type không hợp lệ hoặc quá lớn |
| 401 | Chưa đăng nhập |
| 500 | Upload failed |

---

## 5. Statistics Endpoint

### 5.1 `GET /api/stats`

Lấy thống kê cho admin dashboard.

| | |
|---|---|
| Auth | Admin only |

**Query params:**
| Param | Type | Default | Mô tả |
|-------|------|---------|-------|
| period | string | week | Khoảng thời gian chart: week/month/quarter |

**Success response (200):**
```json
{
  "overview": {
    "total": 150,
    "today": 5,
    "in_progress": 12,
    "pending": 8
  },
  "by_type": {
    "bug": 45,
    "feature": 38,
    "update": 42,
    "improvement": 25
  },
  "by_priority": {
    "critical": 30,
    "urgent": 65,
    "improvement": 55
  },
  "by_status": {
    "new": 8,
    "received": 15,
    "in_progress": 12,
    "done": 98,
    "rejected": 17
  },
  "trend": [
    { "date": "2026-04-07", "count": 8 },
    { "date": "2026-04-08", "count": 12 },
    { "date": "2026-04-09", "count": 5 },
    { "date": "2026-04-10", "count": 15 },
    { "date": "2026-04-11", "count": 7 },
    { "date": "2026-04-12", "count": 10 },
    { "date": "2026-04-13", "count": 5 }
  ]
}
```

---

## 6. OG Image Endpoint

### 6.1 `GET /api/og`

Generate dynamic OG image cho landing page.

| | |
|---|---|
| Auth | Public |
| Response | Image (PNG) |
| Cache | `Cache-Control: public, max-age=86400` (24h) |

**Dùng `@vercel/og`** (ImageResponse) để render JSX → PNG tại edge.

**OG image content:**
- Logo/branding QLK-Support
- Tagline: "Hệ thống tiếp nhận yêu cầu - QLK"
- Stats tóm tắt (optional)
- Design tham khảo ogify

---

## 7. Cron Endpoint

### 7.1 `GET /api/cron/cleanup`

Auto-archive và hard delete.

| | |
|---|---|
| Auth | Vercel Cron (CRON_SECRET header) |
| Schedule | Mỗi ngày lúc 02:00 UTC |

**`vercel.json` config:**
```json
{
  "crons": [
    {
      "path": "/api/cron/cleanup",
      "schedule": "0 2 * * *"
    }
  ]
}
```

**Flow:**
```
1. Verify CRON_SECRET header
2. Archive: UPDATE requests SET status='archived' WHERE created_at < 3 months
3. Get image URLs of requests > 6 months
4. Delete images from Supabase Storage
5. Hard delete: DELETE FROM requests WHERE created_at < 6 months
6. Return summary
```

**Response (200):**
```json
{
  "success": true,
  "archived": 5,
  "deleted": 2,
  "images_deleted": 8
}
```

---

## 8. Error Response Format

Tất cả error responses tuân theo format:

```json
{
  "error": "Mô tả lỗi ngắn gọn",
  "details": {
    "field": "title",
    "message": "Tên yêu cầu cần ít nhất 10 ký tự"
  }
}
```

**HTTP Status Codes sử dụng:**
| Code | Ý nghĩa |
|------|---------|
| 200 | Thành công |
| 201 | Tạo mới thành công |
| 400 | Bad request / Validation error |
| 401 | Unauthorized (chưa đăng nhập) |
| 403 | Forbidden (không có quyền) |
| 404 | Not found |
| 429 | Rate limited |
| 500 | Server error |

---

## 9. Rate Limiting

| Endpoint | Limit | Window |
|----------|-------|--------|
| `POST /api/auth/admin-login` | 5 requests | 1 phút / IP |
| `POST /api/requests` | 10 requests | 1 phút / user |
| `POST /api/upload` | 20 requests | 1 phút / user |
| Tất cả GET endpoints | 60 requests | 1 phút / IP |

Implementation: In-memory rate limiter (đủ cho Vercel serverless scale nhỏ).
