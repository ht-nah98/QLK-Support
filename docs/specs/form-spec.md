# FORM SPEC - Đặc tả Form tạo yêu cầu

## 1. Tổng quan

Form tạo yêu cầu là thành phần cốt lõi của hệ thống. Mục tiêu:
- **Chuẩn hóa thông tin**: Buộc user cung cấp đúng và đủ
- **Hướng dẫn rõ ràng**: Guided prompts giúp user mô tả chính xác vấn đề
- **Trải nghiệm mượt mà**: Validation real-time, upload dễ dàng

---

## 2. Layout tổng thể

```
┌──────────────────────────────────────────────────┐
│  Header: Avatar + Discord Username               │
│  "Xin chào, @username! Hãy mô tả yêu cầu..."   │
├──────────────────────────────────────────────────┤
│                                                  │
│  ── BƯỚC 1: Loại yêu cầu ──                     │
│  [4 visual cards, chọn 1]                        │
│                                                  │
│  ── BƯỚC 2: Thông tin yêu cầu ──                │
│  Tên yêu cầu: [input]                           │
│  Mô tả chi tiết: [textarea với guided prompt]    │
│                                                  │
│  ── BƯỚC 3: Hình ảnh minh họa ──                │
│  [Drag & drop zone]                              │
│  [Thumbnails preview]                            │
│                                                  │
│  ── BƯỚC 4: Mức độ quan trọng ──                │
│  [3 selection cards]                             │
│                                                  │
│  ── Submit ──                                    │
│  [ Gửi yêu cầu ]                                │
│                                                  │
└──────────────────────────────────────────────────┘
```

---

## 3. Chi tiết từng field

### 3.1 Loại yêu cầu (`type`)

| Thuộc tính | Giá trị |
|-----------|---------|
| Field name | `type` |
| Kiểu | Radio cards (chọn 1) |
| Bắt buộc | Có |
| Default | Không chọn sẵn |

**Options:**

| Value | Label | Mô tả ngắn | Icon |
|-------|-------|-------------|------|
| `bug` | Báo lỗi | Hệ thống bị lỗi, không hoạt động đúng | Bug |
| `feature` | Tính năng mới | Yêu cầu tính năng chưa có trong hệ thống | Sparkles |
| `update` | Cập nhật | Thay đổi, cập nhật tính năng hiện có | RefreshCw |
| `improvement` | Cải thiện | Góp ý cải thiện trải nghiệm sử dụng | Lightbulb |

**Behavior**: Khi chọn loại → placeholder và guided prompt của mô tả chi tiết thay đổi tương ứng.

---

### 3.2 Tên yêu cầu (`title`)

| Thuộc tính | Giá trị |
|-----------|---------|
| Field name | `title` |
| Kiểu | Text input |
| Bắt buộc | Có |
| Max length | 100 ký tự |
| Character counter | Hiển thị `X/100` |

**Placeholder theo loại yêu cầu:**

| Loại | Placeholder |
|------|------------|
| Bug | "VD: Không xuất được báo cáo tháng 3" |
| Feature | "VD: Thêm tính năng xuất file PDF" |
| Update | "VD: Cập nhật giao diện trang Dashboard" |
| Improvement | "VD: Cải thiện tốc độ tải trang báo cáo" |

**Validation:**
- Không được để trống
- Tối thiểu 10 ký tự
- Tối đa 100 ký tự
- Trim whitespace đầu/cuối

---

### 3.3 Mô tả chi tiết (`description`)

| Thuộc tính | Giá trị |
|-----------|---------|
| Field name | `description` |
| Kiểu | Textarea |
| Bắt buộc | Có |
| Min length | 30 ký tự |
| Max length | 3000 ký tự |
| Rows | 8 (auto-expand) |

**Guided prompt (pre-filled template) theo loại:**

#### Bug:
```
**Các bước thực hiện để gặp lỗi:**
1. 
2. 
3. 

**Kết quả mong đợi:**


**Kết quả thực tế (lỗi gặp phải):**


**Tần suất xảy ra:** (luôn luôn / thỉnh thoảng / lần đầu gặp)

```

#### Feature (Tính năng mới):
```
**Mô tả tính năng mong muốn:**


**Mục đích / Lý do cần tính năng này:**


**Ai sẽ sử dụng tính năng này:**


**Kỳ vọng kết quả sau khi có tính năng:**

```

#### Update (Cập nhật):
```
**Tính năng hiện tại hoạt động như thế nào:**


**Mong muốn thay đổi thành:**


**Lý do cần thay đổi:**

```

#### Improvement (Cải thiện):
```
**Phần nào của hệ thống cần cải thiện:**


**Vấn đề / bất tiện hiện tại:**


**Đề xuất cải thiện:**

```

**Behavior:**
- Khi user chọn loại yêu cầu → template tự động fill vào textarea
- Nếu user đã gõ nội dung rồi đổi loại → hiển thị confirm dialog: "Đổi loại yêu cầu sẽ thay đổi mẫu mô tả. Nội dung hiện tại sẽ bị thay thế. Tiếp tục?"
- User có thể xóa template và gõ tự do

**Validation:**
- Không được để trống
- Tối thiểu 30 ký tự (sau khi bỏ template text)
- Tối đa 3000 ký tự

---

### 3.4 Hình ảnh / Screenshot (`images`)

| Thuộc tính | Giá trị |
|-----------|---------|
| Field name | `images` |
| Kiểu | File upload (drag & drop + click) |
| Bắt buộc | Không |
| Max files | 5 |
| Max size per file | 5MB |
| Accepted formats | PNG, JPG, JPEG, WEBP |

**UI Components:**
- Drop zone với icon upload + text "Kéo thả ảnh vào đây hoặc click để chọn file"
- Sau upload: hiển thị grid thumbnails
- Mỗi thumbnail có button X để xóa
- Counter: "X/5 ảnh"

**Validation (client-side real-time):**
- File type không hợp lệ → toast: "Chỉ chấp nhận file PNG, JPG, WEBP"
- File quá lớn → toast: "File [tên] vượt quá 5MB. Vui lòng chọn file nhỏ hơn"
- Đã đủ 5 ảnh → disable drop zone + toast: "Đã đạt giới hạn 5 ảnh"

**Validation (server-side):**
- Re-check file type bằng magic bytes (không tin file extension)
- Re-check file size
- Scan basic image validity

**Upload flow:**
1. User chọn/kéo thả file
2. Client validate → nếu OK → hiển thị thumbnail + progress bar
3. Upload lên Supabase Storage
4. Nhận URL → lưu vào form state
5. Khi submit form → gửi array URLs cùng request data

---

### 3.5 Mức độ quan trọng (`priority`)

| Thuộc tính | Giá trị |
|-----------|---------|
| Field name | `priority` |
| Kiểu | Selection cards (chọn 1) |
| Bắt buộc | Có |
| Default | Không chọn sẵn |

**Options (3 cards):**

#### Card 1 - Nghiêm trọng
```
Màu: Đỏ (#EF4444)
Value: critical
Title: Nghiêm trọng
Description: Không có là hỏng luôn — Không thể làm việc, 
             hệ thống không sử dụng được
```

#### Card 2 - Yêu cầu cấp trên
```
Màu: Vàng (#F59E0B)
Value: urgent
Title: Yêu cầu cấp trên
Description: Hệ thống vẫn đang hoạt động, nhưng cần update 
             theo yêu cầu từ cấp trên
```

#### Card 3 - Cải thiện
```
Màu: Xanh lá (#10B981)
Value: improvement
Title: Cải thiện
Description: Mong muốn update để nâng cao trải nghiệm 
             sử dụng hệ thống
```

**Behavior**: Card được chọn có border highlight + checkmark icon.

---

### 3.6 Thông tin tự động (Auto-filled)

Các field này user **không điền**, hệ thống tự động lấy:

| Field | Source | Hiển thị |
|-------|--------|----------|
| `discord_username` | Discord OAuth2 profile | Header form (avatar + tên) |
| `discord_id` | Discord OAuth2 profile | Ẩn |
| `discord_avatar` | Discord OAuth2 profile | Header form (avatar) |
| `created_at` | Server timestamp khi submit | Không hiển thị trên form |

---

## 4. Validation Summary

| Field | Rule | Error message |
|-------|------|---------------|
| type | Required | "Vui lòng chọn loại yêu cầu" |
| title | Required | "Vui lòng nhập tên yêu cầu" |
| title | Min 10 chars | "Tên yêu cầu cần ít nhất 10 ký tự" |
| title | Max 100 chars | "Tên yêu cầu không được vượt quá 100 ký tự" |
| description | Required | "Vui lòng nhập mô tả chi tiết" |
| description | Min 30 chars | "Mô tả cần ít nhất 30 ký tự để đảm bảo thông tin đầy đủ" |
| description | Max 3000 chars | "Mô tả không được vượt quá 3000 ký tự" |
| images | Max 5 files | "Tối đa 5 ảnh" |
| images | Max 5MB/file | "File [tên] vượt quá 5MB" |
| images | Format | "Chỉ chấp nhận file PNG, JPG, WEBP" |
| priority | Required | "Vui lòng chọn mức độ quan trọng" |

**Validation timing:**
- Real-time: character counter, file size/type
- On blur: required fields, min/max length
- On submit: toàn bộ fields

---

## 5. Submit Flow

```
User click "Gửi yêu cầu"
        │
        ▼
  Client-side validation
        │
   ┌────┴────┐
  Fail      Pass
   │         │
   ▼         ▼
 Scroll    Show loading
 to first  state on button
 error     │
           ▼
       POST /api/requests
           │
     ┌─────┴─────┐
   Error       Success
     │            │
     ▼            ▼
  Toast error   Success page
  "Đã xảy ra    "Yêu cầu #REQ-xxx
  lỗi, vui      đã được ghi nhận!"
  lòng thử       │
  lại"           ├─ [Xem yêu cầu]
                 └─ [Tạo yêu cầu mới]
```

---

## 6. Request Payload

```json
{
  "type": "bug",
  "title": "Không xuất được báo cáo tháng 3",
  "description": "**Các bước thực hiện:**\n1. Vào trang báo cáo\n2. Chọn tháng 3\n3. Click xuất...",
  "priority": "critical",
  "images": [
    "https://xxx.supabase.co/storage/v1/object/public/requests/img1.png",
    "https://xxx.supabase.co/storage/v1/object/public/requests/img2.png"
  ]
}
```

Server sẽ tự bổ sung: `user_id`, `status: "new"`, `created_at`.
