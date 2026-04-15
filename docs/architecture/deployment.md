# DEPLOYMENT - Chiến lược Deploy & Infrastructure

## 1. Tổng quan Infrastructure

```
┌─────────────────────────────────────────────────────┐
│                    INTERNET                         │
│                       │                             │
│                       ▼                             │
│  ┌─────────────────────────────────────────┐       │
│  │           Vercel Edge Network            │       │
│  │  ┌──────────┐  ┌──────────┐  ┌────────┐│       │
│  │  │  Static  │  │Serverless│  │  Edge  ││       │
│  │  │  Assets  │  │Functions │  │Runtime ││       │
│  │  │ (CDN)    │  │(API)     │  │(OG,MW) ││       │
│  │  └──────────┘  └────┬─────┘  └────────┘│       │
│  └──────────────────────┼──────────────────┘       │
│                         │                           │
│            ┌────────────┴────────────┐              │
│            │                         │              │
│            ▼                         ▼              │
│  ┌──────────────────┐  ┌──────────────────┐        │
│  │    Supabase      │  │     Discord      │        │
│  │  ┌────────────┐  │  │   OAuth2 API     │        │
│  │  │ PostgreSQL │  │  └──────────────────┘        │
│  │  └────────────┘  │                              │
│  │  ┌────────────┐  │                              │
│  │  │  Storage   │  │                              │
│  │  │  (Images)  │  │                              │
│  │  └────────────┘  │                              │
│  └──────────────────┘                              │
└─────────────────────────────────────────────────────┘
```

**Tổng chi phí: $0** (tất cả free tier)

---

## 2. Vercel Configuration

### 2.1 Project Setup

```bash
# Deploy từ GitHub repo
# Vercel auto-detect Next.js → zero config

# Hoặc manual qua Vercel CLI:
npm i -g vercel
vercel login
vercel
```

### 2.2 `vercel.json`

```json
{
  "crons": [
    {
      "path": "/api/cron/cleanup",
      "schedule": "0 2 * * *"
    }
  ],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
```

### 2.3 Environment Variables (Vercel Dashboard)

```
# Discord OAuth2
DISCORD_CLIENT_ID=<từ Discord Developer Portal>
DISCORD_CLIENT_SECRET=<từ Discord Developer Portal>
DISCORD_REDIRECT_URI=https://qlk-support.vercel.app/api/auth/callback/discord

# Admin
ADMIN_DISCORD_IDS=<Discord ID của PO, comma-separated>

# JWT
JWT_SECRET=<random 64 chars - dùng: openssl rand -hex 32>

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>

# Cron
CRON_SECRET=<random string để verify cron requests>
```

### 2.4 Free Tier Limits (Hobby Plan)

| Resource | Limit | Ghi chú |
|----------|-------|---------|
| Bandwidth | 100 GB/month | Đủ cho nội bộ |
| Serverless Execution | 100 GB-hours/month | Đủ |
| Edge Middleware | 1M invocations/month | Đủ |
| Cron Jobs | 1 per day | Đủ cho cleanup |
| Build Minutes | 6000 min/month | Đủ |
| Deployments | Unlimited | Auto-deploy on push |
| Preview Deploys | Unlimited | Mỗi PR có preview URL |

---

## 3. Supabase Configuration

### 3.1 Project Setup

1. Tạo project tại [app.supabase.com](https://app.supabase.com)
2. Chọn region: **Southeast Asia (Singapore)** nếu có
3. Lưu lại: Project URL, anon key, service role key

### 3.2 Database Setup

Chạy SQL migration trong Supabase SQL Editor:

```
File: docs/architecture/database-schema.md
→ Copy toàn bộ CREATE TABLE statements
→ Paste vào SQL Editor → Run
```

Thứ tự chạy:
1. Tạo bảng `users`
2. Tạo bảng `admin_accounts`
3. Tạo bảng `requests`
4. Tạo bảng `request_images`
5. Tạo bảng `status_history`
6. Tạo triggers & functions
7. Seed admin account

### 3.3 Storage Setup

1. Tạo bucket `request-images`
2. Set public: **Yes**
3. Policies:
   - Authenticated users can upload
   - Public can read (để hiển thị ảnh)
   - Service role can delete (cho cleanup cron)

```sql
-- Storage policies
-- Allow authenticated upload
CREATE POLICY "Allow authenticated upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'request-images');

-- Allow public read
CREATE POLICY "Allow public read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'request-images');

-- Allow service role delete
CREATE POLICY "Allow service delete"
ON storage.objects FOR DELETE
TO service_role
USING (bucket_id = 'request-images');
```

### 3.4 Free Tier Limits

| Resource | Limit |
|----------|-------|
| Database | 500 MB |
| Storage | 1 GB |
| Bandwidth | 5 GB/month |
| API Requests | 500K/month |
| Auth MAU | 50K |
| Edge Functions | 500K invocations |

---

## 4. Discord Application Setup

### 4.1 Tạo Application

1. Truy cập [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **"New Application"**
3. Tên: `QLK-Support`
4. Tab **OAuth2**:
   - Lưu **Client ID** và **Client Secret**
   - Thêm Redirect URI: `https://qlk-support.vercel.app/api/auth/callback/discord`
   - Khi dev: thêm `http://localhost:3000/api/auth/callback/discord`

### 4.2 OAuth2 Scopes

Chỉ cần scope `identify`:
- Lấy user ID, username, avatar, display name
- **Không** cần `email`, `guilds`, hay scope nào khác

---

## 5. GitHub Repository

### 5.1 Repo Structure

```
qlk-support/                  ← GitHub repo
├── .github/
│   └── workflows/            (optional: CI checks)
├── app/                      ← Next.js App Router
├── components/
├── lib/
├── public/
├── docs/                     ← Tài liệu (folder này)
├── .env.example              ← Template env (commit)
├── .env.local                ← Real env (KHÔNG commit)
├── .gitignore
├── next.config.js
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
└── README.md
```

### 5.2 `.gitignore`

```gitignore
# dependencies
node_modules/

# next.js
.next/
out/

# env
.env
.env.local
.env.production

# vercel
.vercel

# misc
.DS_Store
*.tsbuildinfo
```

### 5.3 `.env.example`

```env
# Discord OAuth2
DISCORD_CLIENT_ID=
DISCORD_CLIENT_SECRET=
DISCORD_REDIRECT_URI=http://localhost:3000/api/auth/callback/discord

# Admin Discord IDs (comma-separated)
ADMIN_DISCORD_IDS=

# JWT Secret (generate: openssl rand -hex 32)
JWT_SECRET=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Cron Secret
CRON_SECRET=
```

---

## 6. Deploy Workflow

### 6.1 Lần đầu (First Deploy)

```
Step 1: Setup Services
  ├─ Tạo Supabase project → lấy keys
  ├─ Tạo Discord Application → lấy client ID/secret
  └─ Tạo GitHub repo

Step 2: Setup Database
  ├─ Chạy SQL migrations trên Supabase
  ├─ Tạo storage bucket
  └─ Seed admin account

Step 3: Deploy to Vercel
  ├─ Import GitHub repo vào Vercel
  ├─ Set environment variables
  ├─ Deploy
  └─ Verify: truy cập qlk-support.vercel.app

Step 4: Configure Discord Redirect
  └─ Update redirect URI sang production URL

Step 5: Test
  ├─ Login bằng Discord
  ├─ Tạo test request
  ├─ Login admin
  └─ Verify admin dashboard
```

### 6.2 Updates sau này

```
git push origin main
  → Vercel auto-detect
  → Build & deploy (~30s-1min)
  → New version live
```

Mỗi PR → Vercel tạo Preview Deployment → test trước khi merge.

---

## 7. Development Workflow

### 7.1 Local Development

```bash
# Clone repo
git clone <repo-url>
cd qlk-support

# Install dependencies
npm install

# Setup env
cp .env.example .env.local
# Điền các giá trị vào .env.local

# Run dev server
npm run dev
# → http://localhost:3000
```

### 7.2 Dev vs Production

| Config | Development | Production |
|--------|-------------|------------|
| URL | localhost:3000 | qlk-support.vercel.app |
| Discord Redirect | localhost:3000/api/auth/callback/discord | qlk-support.vercel.app/api/auth/callback/discord |
| Supabase | Cùng project (hoặc tạo riêng) | Production project |
| Cron | Không chạy | Mỗi ngày 02:00 UTC |

---

## 8. Monitoring & Maintenance

### 8.1 Vercel Dashboard

- **Deployments**: Xem lịch sử deploy, rollback nếu cần
- **Analytics**: Traffic, performance (free tier có basic analytics)
- **Logs**: Serverless function logs (real-time)
- **Cron**: Xem lịch sử chạy cron, success/failure

### 8.2 Supabase Dashboard

- **Database**: Xem data, chạy query trực tiếp
- **Storage**: Quản lý files
- **Logs**: API logs, auth logs

### 8.3 Backup

- **Database**: Supabase tự backup daily (free tier: 7 ngày)
- **Code**: GitHub repo
- **Env vars**: Lưu backup ở nơi an toàn (password manager)

### 8.4 Scaling (nếu cần trong tương lai)

| Bottleneck | Giải pháp |
|-----------|----------|
| Supabase free tier hết | Upgrade lên Pro ($25/month) |
| Vercel bandwidth | Upgrade lên Pro ($20/month) |
| Nhiều user đồng thời | Vercel auto-scale serverless |
| Storage đầy | Cleanup ảnh cũ hoặc upgrade Supabase |
