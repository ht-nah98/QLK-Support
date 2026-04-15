# DATABASE SCHEMA - Thiết kế cơ sở dữ liệu

## 1. Tổng quan

Database: **PostgreSQL** trên Supabase (free tier).

```
┌──────────────┐     ┌──────────────────┐     ┌─────────────────┐
│    users     │     │    requests      │     │ request_images  │
│──────────────│     │──────────────────│     │─────────────────│
│ id (PK)      │◄────│ user_id (FK)     │     │ id (PK)         │
│ discord_id   │     │ id (PK)          │◄────│ request_id (FK) │
│ username     │     │ type             │     │ image_url       │
│ avatar       │     │ title            │     │ file_name       │
│ display_name │     │ description      │     │ file_size       │
│ role         │     │ priority         │     │ created_at      │
│ created_at   │     │ status           │     └─────────────────┘
│ updated_at   │     │ admin_note       │
└──────────────┘     │ request_number   │     ┌─────────────────┐
                     │ created_at       │     │ admin_accounts  │
                     │ updated_at       │     │─────────────────│
                     │ archived_at      │     │ id (PK)         │
                     └──────────────────┘     │ username        │
                                              │ password_hash   │
                     ┌──────────────────┐     │ created_at      │
                     │ status_history   │     │ updated_at      │
                     │──────────────────│     └─────────────────┘
                     │ id (PK)          │
                     │ request_id (FK)  │
                     │ old_status       │
                     │ new_status       │
                     │ changed_by       │
                     │ created_at       │
                     └──────────────────┘
```

---

## 2. Chi tiết từng bảng

### 2.1 `users` - Người dùng Discord

Lưu thông tin user đăng nhập qua Discord OAuth2.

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

-- Index
CREATE INDEX idx_users_discord_id ON users(discord_id);
```

| Column | Type | Nullable | Default | Mô tả |
|--------|------|----------|---------|-------|
| id | UUID | No | gen_random_uuid() | Primary key |
| discord_id | VARCHAR(20) | No | - | Discord user ID (unique) |
| username | VARCHAR(100) | No | - | Discord username |
| display_name | VARCHAR(100) | Yes | - | Discord display/global name |
| avatar | VARCHAR(255) | Yes | - | Discord avatar hash |
| role | VARCHAR(10) | No | 'user' | 'user' hoặc 'admin' |
| created_at | TIMESTAMPTZ | No | NOW() | Thời điểm tạo tài khoản |
| updated_at | TIMESTAMPTZ | No | NOW() | Cập nhật lần cuối |

---

### 2.2 `admin_accounts` - Tài khoản Admin backup

Tài khoản username/password cho admin đăng nhập khi không dùng Discord.

```sql
CREATE TABLE admin_accounts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

| Column | Type | Nullable | Default | Mô tả |
|--------|------|----------|---------|-------|
| id | UUID | No | gen_random_uuid() | Primary key |
| username | VARCHAR(50) | No | - | Tên đăng nhập (unique) |
| password_hash | VARCHAR(255) | No | - | bcrypt hash của password |
| created_at | TIMESTAMPTZ | No | NOW() | Thời điểm tạo |
| updated_at | TIMESTAMPTZ | No | NOW() | Cập nhật lần cuối |

---

### 2.3 `requests` - Yêu cầu

Bảng chính lưu các yêu cầu từ user.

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

-- Indexes
CREATE INDEX idx_requests_user_id ON requests(user_id);
CREATE INDEX idx_requests_status ON requests(status);
CREATE INDEX idx_requests_priority ON requests(priority);
CREATE INDEX idx_requests_type ON requests(type);
CREATE INDEX idx_requests_created_at ON requests(created_at DESC);
CREATE INDEX idx_requests_request_number ON requests(request_number);

-- Composite index cho admin dashboard filter
CREATE INDEX idx_requests_status_priority ON requests(status, priority);
CREATE INDEX idx_requests_status_created ON requests(status, created_at DESC);

-- Full-text search index
CREATE INDEX idx_requests_search ON requests
  USING GIN (to_tsvector('simple', title || ' ' || description));
```

| Column | Type | Nullable | Default | Mô tả |
|--------|------|----------|---------|-------|
| id | UUID | No | gen_random_uuid() | Primary key |
| request_number | SERIAL | No | Auto-increment | Số thứ tự hiển thị (#1, #2, ...) |
| user_id | UUID (FK) | No | - | Người tạo request |
| type | VARCHAR(20) | No | - | Loại: bug/feature/update/improvement |
| title | VARCHAR(100) | No | - | Tên yêu cầu |
| description | TEXT | No | - | Mô tả chi tiết |
| priority | VARCHAR(20) | No | - | Mức độ: critical/urgent/improvement |
| status | VARCHAR(20) | No | 'new' | Trạng thái hiện tại |
| admin_note | TEXT | Yes | - | Ghi chú từ admin |
| created_at | TIMESTAMPTZ | No | NOW() | Thời điểm tạo |
| updated_at | TIMESTAMPTZ | No | NOW() | Cập nhật lần cuối |
| archived_at | TIMESTAMPTZ | Yes | - | Thời điểm archive (null = chưa archive) |

---

### 2.4 `request_images` - Hình ảnh đính kèm

Lưu metadata ảnh upload kèm request.

```sql
CREATE TABLE request_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id  UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  file_name   VARCHAR(255) NOT NULL,
  file_size   INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX idx_request_images_request_id ON request_images(request_id);
```

| Column | Type | Nullable | Default | Mô tả |
|--------|------|----------|---------|-------|
| id | UUID | No | gen_random_uuid() | Primary key |
| request_id | UUID (FK) | No | - | Request đính kèm |
| image_url | TEXT | No | - | URL ảnh trên Supabase Storage |
| file_name | VARCHAR(255) | No | - | Tên file gốc |
| file_size | INTEGER | No | - | Kích thước file (bytes) |
| created_at | TIMESTAMPTZ | No | NOW() | Thời điểm upload |

---

### 2.5 `status_history` - Lịch sử thay đổi trạng thái

Ghi log mỗi lần status của request thay đổi, phục vụ timeline trên detail page.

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

-- Index
CREATE INDEX idx_status_history_request_id ON status_history(request_id);
CREATE INDEX idx_status_history_created_at ON status_history(created_at);
```

| Column | Type | Nullable | Default | Mô tả |
|--------|------|----------|---------|-------|
| id | UUID | No | gen_random_uuid() | Primary key |
| request_id | UUID (FK) | No | - | Request được thay đổi |
| old_status | VARCHAR(20) | Yes | - | Trạng thái cũ (null khi tạo mới) |
| new_status | VARCHAR(20) | No | - | Trạng thái mới |
| changed_by | UUID (FK) | Yes | - | User/Admin thực hiện thay đổi |
| note | TEXT | Yes | - | Ghi chú kèm thay đổi |
| created_at | TIMESTAMPTZ | No | NOW() | Thời điểm thay đổi |

---

## 3. Triggers & Functions

### 3.1 Auto-update `updated_at`

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Áp dụng cho các bảng
CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_requests_updated_at
  BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_admin_accounts_updated_at
  BEFORE UPDATE ON admin_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

### 3.2 Auto-log status change

```sql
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
```

### 3.3 Auto-set `archived_at`

```sql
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

---

## 4. Cron Queries

### 4.1 Auto-archive (requests > 3 tháng)

```sql
-- Chạy hàng ngày qua Vercel Cron
UPDATE requests
SET status = 'archived'
WHERE status NOT IN ('archived')
  AND created_at < NOW() - INTERVAL '3 months';
```

### 4.2 Hard delete (archived > 6 tháng)

```sql
-- Chạy hàng ngày qua Vercel Cron
-- Xóa images từ Storage trước, sau đó xóa records
-- Step 1: Lấy danh sách image URLs cần xóa
SELECT ri.image_url
FROM request_images ri
JOIN requests r ON ri.request_id = r.id
WHERE r.created_at < NOW() - INTERVAL '6 months';

-- Step 2: Xóa records (CASCADE sẽ xóa request_images và status_history)
DELETE FROM requests
WHERE created_at < NOW() - INTERVAL '6 months';
```

---

## 5. Supabase Storage

### 5.1 Bucket Configuration

```
Bucket name: request-images
Public: Yes (để hiển thị ảnh không cần auth)
File size limit: 5MB
Allowed MIME types: image/png, image/jpeg, image/webp
```

### 5.2 File Naming Convention

```
request-images/
  └── {user_discord_id}/
      └── {request_id}/
          ├── {timestamp}-{random}.png
          ├── {timestamp}-{random}.jpg
          └── ...
```

**Ví dụ:**
```
request-images/123456789/550e8400-e29b/1713000000-a1b2c3.png
```

---

## 6. Seed Data

### 6.1 Admin Account (chạy 1 lần khi deploy)

```sql
-- Password: thay đổi sau khi deploy!
-- Hash được tạo bằng: bcrypt.hash('admin_password_here', 12)
INSERT INTO admin_accounts (username, password_hash)
VALUES (
  'admin',
  '$2b$12$LJ3m4ks9Hk8vGpN5eX5Y5OQ7.5S6Kj8YB1Z2wXrC4dMnP6eQ3K'
);
```

### 6.2 Initial status_history cho mỗi request mới

```sql
-- Tự động tạo khi INSERT request (qua API, không cần trigger)
INSERT INTO status_history (request_id, old_status, new_status)
VALUES ({new_request_id}, NULL, 'new');
```

---

## 7. Query Examples

### 7.1 Dashboard stats

```sql
-- Tổng requests active
SELECT COUNT(*) FROM requests WHERE status != 'archived';

-- Requests mới hôm nay
SELECT COUNT(*) FROM requests
WHERE created_at >= CURRENT_DATE AND status != 'archived';

-- Đang xử lý
SELECT COUNT(*) FROM requests WHERE status = 'in_progress';

-- Chờ tiếp nhận
SELECT COUNT(*) FROM requests WHERE status = 'new';
```

### 7.2 Request list với filter

```sql
SELECT
  r.*,
  u.username,
  u.display_name,
  u.avatar,
  (SELECT COUNT(*) FROM request_images ri WHERE ri.request_id = r.id) as image_count
FROM requests r
JOIN users u ON r.user_id = u.id
WHERE r.status != 'archived'
  AND ($1::text IS NULL OR r.type = $1)
  AND ($2::text IS NULL OR r.priority = $2)
  AND ($3::text IS NULL OR r.status = $3)
  AND ($4::timestamptz IS NULL OR r.created_at >= $4)
  AND ($5::timestamptz IS NULL OR r.created_at <= $5)
ORDER BY r.created_at DESC
LIMIT $6 OFFSET $7;
```

### 7.3 Full-text search

```sql
SELECT r.*, u.username, u.avatar
FROM requests r
JOIN users u ON r.user_id = u.id
WHERE to_tsvector('simple', r.title || ' ' || r.description)
  @@ plainto_tsquery('simple', $1)
ORDER BY r.created_at DESC;
```
