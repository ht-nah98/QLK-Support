# REQUIREMENTS - Yêu cầu chức năng & phi chức năng

## 1. Yêu cầu chức năng (Functional Requirements)

### FR-01: Landing Page

| ID | Mô tả | Mức độ |
|----|-------|--------|
| FR-01.1 | Hiển thị trang giới thiệu QLK-Support với thiết kế cuốn hút | Bắt buộc |
| FR-01.2 | Dynamic OG image hiển thị khi share link (Discord, Facebook, Zalo...) | Bắt buộc |
| FR-01.3 | CTA button "Tạo yêu cầu" dẫn đến login (nếu chưa auth) hoặc form | Bắt buộc |
| FR-01.4 | Hiển thị stats tổng quan (số request đã xử lý) | Nên có |

### FR-02: Xác thực (Authentication)

| ID | Mô tả | Mức độ |
|----|-------|--------|
| FR-02.1 | User đăng nhập bằng Discord OAuth2 | Bắt buộc |
| FR-02.2 | Tự động lấy Discord username, avatar, user ID sau khi login | Bắt buộc |
| FR-02.3 | Admin đăng nhập bằng Discord OAuth2 (check Discord ID) | Bắt buộc |
| FR-02.4 | Admin đăng nhập bằng username/password (backup) | Bắt buộc |
| FR-02.5 | Session management với JWT | Bắt buộc |
| FR-02.6 | Logout | Bắt buộc |

### FR-03: Form tạo yêu cầu

| ID | Mô tả | Mức độ |
|----|-------|--------|
| FR-03.1 | Chọn loại yêu cầu: Bug / Tính năng mới / Cập nhật / Cải thiện | Bắt buộc |
| FR-03.2 | Nhập tên yêu cầu (tối đa 100 ký tự, có placeholder gợi ý) | Bắt buộc |
| FR-03.3 | Nhập mô tả chi tiết (textarea, guided prompts thay đổi theo loại yêu cầu) | Bắt buộc |
| FR-03.4 | Upload hình ảnh/screenshot (drag & drop, tối đa 5 ảnh, 5MB/ảnh) | Bắt buộc |
| FR-03.5 | Chọn mức độ quan trọng: Nghiêm trọng / Yêu cầu cấp trên / Cải thiện | Bắt buộc |
| FR-03.6 | Auto-fill thông tin: Discord username, avatar, user ID, thời gian tạo | Bắt buộc |
| FR-03.7 | Validation: không cho submit khi thiếu field bắt buộc | Bắt buộc |
| FR-03.8 | Hiển thị preview trước khi submit | Nên có |

### FR-04: Danh sách yêu cầu của User

| ID | Mô tả | Mức độ |
|----|-------|--------|
| FR-04.1 | User xem danh sách requests đã tạo | Bắt buộc |
| FR-04.2 | Hiển thị trạng thái mỗi request (badge màu) | Bắt buộc |
| FR-04.3 | Xem chi tiết request (bao gồm admin note nếu có) | Bắt buộc |
| FR-04.4 | Filter/sort danh sách theo trạng thái, thời gian | Nên có |

### FR-05: Admin Dashboard

| ID | Mô tả | Mức độ |
|----|-------|--------|
| FR-05.1 | Tổng quan thống kê: tổng requests, theo loại, theo mức độ, theo trạng thái | Bắt buộc |
| FR-05.2 | Chart trend theo tuần/tháng | Bắt buộc |
| FR-05.3 | Số requests mới trong ngày | Bắt buộc |
| FR-05.4 | Danh sách tất cả requests | Bắt buộc |
| FR-05.5 | Filter: loại, mức độ, trạng thái, khoảng thời gian, user | Bắt buộc |
| FR-05.6 | Search theo tên/mô tả request | Bắt buộc |
| FR-05.7 | Sort theo thời gian, priority | Bắt buộc |
| FR-05.8 | Xem chi tiết request + hình ảnh | Bắt buộc |
| FR-05.9 | Update trạng thái request: Mới → Đã tiếp nhận → Đang xử lý → Hoàn thành → Từ chối | Bắt buộc |
| FR-05.10 | Ghi chú nội bộ (admin note) trên mỗi request | Bắt buộc |
| FR-05.11 | Quản lý requests đã archive | Nên có |

### FR-06: Data Lifecycle

| ID | Mô tả | Mức độ |
|----|-------|--------|
| FR-06.1 | Tự động archive requests sau 3 tháng | Bắt buộc |
| FR-06.2 | Tự động hard delete requests sau 6 tháng | Bắt buộc |
| FR-06.3 | Admin có thể xem requests đã archive | Nên có |
| FR-06.4 | Admin có thể restore request từ archive | Nên có |

---

## 2. Yêu cầu phi chức năng (Non-Functional Requirements)

### NFR-01: Hiệu năng

| ID | Mô tả | Target |
|----|-------|--------|
| NFR-01.1 | Landing page load time | < 2 giây |
| NFR-01.2 | Form submission response | < 3 giây |
| NFR-01.3 | Dashboard load time | < 3 giây |
| NFR-01.4 | Image upload (per file) | < 5 giây |

### NFR-02: Bảo mật

| ID | Mô tả |
|----|-------|
| NFR-02.1 | Discord OAuth2 với PKCE flow |
| NFR-02.2 | Admin password được hash bằng bcrypt |
| NFR-02.3 | JWT session với expiry hợp lý |
| NFR-02.4 | Row Level Security (RLS) trên Supabase |
| NFR-02.5 | Rate limiting trên API endpoints |
| NFR-02.6 | Image upload validation: chỉ cho phép PNG, JPG, WEBP |
| NFR-02.7 | File size validation server-side |
| NFR-02.8 | CSRF protection |
| NFR-02.9 | Input sanitization chống XSS |

### NFR-03: Khả năng sử dụng (Usability)

| ID | Mô tả |
|----|-------|
| NFR-03.1 | Responsive design: hoạt động tốt trên mobile và desktop |
| NFR-03.2 | Giao diện tiếng Việt |
| NFR-03.3 | Form có hướng dẫn rõ ràng, placeholder gợi ý |
| NFR-03.4 | Loading states và error messages rõ ràng |
| NFR-03.5 | Accessible (WCAG 2.1 AA cơ bản) |

### NFR-04: Vận hành

| ID | Mô tả |
|----|-------|
| NFR-04.1 | Deploy trên Vercel (zero-config) |
| NFR-04.2 | Database trên Supabase free tier |
| NFR-04.3 | Không phát sinh chi phí ở mức sử dụng nội bộ |
| NFR-04.4 | Cron job cho auto-archive/delete (Vercel Cron hoặc Supabase pg_cron) |

---

## 3. Định nghĩa trạng thái Request

```
[Mới] → [Đã tiếp nhận] → [Đang xử lý] → [Hoàn thành]
                                      └→ [Từ chối]

Sau 3 tháng: bất kỳ trạng thái nào → [Đã archive]
Sau 6 tháng: [Đã archive] → Xóa vĩnh viễn
```

| Trạng thái | Mã | Mô tả | Màu |
|------------|-----|-------|-----|
| Mới | `new` | Vừa được tạo, chưa xem | Xanh dương |
| Đã tiếp nhận | `received` | Admin đã xem và ghi nhận | Vàng |
| Đang xử lý | `in_progress` | Đang được thực hiện | Cam |
| Hoàn thành | `done` | Đã xử lý xong | Xanh lá |
| Từ chối | `rejected` | Không thực hiện (có ghi lý do) | Đỏ |
| Đã archive | `archived` | Tự động archive sau 3 tháng | Xám |

---

## 4. Định nghĩa mức độ quan trọng

| Mức độ | Mã | Mô tả | Icon | Màu |
|--------|-----|-------|------|-----|
| Nghiêm trọng | `critical` | Không có là hỏng luôn - Không làm được gì nữa | Đỏ | `#EF4444` |
| Yêu cầu cấp trên | `urgent` | Hệ thống vẫn hoạt động, nhưng cần update theo yêu cầu cấp trên | Vàng | `#F59E0B` |
| Cải thiện | `improvement` | Mong muốn update để nâng cao trải nghiệm | Xanh lá | `#10B981` |

---

## 5. Định nghĩa loại yêu cầu

| Loại | Mã | Mô tả | Icon |
|------|-----|-------|------|
| Báo lỗi | `bug` | Hệ thống bị lỗi, không hoạt động đúng | Bug icon |
| Tính năng mới | `feature` | Yêu cầu tính năng chưa có | Sparkle icon |
| Cập nhật | `update` | Thay đổi/cập nhật tính năng hiện có | Refresh icon |
| Cải thiện | `improvement` | Góp ý cải thiện trải nghiệm | Lightbulb icon |
