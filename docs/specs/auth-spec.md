# AUTH SPEC - Đặc tả Xác thực & Phân quyền

## 1. Tổng quan

Hệ thống có 2 loại người dùng và 3 phương thức đăng nhập:

| Vai trò | Phương thức đăng nhập | Quyền |
|---------|----------------------|-------|
| User | Discord OAuth2 | Tạo request, xem request của mình |
| Admin | Discord OAuth2 (whitelist ID) | Toàn quyền admin dashboard |
| Admin | Username/Password (backup) | Toàn quyền admin dashboard |

---

## 2. Discord OAuth2 Flow

### 2.1 Cấu hình Discord Application

Tạo application tại [Discord Developer Portal](https://discord.com/developers/applications):

```
Application Name: QLK-Support
Redirect URI: https://qlk-support.vercel.app/api/auth/callback/discord
Scopes: identify (lấy user info)
```

**Thông tin cần lấy từ Discord:**
| Field | OAuth2 Scope | Mô tả |
|-------|-------------|-------|
| `id` | identify | Discord user ID (unique, dùng làm key) |
| `username` | identify | Discord username |
| `avatar` | identify | Avatar hash → construct URL |
| `global_name` | identify | Display name |

### 2.2 Login Flow

```
User click "Đăng nhập bằng Discord"
        │
        ▼
Redirect → Discord OAuth2 Authorization URL
  https://discord.com/oauth2/authorize?
    client_id=XXX
    &redirect_uri=XXX
    &response_type=code
    &scope=identify
        │
        ▼
User authorize trên Discord
        │
        ▼
Discord redirect → /api/auth/callback/discord?code=XXX
        │
        ▼
Server exchange code → access_token
        │
        ▼
Server fetch user info từ Discord API
  GET https://discord.com/api/v10/users/@me
  Authorization: Bearer {access_token}
        │
        ▼
Server check: user đã tồn tại trong DB?
  ┌─────┴─────┐
  Chưa       Rồi
  │           │
  ▼           ▼
 Tạo mới    Cập nhật
 user        username/avatar
 record      (có thể đã đổi)
        │
        ▼
Check: discord_id có trong ADMIN_DISCORD_IDS?
  ┌─────┴─────┐
  Không       Có
  │           │
  ▼           ▼
 role=user   role=admin
        │
        ▼
Tạo JWT session token
        │
        ▼
Set HTTP-only cookie + redirect
  Admin → /admin
  User  → /new (hoặc trang trước đó)
```

### 2.3 Avatar URL Construction

```
Discord avatar URL format:
https://cdn.discordapp.com/avatars/{user_id}/{avatar_hash}.png

Nếu user không có avatar (null):
https://cdn.discordapp.com/embed/avatars/{user_id % 5}.png
```

---

## 3. Admin Username/Password Login (Backup)

### 3.1 Mục đích

Phương thức backup khi Discord OAuth2 gặp vấn đề, hoặc admin cần đăng nhập nhanh không qua Discord.

### 3.2 Login Flow

```
Admin click "Đăng nhập Admin" (link nhỏ dưới button Discord)
        │
        ▼
Hiển thị form: Username + Password
        │
        ▼
POST /api/auth/admin-login
  { username, password }
        │
        ▼
Server: tìm admin_accounts by username
        │
   ┌────┴────┐
 Không     Tìm thấy
 tìm thấy    │
   │          ▼
   ▼       bcrypt.compare(password, hash)
 Error       │
 "Sai      ┌─┴──┐
 thông     Sai  Đúng
 tin"      │     │
           ▼     ▼
         Error  Tạo JWT (role=admin)
         "Sai   Set cookie
         thông  Redirect → /admin
         tin"
```

### 3.3 Bảo mật Password

- Hash: **bcrypt** với salt rounds = 12
- Password policy: tối thiểu 8 ký tự
- Rate limiting: tối đa 5 lần thử / phút / IP
- Lockout: sau 10 lần sai → khóa 30 phút

### 3.4 Seed Admin Account

Khi deploy lần đầu, tạo admin account qua script hoặc Supabase SQL:

```sql
INSERT INTO admin_accounts (username, password_hash)
VALUES ('admin', '$2b$12$...');  -- bcrypt hash
```

Admin có thể đổi password qua admin settings (phase sau).

---

## 4. JWT Session Management

### 4.1 Token Structure

```json
{
  "sub": "user-uuid-in-db",
  "discord_id": "123456789",
  "username": "displayname",
  "avatar": "avatar-hash",
  "role": "user | admin",
  "iat": 1713000000,
  "exp": 1713086400
}
```

### 4.2 Token Config

| Setting | Giá trị |
|---------|---------|
| Algorithm | HS256 |
| Secret | `JWT_SECRET` env var (random 64 chars) |
| Expiry | 24 giờ |
| Storage | HTTP-only, Secure, SameSite=Lax cookie |
| Cookie name | `qlk-session` |

### 4.3 Token Refresh

- Không dùng refresh token (giữ đơn giản cho v1)
- Khi token hết hạn → redirect về /login
- Mỗi request đến API → verify token → nếu còn > 1h → auto extend thêm 24h

### 4.4 Logout

```
POST /api/auth/logout
  → Clear cookie qlk-session
  → Redirect /login
```

---

## 5. Phân quyền (Authorization)

### 5.1 Role-Based Access Control

```
                    ┌──────────────┐
                    │   Public     │
                    │  /, /login   │
                    └──────┬───────┘
                           │
              ┌────────────┴────────────┐
              │                         │
        ┌─────┴──────┐          ┌──────┴──────┐
        │    User    │          │    Admin    │
        │  /new      │          │  /admin     │
        │  /my-reqs  │          │  /admin/*   │
        └────────────┘          │  + all User │
                                └─────────────┘
```

### 5.2 Chi tiết quyền

| Route | Public | User | Admin |
|-------|--------|------|-------|
| `/` | Xem | Xem | Xem |
| `/login` | Xem | Redirect home | Redirect admin |
| `/new` | Redirect login | Tạo request | Tạo request |
| `/my-requests` | Redirect login | Xem requests của mình | Xem requests của mình |
| `/admin` | Redirect login | Redirect home (403) | Full access |
| `/admin/requests` | Redirect login | Redirect home (403) | Full access |
| `/admin/requests/[id]` | Redirect login | Redirect home (403) | Full access |
| `/admin/archive` | Redirect login | Redirect home (403) | Full access |
| `API: POST /requests` | 401 | Tạo (owner=self) | Tạo |
| `API: GET /requests` | 401 | Chỉ của mình | Tất cả |
| `API: PATCH /requests/[id]` | 401 | 403 | Update status/note |
| `API: DELETE /requests/[id]` | 401 | 403 | Delete |

### 5.3 Middleware Implementation

```
middleware.ts (Next.js)
  │
  ├─ Public routes (/, /login, /api/auth/*) → Pass through
  │
  ├─ User routes (/new, /my-requests) → Check JWT exists & valid
  │   └─ No token → Redirect /login?redirect={current_path}
  │
  └─ Admin routes (/admin/*) → Check JWT exists & valid & role=admin
      ├─ No token → Redirect /login
      └─ role≠admin → Redirect / with toast "Không có quyền truy cập"
```

---

## 6. Row Level Security (Supabase RLS)

### 6.1 Policies cho bảng `requests`

```sql
-- User chỉ xem requests của mình
CREATE POLICY "Users can view own requests"
  ON requests FOR SELECT
  USING (user_id = auth.uid());

-- User chỉ tạo request cho chính mình
CREATE POLICY "Users can create own requests"
  ON requests FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Admin xem tất cả
CREATE POLICY "Admin can view all requests"
  ON requests FOR SELECT
  USING (is_admin(auth.uid()));

-- Admin update tất cả
CREATE POLICY "Admin can update all requests"
  ON requests FOR UPDATE
  USING (is_admin(auth.uid()));

-- Admin delete
CREATE POLICY "Admin can delete requests"
  ON requests FOR DELETE
  USING (is_admin(auth.uid()));
```

> **Lưu ý**: Vì dùng JWT custom (không dùng Supabase Auth), RLS sẽ được xử lý ở tầng API thay vì Supabase native RLS. API sử dụng Supabase service_role key và tự enforce authorization.

---

## 7. Admin Configuration

### 7.1 Environment Variables

```env
# Discord OAuth2
DISCORD_CLIENT_ID=xxx
DISCORD_CLIENT_SECRET=xxx
DISCORD_REDIRECT_URI=https://qlk-support.vercel.app/api/auth/callback/discord

# Admin Discord IDs (comma-separated)
ADMIN_DISCORD_IDS=123456789,987654321

# JWT
JWT_SECRET=random-64-character-string

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=xxx
```

### 7.2 Thêm Admin mới

Để thêm admin mới:
1. Lấy Discord ID của người đó
2. Thêm vào `ADMIN_DISCORD_IDS` env var trên Vercel
3. Redeploy

---

## 8. Security Checklist

- [ ] Discord OAuth2 state parameter chống CSRF
- [ ] JWT secret đủ dài và random
- [ ] HTTP-only cookie chống XSS đánh cắp token
- [ ] Secure flag trên cookie (chỉ HTTPS)
- [ ] SameSite=Lax chống CSRF
- [ ] Rate limiting trên login endpoints
- [ ] Password hash bằng bcrypt (salt rounds 12)
- [ ] Input sanitization trên tất cả endpoints
- [ ] CORS config đúng domain
- [ ] Environment variables không commit vào git
