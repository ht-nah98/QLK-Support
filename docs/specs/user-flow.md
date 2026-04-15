# USER FLOW - Luồng người dùng chi tiết

## 1. Tổng quan luồng hệ thống

```
                    ┌─────────────────────────┐
                    │   User nhận link website  │
                    │   (từ Discord, chat, ...) │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │     Landing Page (/)      │
                    │  OG đẹp, giới thiệu hệ   │
                    │  thống, CTA "Tạo yêu cầu"│
                    └────────────┬────────────┘
                                 │
                          Click CTA
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │   Đã đăng nhập chưa?     │
                    └─────┬───────────┬───────┘
                    Chưa  │           │  Rồi
                          ▼           │
                    ┌──────────┐      │
                    │  /login   │      │
                    │ Discord   │      │
                    │ OAuth2    │      │
                    └─────┬────┘      │
                          │           │
                          ▼           ▼
                    ┌─────────────────────────┐
                    │   /new - Form tạo yêu cầu│
                    │   (Discord info auto-fill)│
                    └────────────┬────────────┘
                                 │
                            Submit form
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │  Thông báo thành công     │
                    │  + Link xem yêu cầu      │
                    └────────────┬────────────┘
                                 │
                                 ▼
                    ┌─────────────────────────┐
                    │  /my-requests             │
                    │  Theo dõi trạng thái      │
                    └──────────────────────────┘
```

---

## 2. Flow chi tiết: User tạo yêu cầu

### Bước 1: Truy cập Landing Page

- User nhận link `qlk-support.vercel.app` từ thông báo nội bộ hoặc được share
- Khi share trên Discord/social: hiển thị OG image với thông tin giới thiệu QLK-Support
- Landing page hiển thị:
  - Tiêu đề & mô tả ngắn gọn về hệ thống
  - Stats tổng quan (optional)
  - Button CTA nổi bật: **"Tạo yêu cầu"**
  - Link phụ: "Xem yêu cầu của tôi"

### Bước 2: Đăng nhập Discord

- Nếu chưa đăng nhập → redirect `/login`
- Click **"Đăng nhập bằng Discord"**
- Redirect sang Discord OAuth2 consent screen
- User authorize → callback về website
- Hệ thống tạo/cập nhật user record với Discord info
- Redirect về `/new` (hoặc trang trước đó)

### Bước 3: Điền form tạo yêu cầu

**3a. Chọn loại yêu cầu**
- 4 options hiển thị dạng card/radio visual
- Khi chọn loại → guided prompt trong mô tả thay đổi tương ứng

**3b. Nhập tên yêu cầu**
- Input text, max 100 ký tự
- Placeholder thay đổi theo loại:
  - Bug: "VD: Không xuất được báo cáo tháng 3"
  - Feature: "VD: Thêm tính năng xuất file PDF"
  - Update: "VD: Cập nhật giao diện trang Dashboard"
  - Improvement: "VD: Cải thiện tốc độ load trang báo cáo"

**3c. Mô tả chi tiết**
- Textarea với guided prompt thay đổi theo loại:
  - **Bug**: 
    ```
    1. Các bước thực hiện để gặp lỗi:
    2. Kết quả mong đợi:
    3. Kết quả thực tế:
    4. Tần suất xảy ra (luôn luôn / thỉnh thoảng / lần đầu):
    ```
  - **Feature**: 
    ```
    1. Mô tả tính năng mong muốn:
    2. Mục đích / lý do cần tính năng này:
    3. Ai sẽ sử dụng tính năng này:
    4. Kỳ vọng kết quả:
    ```
  - **Update**: 
    ```
    1. Tính năng hiện tại hoạt động như thế nào:
    2. Mong muốn thay đổi thành:
    3. Lý do cần thay đổi:
    ```
  - **Improvement**: 
    ```
    1. Phần nào cần cải thiện:
    2. Vấn đề hiện tại:
    3. Đề xuất cải thiện:
    ```

**3d. Upload hình ảnh**
- Khu vực drag & drop hoặc click để chọn file
- Hỗ trợ: PNG, JPG, WEBP
- Giới hạn: tối đa 5 ảnh, mỗi ảnh tối đa 5MB
- Preview thumbnail sau khi upload
- Có thể xóa ảnh đã upload

**3e. Chọn mức độ quan trọng**
- 3 cards visual với icon và mô tả rõ ràng:
  - **Nghiêm trọng** (đỏ): "Không có là hỏng luôn - Không thể làm việc"
  - **Yêu cầu cấp trên** (vàng): "Hệ thống vẫn hoạt động, cần update theo yêu cầu cấp trên"
  - **Cải thiện** (xanh): "Mong muốn nâng cao trải nghiệm sử dụng"

**3f. Thông tin tự động**
- Discord username + avatar (hiển thị ở header form)
- Discord user ID (ẩn, auto-fill)
- Thời gian tạo (auto khi submit)

### Bước 4: Submit & Xác nhận

- Click "Gửi yêu cầu"
- Validation check → hiển thị lỗi nếu thiếu field
- Nếu OK → gửi lên API → lưu database
- Hiển thị thông báo thành công:
  - "Yêu cầu của bạn đã được ghi nhận!"
  - Mã yêu cầu: #REQ-xxx
  - Button: "Xem yêu cầu" | "Tạo yêu cầu mới"

### Bước 5: Theo dõi yêu cầu

- Trang `/my-requests` hiển thị danh sách requests của user
- Mỗi request hiển thị: tên, loại, mức độ, trạng thái (badge màu), ngày tạo
- Click vào request → xem chi tiết:
  - Toàn bộ thông tin đã điền
  - Trạng thái hiện tại
  - Admin note (nếu admin đã ghi chú)
  - Timeline trạng thái (Mới → Đã tiếp nhận → ...)

---

## 3. Flow chi tiết: Admin quản lý

### Bước 1: Đăng nhập Admin

- Truy cập `/login`
- **Cách 1**: Đăng nhập Discord → hệ thống check Discord ID có trong whitelist admin → redirect `/admin`
- **Cách 2**: Click "Đăng nhập Admin" → nhập username/password → redirect `/admin`
- Nếu Discord ID không phải admin → vào trang user bình thường

### Bước 2: Admin Dashboard Overview

- Trang `/admin` hiển thị:
  - **Stats cards**: Tổng requests | Mới hôm nay | Đang xử lý | Hoàn thành
  - **Chart**: Trend requests theo tuần/tháng (bar hoặc line chart)
  - **Phân bố**: Pie chart theo loại yêu cầu, theo mức độ
  - **Quick list**: 5-10 requests mới nhất cần xử lý

### Bước 3: Quản lý Request List

- Trang `/admin/requests`
- **Filters** (sidebar hoặc top bar):
  - Loại yêu cầu: All / Bug / Feature / Update / Improvement
  - Mức độ: All / Nghiêm trọng / Cấp trên / Cải thiện
  - Trạng thái: All / Mới / Đã tiếp nhận / Đang xử lý / Hoàn thành / Từ chối
  - Khoảng thời gian: Today / This week / This month / Custom range
  - User: search theo Discord username
- **Search**: tìm theo tên hoặc mô tả request
- **Sort**: theo thời gian (mới nhất/cũ nhất), theo mức độ quan trọng
- **Table/List view**: hiển thị tóm tắt mỗi request

### Bước 4: Xử lý từng Request

- Click vào request → trang chi tiết `/admin/requests/[id]`
- Hiển thị toàn bộ thông tin:
  - Thông tin user (avatar, username, ID)
  - Loại + mức độ + trạng thái hiện tại
  - Tên + mô tả chi tiết
  - Hình ảnh (click để xem full size)
  - Thời gian tạo
- **Actions**:
  - Dropdown đổi trạng thái (với confirm)
  - Textarea ghi admin note
  - Button lưu thay đổi

### Bước 5: Quản lý Archive

- Tab "Archived" trong request list
- Hiển thị requests đã archive (> 3 tháng)
- Có thể restore request (đưa về trạng thái cũ)
- Requests > 6 tháng tự động bị xóa

---

## 4. Flow xử lý lỗi

| Tình huống | Xử lý |
|-----------|-------|
| Discord OAuth2 fail | Hiển thị lỗi + button retry |
| Upload ảnh quá lớn | Hiển thị warning ngay khi chọn file |
| Upload ảnh sai format | Hiển thị warning ngay khi chọn file |
| Form submit fail (network) | Hiển thị toast lỗi + giữ nguyên data form |
| Truy cập /admin không có quyền | Redirect về trang user |
| Truy cập /new chưa login | Redirect về /login, sau login quay lại /new |
| Session expired | Redirect về /login với thông báo |
