# TECH STACK - Công nghệ & Lý do lựa chọn

## 1. Tổng quan kiến trúc

```
┌─────────────────────────────────────────────────────────┐
│                      FRONTEND                           │
│                                                         │
│  Next.js 14 (App Router) + Tailwind CSS + shadcn/ui    │
│  Deploy: Vercel (qlk-support.vercel.app)               │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                      BACKEND                            │
│                                                         │
│  Next.js API Routes (serverless functions)              │
│  Auth: Discord OAuth2 + JWT + bcrypt                    │
│  OG: @vercel/og (dynamic image generation)              │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                      DATA LAYER                         │
│                                                         │
│  Supabase (PostgreSQL + Storage)                        │
│  DB: requests, users, admin_accounts                    │
│  Storage: request screenshots                           │
│                                                         │
├─────────────────────────────────────────────────────────┤
│                      CRON JOBS                          │
│                                                         │
│  Vercel Cron: auto-archive (3 tháng), delete (6 tháng) │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Chi tiết từng công nghệ

### 2.1 Framework: Next.js 14 (App Router)

| Tiêu chí | Chi tiết |
|----------|---------|
| Version | 14.x (stable App Router) |
| Router | App Router (`/app` directory) |
| Rendering | SSR cho pages, RSC cho components tĩnh |
| API | Route Handlers (`/app/api/`) |

**Lý do chọn:**
- **All-in-one**: Frontend + Backend + API trong 1 project
- **Vercel native**: Deploy zero-config, tối ưu performance
- **App Router**: Layout nesting, loading states, error boundaries built-in
- **Server Components**: Giảm JS bundle, fetch data server-side
- **Middleware**: Auth check ở edge, nhanh

**Alternatives đã cân nhắc:**
| Option | Lý do không chọn |
|--------|-----------------|
| Vite + Express | Phải maintain 2 projects, deploy phức tạp hơn |
| Remix | Ecosystem nhỏ hơn, ít tài liệu tiếng Việt |
| Nuxt (Vue) | Team quen React hơn |

---

### 2.2 Styling: Tailwind CSS + shadcn/ui

| Tiêu chí | Chi tiết |
|----------|---------|
| Tailwind | v3.4+ |
| UI Library | shadcn/ui (component collection, không phải dependency) |
| Icons | Lucide React |
| Charts | Recharts |

**Lý do chọn:**
- **Tailwind**: Nhanh, utility-first, không conflict CSS, responsive dễ
- **shadcn/ui**: Copy-paste components, customize 100%, không bloat dependency
- **Lucide**: Icon set đầy đủ, nhẹ, tree-shakeable
- **Recharts**: Chart library phổ biến nhất cho React, dễ customize

**shadcn/ui components sẽ dùng:**
- Button, Input, Textarea, Select, Dialog, Toast
- Card, Badge, Table, Tabs
- DropdownMenu, Command (search), Calendar (date picker)
- Skeleton (loading states)

---

### 2.3 Database & Storage: Supabase

| Tiêu chí | Chi tiết |
|----------|---------|
| Database | PostgreSQL 15 |
| Storage | Supabase Storage (S3-compatible) |
| Plan | Free tier |

**Free tier limits:**
| Resource | Limit | Dự kiến sử dụng |
|----------|-------|-----------------|
| Database | 500MB | Đủ cho hàng ngàn requests |
| Storage | 1GB | ~200 requests x 5 ảnh = ~1000 ảnh |
| API requests | 500K/month | Dư thừa cho nội bộ |
| Bandwidth | 5GB/month | Đủ |
| Edge Functions | 500K invocations | Không dùng |

**Lý do chọn:**
- **PostgreSQL thật**: Query mạnh, index, full-text search
- **Storage built-in**: Upload ảnh trực tiếp, có CDN
- **Free tier rộng**: Đủ cho team nội bộ
- **Dashboard**: Quản lý DB qua web UI
- **Client library**: `@supabase/supabase-js` dễ dùng

**Alternatives đã cân nhắc:**
| Option | Lý do không chọn |
|--------|-----------------|
| Firebase/Firestore | NoSQL khó query phức tạp cho dashboard |
| PlanetScale | Free tier bị giới hạn hơn |
| Neon | Mới, ít tài liệu |
| SQLite + Turso | Không có storage built-in |

---

### 2.4 Authentication

| Component | Tech |
|-----------|------|
| Discord OAuth2 | Direct implementation (không dùng NextAuth) |
| Session | JWT trong HTTP-only cookie |
| Password hash | bcrypt (salt rounds 12) |

**Lý do không dùng NextAuth/Auth.js:**
- Overhead lớn cho chỉ 1 provider (Discord)
- Tự implement Discord OAuth2 đơn giản (~100 lines)
- Kiểm soát hoàn toàn flow
- Không phụ thuộc thêm dependency

**Libraries:**
- `jsonwebtoken`: Tạo và verify JWT
- `bcryptjs`: Hash password (pure JS, không cần native build)

---

### 2.5 OG Image Generation

| Component | Tech |
|-----------|------|
| Library | `@vercel/og` |
| Approach | Dynamic generation tại edge |
| Reference | ogify (https://github.com/ogify/ogify) |

**Cách hoạt động:**
- Route `/api/og` trả về image (PNG)
- Dùng JSX → render ra image tại edge
- Cache tự động bởi Vercel CDN
- Meta tags trỏ đến route này

```html
<meta property="og:image" content="https://qlk-support.vercel.app/api/og" />
```

---

### 2.6 Deployment: Vercel

| Tiêu chí | Chi tiết |
|----------|---------|
| Plan | Hobby (free) |
| Domain | qlk-support.vercel.app |
| Region | Southeast Asia (sin1) nếu có, hoặc auto |
| Cron | Vercel Cron Jobs (free tier: 1/day) |

**Free tier limits:**
| Resource | Limit |
|----------|-------|
| Deployments | 100/day |
| Serverless execution | 100GB-hours/month |
| Bandwidth | 100GB/month |
| Cron jobs | 1 per day (đủ cho archive/delete) |
| Build time | 6000 min/month |

---

## 3. Project Dependencies

### 3.1 Production Dependencies

```json
{
  "next": "^14.2",
  "react": "^18.3",
  "react-dom": "^18.3",
  "@supabase/supabase-js": "^2.x",
  "jsonwebtoken": "^9.x",
  "bcryptjs": "^2.x",
  "@vercel/og": "^0.6",
  "recharts": "^2.x",
  "lucide-react": "^0.x",
  "tailwind-merge": "^2.x",
  "clsx": "^2.x",
  "class-variance-authority": "^0.x",
  "date-fns": "^3.x",
  "zod": "^3.x"
}
```

### 3.2 Dev Dependencies

```json
{
  "typescript": "^5.x",
  "@types/react": "^18.x",
  "@types/node": "^20.x",
  "@types/jsonwebtoken": "^9.x",
  "@types/bcryptjs": "^2.x",
  "tailwindcss": "^3.4",
  "postcss": "^8.x",
  "autoprefixer": "^10.x",
  "eslint": "^8.x",
  "eslint-config-next": "^14.x"
}
```

### 3.3 Giải thích dependencies đáng chú ý

| Package | Mục đích |
|---------|---------|
| `zod` | Schema validation cho form data và API input |
| `date-fns` | Format/parse dates (nhẹ hơn moment.js) |
| `tailwind-merge` | Merge Tailwind classes thông minh (tránh conflict) |
| `clsx` | Conditional class names |
| `class-variance-authority` | Component variants (dùng với shadcn/ui) |

---

## 4. Project Structure

```
qlk-support/
├── app/
│   ├── layout.tsx              # Root layout (font, theme)
│   ├── page.tsx                # Landing page
│   ├── login/
│   │   └── page.tsx            # Login page
│   ├── new/
│   │   └── page.tsx            # Form tạo yêu cầu
│   ├── my-requests/
│   │   └── page.tsx            # Danh sách requests của user
│   ├── admin/
│   │   ├── layout.tsx          # Admin layout (sidebar)
│   │   ├── page.tsx            # Dashboard overview
│   │   ├── requests/
│   │   │   ├── page.tsx        # Request list + filters
│   │   │   └── [id]/
│   │   │       └── page.tsx    # Request detail
│   │   └── archive/
│   │       └── page.tsx        # Archive management
│   └── api/
│       ├── auth/
│       │   ├── discord/
│       │   │   └── route.ts    # Initiate Discord OAuth2
│       │   ├── callback/
│       │   │   └── discord/
│       │   │       └── route.ts # OAuth2 callback
│       │   ├── admin-login/
│       │   │   └── route.ts    # Admin username/password login
│       │   └── logout/
│       │       └── route.ts    # Logout
│       ├── requests/
│       │   ├── route.ts        # GET (list), POST (create)
│       │   └── [id]/
│       │       └── route.ts    # GET (detail), PATCH (update), DELETE
│       ├── upload/
│       │   └── route.ts        # Image upload
│       ├── stats/
│       │   └── route.ts        # Dashboard statistics
│       ├── og/
│       │   └── route.ts        # Dynamic OG image
│       └── cron/
│           └── cleanup/
│               └── route.ts    # Archive & delete old requests
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── layout/                 # Header, Sidebar, Footer
│   ├── request/                # Request-related components
│   └── admin/                  # Admin-specific components
├── lib/
│   ├── supabase.ts             # Supabase client
│   ├── auth.ts                 # JWT helpers, auth utils
│   ├── validations.ts          # Zod schemas
│   └── utils.ts                # General utilities
├── middleware.ts                # Auth middleware
├── public/
│   └── ...                     # Static assets
├── .env.local                  # Environment variables (không commit)
├── .env.example                # Template env file
├── tailwind.config.ts
├── tsconfig.json
├── next.config.js
└── package.json
```
