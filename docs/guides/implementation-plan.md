# IMPLEMENTATION PLAN - Kế hoạch triển khai

## 1. Tổng quan

Dự án chia thành **4 phases**, mỗi phase có output rõ ràng và có thể deploy độc lập.

```
Phase 1: Foundation     → Project chạy được, auth hoạt động
Phase 2: User Flow      → User tạo và xem requests
Phase 3: Admin Dashboard → Admin quản lý requests
Phase 4: Polish & Ship  → Hoàn thiện, deploy production
```

---

## 2. Phase 1: Foundation

> **Mục tiêu**: Project skeleton, database, authentication hoạt động.

### Tasks

| # | Task | File(s) | Ưu tiên |
|---|------|---------|---------|
| 1.1 | Init Next.js project + Tailwind + TypeScript | `package.json`, `tailwind.config.ts`, `tsconfig.json` | P0 |
| 1.2 | Setup shadcn/ui (init + install base components) | `components/ui/*` | P0 |
| 1.3 | Tạo Supabase project + chạy SQL migrations | Supabase Dashboard | P0 |
| 1.4 | Tạo Supabase Storage bucket `request-images` | Supabase Dashboard | P0 |
| 1.5 | Tạo Discord Application + lấy credentials | Discord Developer Portal | P0 |
| 1.6 | Setup environment variables (`.env.local`, `.env.example`) | `.env.local`, `.env.example` | P0 |
| 1.7 | Tạo Supabase client library | `lib/supabase.ts` | P0 |
| 1.8 | Implement JWT helpers (sign, verify, cookie) | `lib/auth.ts` | P0 |
| 1.9 | Discord OAuth2: initiate flow | `app/api/auth/discord/route.ts` | P0 |
| 1.10 | Discord OAuth2: callback + upsert user + set JWT | `app/api/auth/callback/discord/route.ts` | P0 |
| 1.11 | Admin login (username/password) | `app/api/auth/admin-login/route.ts` | P0 |
| 1.12 | Logout endpoint | `app/api/auth/logout/route.ts` | P0 |
| 1.13 | Auth me endpoint | `app/api/auth/me/route.ts` | P0 |
| 1.14 | Auth middleware (protect routes) | `middleware.ts` | P0 |
| 1.15 | Root layout (font, theme, toast provider) | `app/layout.tsx` | P0 |
| 1.16 | Login page UI (Discord button + Admin form) | `app/login/page.tsx` | P0 |
| 1.17 | Seed admin account trong Supabase | Supabase SQL Editor | P0 |

### Deliverable
- Truy cập localhost:3000 → thấy trang
- Login Discord → redirect về home với session
- Login admin username/password → redirect về /admin
- Middleware chặn đúng routes

### Verification Checklist
- [ ] Discord OAuth2 login thành công
- [ ] User info hiển thị đúng (username, avatar)
- [ ] Admin login username/password thành công
- [ ] Logout xóa session
- [ ] Truy cập /admin khi không phải admin → redirect
- [ ] Truy cập /new khi chưa login → redirect /login

---

## 3. Phase 2: User Flow

> **Mục tiêu**: User tạo request, upload ảnh, xem danh sách requests.

### Tasks

| # | Task | File(s) | Ưu tiên |
|---|------|---------|---------|
| 2.1 | Zod validation schemas | `lib/validations.ts` | P0 |
| 2.2 | Landing page (OG image, CTA, giới thiệu) | `app/page.tsx` | P0 |
| 2.3 | Dynamic OG image generation | `app/api/og/route.ts` | P1 |
| 2.4 | Image upload API (validate + upload Supabase Storage) | `app/api/upload/route.ts` | P0 |
| 2.5 | Create request API | `app/api/requests/route.ts` (POST) | P0 |
| 2.6 | List requests API (user: own only) | `app/api/requests/route.ts` (GET) | P0 |
| 2.7 | Request detail API | `app/api/requests/[id]/route.ts` (GET) | P0 |
| 2.8 | Component: RequestTypeSelector (4 visual cards) | `components/request/type-selector.tsx` | P0 |
| 2.9 | Component: PrioritySelector (3 cards) | `components/request/priority-selector.tsx` | P0 |
| 2.10 | Component: ImageUploader (drag & drop) | `components/request/image-uploader.tsx` | P0 |
| 2.11 | Component: DescriptionField (guided prompts) | `components/request/description-field.tsx` | P0 |
| 2.12 | Form tạo yêu cầu page (compose all components) | `app/new/page.tsx` | P0 |
| 2.13 | Success page sau submit | `app/new/success/page.tsx` hoặc dialog | P1 |
| 2.14 | My requests list page | `app/my-requests/page.tsx` | P0 |
| 2.15 | Request detail page (user view) | `app/my-requests/[id]/page.tsx` | P1 |
| 2.16 | Header component (logo, nav, user info, logout) | `components/layout/header.tsx` | P0 |

### Deliverable
- Landing page hiển thị đẹp, OG image hoạt động khi share
- User tạo request đầy đủ: chọn loại, nhập tên, mô tả (guided), upload ảnh, chọn priority
- User xem danh sách và chi tiết requests của mình

### Verification Checklist
- [ ] Landing page load đẹp, responsive
- [ ] OG image hiển thị khi paste link trên Discord
- [ ] Form validation hoạt động (real-time + on submit)
- [ ] Guided prompt thay đổi theo loại yêu cầu
- [ ] Upload ảnh: drag & drop, preview, xóa, giới hạn 5 ảnh / 5MB
- [ ] Submit request thành công → thấy trong my-requests
- [ ] Request detail hiển thị đủ thông tin + ảnh
- [ ] User không thấy requests của người khác

---

## 4. Phase 3: Admin Dashboard

> **Mục tiêu**: Admin quản lý toàn bộ requests, thống kê, xử lý.

### Tasks

| # | Task | File(s) | Ưu tiên |
|---|------|---------|---------|
| 3.1 | Statistics API | `app/api/stats/route.ts` | P0 |
| 3.2 | Update request API (status, admin note) | `app/api/requests/[id]/route.ts` (PATCH) | P0 |
| 3.3 | Delete request API | `app/api/requests/[id]/route.ts` (DELETE) | P1 |
| 3.4 | Admin layout (sidebar navigation) | `app/admin/layout.tsx` | P0 |
| 3.5 | Dashboard overview: stats cards | `app/admin/page.tsx` | P0 |
| 3.6 | Dashboard overview: trend chart | `components/admin/trend-chart.tsx` | P0 |
| 3.7 | Dashboard overview: distribution charts | `components/admin/distribution-charts.tsx` | P1 |
| 3.8 | Dashboard overview: quick list (recent) | `components/admin/recent-requests.tsx` | P0 |
| 3.9 | Request list page + filters | `app/admin/requests/page.tsx` | P0 |
| 3.10 | Component: FilterBar | `components/admin/filter-bar.tsx` | P0 |
| 3.11 | Component: RequestTable | `components/admin/request-table.tsx` | P0 |
| 3.12 | Request detail page (admin view) | `app/admin/requests/[id]/page.tsx` | P0 |
| 3.13 | Component: StatusChanger | `components/admin/status-changer.tsx` | P0 |
| 3.14 | Component: AdminNoteEditor | `components/admin/admin-note.tsx` | P0 |
| 3.15 | Component: StatusTimeline | `components/admin/status-timeline.tsx` | P1 |
| 3.16 | Archive page | `app/admin/archive/page.tsx` | P1 |
| 3.17 | Pagination component | `components/ui/pagination.tsx` | P0 |

### Deliverable
- Admin dashboard với stats, charts, quick list
- Request management: list, filter, search, sort, pagination
- Request detail: xem info, đổi status, ghi admin note, xem timeline
- Archive management

### Verification Checklist
- [ ] Stats cards hiển thị đúng số liệu
- [ ] Charts render đúng data
- [ ] Filter hoạt động: loại, mức độ, trạng thái, thời gian, user
- [ ] Search tìm đúng theo tên/mô tả
- [ ] Sort hoạt động
- [ ] Pagination hoạt động
- [ ] Đổi status: chỉ cho transition hợp lệ
- [ ] Từ chối: bắt buộc ghi lý do
- [ ] Admin note lưu và hiển thị đúng
- [ ] Status timeline ghi log đúng
- [ ] Archive page hiển thị requests cũ
- [ ] Restore từ archive hoạt động

---

## 5. Phase 4: Polish & Ship

> **Mục tiêu**: Hoàn thiện UX, bảo mật, deploy production.

### Tasks

| # | Task | File(s) | Ưu tiên |
|---|------|---------|---------|
| 4.1 | Cron job: auto-archive + hard delete | `app/api/cron/cleanup/route.ts` | P0 |
| 4.2 | `vercel.json` (cron config, security headers) | `vercel.json` | P0 |
| 4.3 | Rate limiting middleware | `lib/rate-limit.ts` | P1 |
| 4.4 | Loading states (skeleton) cho tất cả pages | `app/**/loading.tsx` | P1 |
| 4.5 | Error pages (404, 500, error boundaries) | `app/not-found.tsx`, `app/error.tsx` | P1 |
| 4.6 | Responsive testing & fix | Tất cả pages | P0 |
| 4.7 | Meta tags, favicon, manifest | `app/layout.tsx`, `public/` | P1 |
| 4.8 | Empty states cho các trang | Components | P1 |
| 4.9 | Toast notifications consistency | Toàn app | P1 |
| 4.10 | Deploy lên Vercel (production) | Vercel Dashboard | P0 |
| 4.11 | Setup Discord redirect URI production | Discord Developer Portal | P0 |
| 4.12 | End-to-end testing manual | Tất cả flows | P0 |
| 4.13 | Viết README.md | `README.md` | P1 |

### Deliverable
- Hệ thống hoàn chỉnh chạy trên qlk-support.vercel.app
- Responsive trên mobile + desktop
- Auto-cleanup hoạt động
- Bảo mật đầy đủ

### Verification Checklist
- [ ] Cron chạy thành công (test manual bằng curl)
- [ ] Rate limiting hoạt động
- [ ] Loading states hiển thị đúng
- [ ] 404 page hiển thị đúng
- [ ] Responsive: mobile, tablet, desktop
- [ ] OG image hiển thị khi share trên Discord
- [ ] Full flow: user tạo request → admin xem → đổi status → user thấy status mới
- [ ] Archive tự động sau 3 tháng
- [ ] Performance: tất cả pages load < 3s

---

## 6. Task Dependencies

```
Phase 1 (Foundation)
  1.1 Init project
   ├→ 1.2 shadcn/ui
   ├→ 1.6 Env vars ─→ 1.7 Supabase client
   │                       └→ 1.8 JWT helpers
   │                            ├→ 1.9 Discord OAuth init
   │                            │   └→ 1.10 Discord callback
   │                            ├→ 1.11 Admin login
   │                            ├→ 1.12 Logout
   │                            └→ 1.13 Auth me
   ├→ 1.14 Middleware (after 1.8)
   ├→ 1.15 Root layout (after 1.2)
   │   └→ 1.16 Login page
   │
   1.3 Supabase DB (parallel với 1.1)
   1.4 Supabase Storage (parallel)
   1.5 Discord App (parallel)

Phase 2 (User Flow) - depends on Phase 1 complete
  2.1 Validations (independent)
  2.2 Landing page (after 1.15)
   └→ 2.3 OG image
  2.4 Upload API (after 1.7)
  2.5 Create request API (after 1.7, 2.1)
  2.6 List requests API (after 1.7)
  2.7 Detail API (after 1.7)
  2.8-2.11 Components (after 1.2)
  2.12 Form page (after 2.4, 2.5, 2.8-2.11)
  2.14 My requests page (after 2.6)
  2.15 Detail page (after 2.7)
  2.16 Header (after 1.2, 1.13)

Phase 3 (Admin Dashboard) - depends on Phase 2 APIs
  3.1 Stats API (after 1.7)
  3.2 Update API (after 1.7)
  3.3 Delete API (after 1.7)
  3.4 Admin layout (after 1.2)
   └→ 3.5-3.8 Dashboard (after 3.1, 3.4)
   └→ 3.9-3.11 Request list (after 3.2, 3.4)
   └→ 3.12-3.15 Request detail (after 3.2)
   └→ 3.16 Archive (after 3.3)

Phase 4 (Polish) - depends on Phase 3 complete
  4.1-4.2 Cron (independent)
  4.3 Rate limiting (independent)
  4.4-4.9 UI polish (after all UI)
  4.10-4.12 Deploy + test (last)
```

---

## 7. Parallel Work Opportunities

Các tasks có thể chạy song song:

**Trong Phase 1:**
- 1.3 + 1.4 + 1.5 (external services) chạy song song với 1.1 + 1.2 (project init)

**Trong Phase 2:**
- 2.2 Landing page + 2.4 Upload API + 2.5-2.7 Request APIs (backend)
- 2.8-2.11 UI Components (song song với nhau)

**Trong Phase 3:**
- 3.1 Stats API + 3.2 Update API + 3.3 Delete API (song song)
- 3.5-3.8 Dashboard + 3.9-3.11 List (sau khi có layout)

**Cross-phase:**
- Phase 4 tasks 4.1-4.3 (cron, rate limit) có thể bắt đầu sớm khi Phase 3 đang làm

---

## 8. Risk & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Supabase free tier hết storage | Upload ảnh fail | Compress ảnh trước upload, limit size |
| Discord OAuth2 downtime | User không login được | Admin login backup |
| Vercel cold start chậm | API response chậm lần đầu | Edge runtime cho middleware, ISR cho static pages |
| User submit spam requests | Database bị flood | Rate limiting + validation |
| JWT secret bị leak | Auth compromise | Rotate secret, set short expiry |
