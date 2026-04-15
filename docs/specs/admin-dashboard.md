# ADMIN DASHBOARD - Đặc tả Admin Dashboard

## 1. Tổng quan

Admin Dashboard là nơi PO quản lý toàn bộ requests. Gồm 3 phần chính:
- **Overview**: Thống kê tổng hợp, nắm bắt nhanh tình hình
- **Request Management**: Danh sách, filter, xử lý từng request
- **Archive**: Quản lý dữ liệu cũ

---

## 2. Layout tổng thể

```
┌──────────────────────────────────────────────────────────┐
│  Sidebar                 │  Main Content                 │
│  ┌────────────────────┐  │                               │
│  │ QLK-Support Admin  │  │  [Thay đổi theo route]        │
│  │                    │  │                               │
│  │ 📊 Tổng quan       │  │                               │
│  │ 📋 Yêu cầu        │  │                               │
│  │ 📦 Archive         │  │                               │
│  │                    │  │                               │
│  │ ─────────────────  │  │                               │
│  │ 👤 Admin Name      │  │                               │
│  │ 🚪 Đăng xuất      │  │                               │
│  └────────────────────┘  │                               │
└──────────────────────────────────────────────────────────┘
```

**Responsive**: Trên mobile, sidebar thu gọn thành hamburger menu.

---

## 3. Trang Tổng quan (`/admin`)

### 3.1 Stats Cards (row đầu tiên)

4 cards ngang hàng:

| Card | Giá trị | Icon | Màu |
|------|---------|------|-----|
| Tổng yêu cầu | Count tất cả requests (active) | FileText | Xanh dương |
| Mới hôm nay | Count requests tạo trong ngày | Plus | Xanh lá |
| Đang xử lý | Count requests status = `in_progress` | Loader | Cam |
| Chờ tiếp nhận | Count requests status = `new` | Clock | Đỏ |

Mỗi card hiển thị:
- Icon + Label
- Số lớn (giá trị chính)
- So sánh % với tuần trước (optional, phase sau)

### 3.2 Chart: Trend yêu cầu theo thời gian

```
┌────────────────────────────────────────┐
│  Yêu cầu theo thời gian               │
│  [Tuần ▼] [Tháng] [Quý]              │
│                                        │
│  ▓                                     │
│  ▓ ▓     ▓                             │
│  ▓ ▓   ▓ ▓                             │
│  ▓ ▓ ▓ ▓ ▓ ▓                           │
│  ─────────────                         │
│  T2 T3 T4 T5 T6 T7 CN                 │
└────────────────────────────────────────┘
```

- **Kiểu**: Bar chart (default) hoặc Line chart (toggle)
- **Timeframe**: Tuần / Tháng / Quý
- **Data**: Số requests tạo mới trong mỗi period
- **Library**: Recharts (nhẹ, tương thích React)

### 3.3 Charts phân bố (row thứ 3)

2 charts cạnh nhau:

**Chart trái: Phân bố theo loại yêu cầu**
```
┌──────────────────────┐
│  Theo loại           │
│                      │
│    Bug: 45%          │
│    Feature: 25%      │
│    Update: 20%       │
│    Improvement: 10%  │
│                      │
│  [Donut chart]       │
└──────────────────────┘
```

**Chart phải: Phân bố theo mức độ**
```
┌──────────────────────┐
│  Theo mức độ         │
│                      │
│  Nghiêm trọng: 30%  │
│  Cấp trên: 45%      │
│  Cải thiện: 25%      │
│                      │
│  [Donut chart]       │
└──────────────────────┘
```

### 3.4 Quick List: Yêu cầu mới nhất

```
┌──────────────────────────────────────────────────┐
│  Yêu cầu mới nhất                    [Xem tất cả →] │
├──────────────────────────────────────────────────┤
│  🔴 Không xuất được báo cáo    @user1   2 giờ trước  │
│  🟡 Update form nhập liệu      @user2   5 giờ trước  │
│  🟢 Cải thiện tốc độ search    @user3   1 ngày trước │
│  🔴 Lỗi đăng nhập hệ thống    @user4   1 ngày trước │
│  🟡 Thêm export CSV            @user5   2 ngày trước │
└──────────────────────────────────────────────────┘
```

- Hiển thị 5-10 requests mới nhất có status = `new`
- Mỗi dòng: priority color dot + title (truncate) + user + relative time
- Click vào → mở chi tiết request
- "Xem tất cả" → chuyển sang trang Request Management

---

## 4. Trang Quản lý Yêu cầu (`/admin/requests`)

### 4.1 Filter Bar

```
┌──────────────────────────────────────────────────────────┐
│  🔍 Tìm kiếm tên hoặc mô tả...                         │
├──────────────────────────────────────────────────────────┤
│  Loại: [All ▼]  Mức độ: [All ▼]  Trạng thái: [All ▼]  │
│  Thời gian: [All ▼]  User: [Tìm user... ]              │
│                                          [Xóa filter]   │
└──────────────────────────────────────────────────────────┘
```

**Chi tiết từng filter:**

| Filter | Kiểu | Options |
|--------|------|---------|
| Search | Text input (debounce 300ms) | Tìm trong title + description |
| Loại | Dropdown multi-select | All / Bug / Feature / Update / Improvement |
| Mức độ | Dropdown multi-select | All / Nghiêm trọng / Cấp trên / Cải thiện |
| Trạng thái | Dropdown multi-select | All / Mới / Đã tiếp nhận / Đang xử lý / Hoàn thành / Từ chối |
| Thời gian | Preset + custom | Hôm nay / Tuần này / Tháng này / Custom date range |
| User | Text input autocomplete | Search theo Discord username |

**Behavior:**
- Filters áp dụng real-time (không cần click "Apply")
- URL params sync: filter state lưu vào URL để share/bookmark được
- "Xóa filter" reset tất cả về default
- Hiển thị badge count trên mỗi filter đang active

### 4.2 Request Table

```
┌────┬────────────────────┬────────┬──────────┬───────────┬──────────┬─────────┐
│ #  │ Tên yêu cầu       │ Loại   │ Mức độ   │ Trạng thái│ Người gửi│ Ngày tạo│
├────┼────────────────────┼────────┼──────────┼───────────┼──────────┼─────────┤
│ 42 │ Không xuất được... │ 🐛 Bug │ 🔴 N.trọng│ 🔵 Mới   │ @user1   │ 2h ago  │
│ 41 │ Update form nhập...│ 🔄 Upd │ 🟡 Cấp trên│ 🟡 Tiếp nhận│ @user2│ 5h ago  │
│ 40 │ Thêm export CSV   │ ✨ Feat│ 🟢 C.thiện│ 🟠 Xử lý │ @user3   │ 1d ago  │
└────┴────────────────────┴────────┴──────────┴───────────┴──────────┴─────────┘

Sort: [Mới nhất ▼]                              Trang 1/5  [← Trước] [Sau →]
```

**Columns:**
| Column | Width | Sortable | Mô tả |
|--------|-------|----------|-------|
| # | 60px | Có | Request number (auto-increment) |
| Tên yêu cầu | Flex | Không | Truncate 50 chars, tooltip full title |
| Loại | 100px | Có | Icon + label ngắn |
| Mức độ | 120px | Có | Color dot + label |
| Trạng thái | 130px | Có | Badge màu |
| Người gửi | 120px | Có | Discord avatar nhỏ + username |
| Ngày tạo | 100px | Có (default) | Relative time, tooltip full datetime |

**Pagination:**
- 20 items per page (configurable: 10/20/50)
- Previous / Next buttons
- Page indicator

**Row click** → Navigate to request detail

### 4.3 Bulk Actions (optional, phase sau)

- Checkbox select multiple requests
- Bulk update status
- Bulk archive

---

## 5. Trang Chi tiết Request (`/admin/requests/[id]`)

### 5.1 Layout

```
┌──────────────────────────────────────────────────────────┐
│  [← Quay lại]                                            │
│                                                          │
│  ┌─────────────────────────────┬────────────────────────┐│
│  │  Thông tin yêu cầu (2/3)   │  Actions Panel (1/3)   ││
│  │                             │                        ││
│  │  #42 - Không xuất được      │  Trạng thái:           ││
│  │  báo cáo tháng 3            │  [Mới        ▼]       ││
│  │                             │                        ││
│  │  Loại: 🐛 Báo lỗi          │  [Lưu trạng thái]     ││
│  │  Mức độ: 🔴 Nghiêm trọng   │                        ││
│  │  Ngày tạo: 13/04/2026      │  ──────────────────    ││
│  │                             │                        ││
│  │  Người gửi:                 │  Ghi chú admin:       ││
│  │  [avatar] @username         │  [textarea           ] ││
│  │  ID: 123456789              │  [                   ] ││
│  │                             │  [                   ] ││
│  │  ── Mô tả chi tiết ──      │  [Lưu ghi chú]       ││
│  │  Các bước thực hiện:        │                        ││
│  │  1. Vào trang báo cáo      │                        ││
│  │  2. Chọn tháng 3           │                        ││
│  │  3. Click xuất báo cáo     │                        ││
│  │  ...                        │                        ││
│  │                             │                        ││
│  │  ── Hình ảnh ──             │                        ││
│  │  [img1] [img2] [img3]      │                        ││
│  │                             │                        ││
│  └─────────────────────────────┴────────────────────────┘│
│                                                          │
│  ── Timeline trạng thái ──                               │
│  🔵 Mới         13/04/2026 14:30                        │
│  🟡 Tiếp nhận   13/04/2026 16:00  (admin)               │
│  🟠 Đang xử lý  14/04/2026 09:00  (admin)               │
└──────────────────────────────────────────────────────────┘
```

### 5.2 Thông tin hiển thị

**Header:**
- Request number + title
- Badges: loại, mức độ, trạng thái hiện tại
- Ngày tạo (full datetime)

**Người gửi:**
- Discord avatar (40px)
- Discord username
- Discord user ID (copy-able)

**Mô tả:**
- Render markdown cơ bản (bold, list, newline)
- Full content, không truncate

**Hình ảnh:**
- Grid thumbnails (150x150)
- Click thumbnail → lightbox full size
- Có thể download từng ảnh

### 5.3 Actions Panel

**Đổi trạng thái:**
- Dropdown select trạng thái mới
- Chỉ cho phép transition hợp lệ:

```
Mới → Đã tiếp nhận, Từ chối
Đã tiếp nhận → Đang xử lý, Từ chối
Đang xử lý → Hoàn thành, Từ chối
Hoàn thành → (không đổi được)
Từ chối → Đã tiếp nhận (reopen)
```

- Button "Lưu trạng thái" → confirm dialog → save
- Khi từ chối: bắt buộc nhập lý do vào admin note

**Ghi chú admin:**
- Textarea, không giới hạn length
- Nội dung này user có thể xem được
- Button "Lưu ghi chú"
- Auto-save draft (localStorage)

### 5.4 Timeline trạng thái

- Vertical timeline hiển thị lịch sử thay đổi trạng thái
- Mỗi entry: icon trạng thái + label + datetime + ai thay đổi
- Tự động ghi log khi status change

---

## 6. Trang Archive (`/admin/archive`)

### 6.1 Tương tự trang Request Management nhưng:

- Chỉ hiển thị requests có status = `archived`
- Filter giới hạn: thời gian archive, user, loại, mức độ
- Không có filter trạng thái (tất cả đều archived)

### 6.2 Actions trên archived request:

| Action | Mô tả |
|--------|-------|
| Xem chi tiết | Mở read-only detail view |
| Restore | Đưa request về trạng thái trước khi archive |
| Xóa ngay | Hard delete (confirm dialog cảnh báo) |

### 6.3 Thông tin thêm:

- Hiển thị badge: "Tự động xóa sau: XX ngày"
- Counter: "X requests sẽ bị xóa trong 30 ngày tới"

---

## 7. Navigation & UX

### Keyboard shortcuts (nice-to-have):

| Shortcut | Action |
|----------|--------|
| `j/k` | Di chuyển lên/xuống trong list |
| `Enter` | Mở request detail |
| `Esc` | Quay lại list |
| `/` | Focus search |

### Loading states:

- Skeleton loading cho stats cards
- Skeleton rows cho table
- Spinner cho chart
- Toast notifications cho save actions

### Empty states:

| Tình huống | Message |
|-----------|---------|
| Chưa có request nào | "Chưa có yêu cầu nào. Hệ thống đang hoạt động tốt!" |
| Filter không có kết quả | "Không tìm thấy yêu cầu nào phù hợp. Thử thay đổi bộ lọc." |
| Archive trống | "Không có yêu cầu nào trong archive." |
