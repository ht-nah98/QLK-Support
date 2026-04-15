# SETUP GUIDE - Hướng dẫn cài đặt & chạy project

## 1. Yêu cầu hệ thống

| Tool | Version | Mục đích |
|------|---------|---------|
| Node.js | >= 18.x | Runtime |
| npm | >= 9.x | Package manager |
| Git | >= 2.x | Version control |

**Accounts cần tạo (free):**
- [GitHub](https://github.com) - Host code
- [Vercel](https://vercel.com) - Deploy website
- [Supabase](https://supabase.com) - Database + Storage
- [Discord Developer Portal](https://discord.com/developers) - OAuth2

---

## 2. Bước 1: Tạo External Services

### 2.1 Tạo Supabase Project

1. Đăng nhập [app.supabase.com](https://app.supabase.com)
2. Click **"New Project"**
3. Điền thông tin:
   - Name: `qlk-support`
   - Database Password: (tạo mật khẩu mạnh, lưu lại)
   - Region: **Southeast Asia (Singapore)** nếu có
4. Đợi project khởi tạo (~2 phút)
5. Vào **Settings → API** → Lưu lại:
   - `Project URL` → dùng cho `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → dùng cho `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → dùng cho `SUPABASE_SERVICE_ROLE_KEY`

### 2.2 Chạy Database Migrations

1. Trong Supabase Dashboard → **SQL Editor**
2. Tạo **New Query**
3. Copy và chạy từng đoạn SQL theo thứ tự:

**Query 1: Tạo bảng users**
```sql
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_id    VARCHAR(20) NOT NULL UNIQUE,
  username      VARCHAR(100) NOT NULL,
  display_name  VARCHAR(100),
  avatar        VARCHAR(255),
  role          VARCHAR(10) NOT NULL DEFAULT 'user'
                CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_discord_id ON users(discord_id);
```

**Query 2: Tạo bảng admin_accounts**
```sql
CREATE TABLE admin_accounts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Query 3: Tạo bảng requests**
```sql
CREATE TABLE requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number  SERIAL,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type            VARCHAR(20) NOT NULL
                  CHECK (type IN ('bug', 'feature', 'update', 'improvement')),
  title           VARCHAR(100) NOT NULL,
  description     TEXT NOT NULL,
  priority        VARCHAR(20) NOT NULL
                  CHECK (priority IN ('critical', 'urgent', 'improvement')),
  status          VARCHAR(20) NOT NULL DEFAULT 'new'
                  CHECK (status IN ('new', 'received', 'in_progress', 'done', 'rejected', 'archived')),
  admin_note      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  archived_at     TIMESTAMPTZ
);

CREATE INDEX idx_requests_user_id ON requests(user_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_requests_priority ON requests(priority);
CREATE INDEX idx_requests_type ON requests(type);
CREATE INDEX idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX idx_requests_request_number ON requests(request_number);
CREATE INDEX idx_requests_status_priority ON requests(status, priority);
CREATE INDEX idx_requests_status_created ON requests(status, created_at DESC);
CREATE INDEX idx_requests_search ON requests
  USING GIN (to_tsvector('simple', title || ' ' || description));
```

**Query 4: Tạo bảng request_images**
```sql
CREATE TABLE request_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id  UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  file_name   VARCHAR(255) NOT NULL,
  file_size   INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_request_images_request_id ON request_images(request_id);
```

**Query 5: Tạo bảng status_history**
```sql
CREATE TABLE status_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id  UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  old_status  VARCHAR(20),
  new_status  VARCHAR(20) NOT NULL,
  changed_by  UUID REFERENCES users(id),
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_status_history_request_id ON status_history(request_id);
CREATE INDEX idx_status_history_created_at ON status_history(created_at);
```

**Query 6: Tạo triggers**
```sql
-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_requests_updated_at
  BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_admin_accounts_updated_at
  BEFORE UPDATE ON admin_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-log status change
CREATE OR REPLACE FUNCTION log_status_change()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO status_history (request_id, old_status, new_status)
    VALUES (NEW.id, OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_requests_status_change
  AFTER UPDATE OF status ON requests
  FOR EACH ROW EXECUTE FUNCTION log_status_change();

-- Auto-set archived_at
CREATE OR REPLACE FUNCTION set_archived_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'archived' AND OLD.status != 'archived' THEN
    NEW.archived_at = NOW();
  ELSIF NEW.status != 'archived' AND OLD.status = 'archived' THEN
    NEW.archived_at = NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_requests_archived_at
  BEFORE UPDATE OF status ON requests
  FOR EACH ROW EXECUTE FUNCTION set_archived_at();
```

### 2.3 Tạo Supabase Storage Bucket

1. Supabase Dashboard → **Storage**
2. Click **"New Bucket"**
3. Name: `request-images`
4. Public bucket: **Yes**
5. File size limit: `5242880` (5MB)
6. Allowed MIME types: `image/png, image/jpeg, image/webp`

### 2.4 Tạo Discord Application

1. Truy cập [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **"New Application"** → Tên: `QLK-Support`
3. Tab **OAuth2**:
   - Lưu **Client ID**
   - Click **"Reset Secret"** → Lưu **Client Secret**
   - **Redirects** → Add:
     - `http://localhost:3000/api/auth/callback/discord` (dev)
     - `https://qlk-support.vercel.app/api/auth/callback/discord` (production - thêm sau)

### 2.5 Lấy Discord ID của bạn (Admin)

1. Discord → User Settings → Advanced → Bật **Developer Mode**
2. Click chuột phải vào avatar của bạn → **Copy User ID**
3. Lưu lại → dùng cho `ADMIN_DISCORD_IDS`

---

## 3. Bước 2: Setup Project Local

### 3.1 Init Project

```bash
# Tạo Next.js project
npx create-next-app@14 qlk-support \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir=false \
  --import-alias="@/*"

cd qlk-support
```

### 3.2 Install Dependencies

```bash
# Production dependencies
npm install @supabase/supabase-js jsonwebtoken bcryptjs \
  @vercel/og recharts lucide-react \
  tailwind-merge clsx class-variance-authority \
  date-fns zod

# Dev dependencies
npm install -D @types/jsonwebtoken @types/bcryptjs
```

### 3.3 Setup shadcn/ui

```bash
npx shadcn-ui@latest init
# Chọn:
#   Style: Default
#   Base color: Slate
#   CSS variables: Yes

# Install components cần dùng
npx shadcn-ui@latest add button input textarea select \
  dialog toast card badge table tabs \
  dropdown-menu command calendar skeleton \
  label separator avatar
```

### 3.4 Setup Environment

```bash
cp .env.example .env.local
```

Điền các giá trị vào `.env.local`:

```env
# Discord OAuth2
DISCORD_CLIENT_ID=<Client ID từ bước 2.4>
DISCORD_CLIENT_SECRET=<Client Secret từ bước 2.4>
DISCORD_REDIRECT_URI=http://localhost:3000/api/auth/callback/discord

# Admin Discord IDs
ADMIN_DISCORD_IDS=<Discord ID từ bước 2.5>

# JWT Secret (generate bằng command dưới)
JWT_SECRET=<paste kết quả>

# Supabase (từ bước 2.1)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>

# Cron
CRON_SECRET=<random string>
```

**Generate JWT Secret:**
```bash
openssl rand -hex 32
```

**Generate CRON_SECRET:**
```bash
openssl rand -hex 16
```

### 3.5 Seed Admin Account

Tạo file script tạm để hash password:

```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('YOUR_ADMIN_PASSWORD', 12).then(h => console.log(h))"
```

Copy hash output → chạy trong Supabase SQL Editor:

```sql
INSERT INTO admin_accounts (username, password_hash)
VALUES ('admin', '<paste bcrypt hash ở đây>');
```

### 3.6 Chạy Development Server

```bash
npm run dev
```

Truy cập: `http://localhost:3000`

---

## 4. Bước 3: Deploy lên Vercel

### 4.1 Push lên GitHub

```bash
git init
git add .
git commit -m "Initial commit: QLK-Support"
git remote add origin <github-repo-url>
git push -u origin main
```

### 4.2 Import vào Vercel

1. Truy cập [vercel.com/new](https://vercel.com/new)
2. **Import Git Repository** → chọn repo `qlk-support`
3. **Framework Preset**: Next.js (auto-detect)
4. **Environment Variables** → thêm tất cả biến từ `.env.local`
   - Đổi `DISCORD_REDIRECT_URI` thành production URL
5. Click **"Deploy"**

### 4.3 Cập nhật Discord Redirect URI

1. Quay lại Discord Developer Portal
2. OAuth2 → Redirects → Thêm:
   ```
   https://qlk-support.vercel.app/api/auth/callback/discord
   ```

### 4.4 Verify

1. Truy cập `https://qlk-support.vercel.app`
2. Test login Discord
3. Test tạo request
4. Test admin login
5. Test admin dashboard

---

## 5. Troubleshooting

### Discord OAuth2 Error

| Lỗi | Nguyên nhân | Fix |
|-----|------------|-----|
| "Invalid redirect_uri" | Redirect URI không khớp | Kiểm tra URI trong Discord Portal và env var |
| "Invalid client_id" | Client ID sai | Kiểm tra DISCORD_CLIENT_ID |
| "access_denied" | User cancel authorize | Hiển thị lỗi friendly, nút retry |

### Supabase Connection Error

| Lỗi | Nguyên nhân | Fix |
|-----|------------|-----|
| "Invalid API key" | Key sai | Kiểm tra SUPABASE_SERVICE_ROLE_KEY |
| "relation does not exist" | Chưa chạy migration | Chạy lại SQL queries |
| "permission denied" | RLS chặn | Kiểm tra dùng service_role key |

### Vercel Deploy Error

| Lỗi | Nguyên nhân | Fix |
|-----|------------|-----|
| Build failed | Missing env vars | Thêm env vars trong Vercel Dashboard |
| 500 Internal Server Error | Runtime error | Check Vercel Function Logs |
| Cron not running | vercel.json sai | Kiểm tra cron config |

---

## 6. Useful Commands

```bash
# Development
npm run dev          # Start dev server (localhost:3000)
npm run build        # Build production
npm run start        # Start production server
npm run lint         # Run ESLint

# Database
# → Dùng Supabase Dashboard SQL Editor

# Deploy
vercel               # Deploy preview
vercel --prod        # Deploy production
git push origin main # Auto-deploy via GitHub integration
```
