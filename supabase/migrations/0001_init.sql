-- =====================================================
-- QLK-Support — Initial Database Migration
-- Chạy trong Supabase SQL Editor (toàn bộ file 1 lần)
-- =====================================================

-- USERS --------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_id    VARCHAR(32) NOT NULL UNIQUE,
  username      VARCHAR(100) NOT NULL,
  display_name  VARCHAR(100),
  avatar        VARCHAR(255),
  role          VARCHAR(10) NOT NULL DEFAULT 'user'
                CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_users_discord_id ON users(discord_id);

-- ADMIN ACCOUNTS ----------------------------------------
CREATE TABLE IF NOT EXISTS admin_accounts (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username      VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- REQUESTS ----------------------------------------------
CREATE TABLE IF NOT EXISTS requests (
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
                  CHECK (status IN ('new','received','in_progress','done','rejected','archived')),
  admin_note      TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  archived_at     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_requests_user_id          ON requests(user_id);
CREATE INDEX IF NOT EXISTS idx_requests_status           ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_priority         ON requests(priority);
CREATE INDEX IF NOT EXISTS idx_requests_type             ON requests(type);
CREATE INDEX IF NOT EXISTS idx_requests_created_at       ON requests(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_request_number   ON requests(request_number);
CREATE INDEX IF NOT EXISTS idx_requests_status_priority  ON requests(status, priority);
CREATE INDEX IF NOT EXISTS idx_requests_status_created   ON requests(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_requests_search           ON requests
  USING GIN (to_tsvector('simple', title || ' ' || description));

-- REQUEST IMAGES ----------------------------------------
CREATE TABLE IF NOT EXISTS request_images (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id  UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  image_url   TEXT NOT NULL,
  file_name   VARCHAR(255) NOT NULL,
  file_size   INTEGER NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_request_images_request_id ON request_images(request_id);

-- STATUS HISTORY ----------------------------------------
CREATE TABLE IF NOT EXISTS status_history (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id  UUID NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  old_status  VARCHAR(20),
  new_status  VARCHAR(20) NOT NULL,
  changed_by  UUID REFERENCES users(id),
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_status_history_request_id ON status_history(request_id);
CREATE INDEX IF NOT EXISTS idx_status_history_created_at ON status_history(created_at);

-- TRIGGERS ----------------------------------------------
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_users_updated_at ON users;
CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trigger_requests_updated_at ON requests;
CREATE TRIGGER trigger_requests_updated_at
  BEFORE UPDATE ON requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

DROP TRIGGER IF EXISTS trigger_admin_accounts_updated_at ON admin_accounts;
CREATE TRIGGER trigger_admin_accounts_updated_at
  BEFORE UPDATE ON admin_accounts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Log status changes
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

DROP TRIGGER IF EXISTS trigger_requests_status_change ON requests;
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

DROP TRIGGER IF EXISTS trigger_requests_archived_at ON requests;
CREATE TRIGGER trigger_requests_archived_at
  BEFORE UPDATE OF status ON requests
  FOR EACH ROW EXECUTE FUNCTION set_archived_at();
