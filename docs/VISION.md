# VISION - Tầm nhìn & Bối cảnh dự án

## Bối cảnh

### Vấn đề hiện tại

Product Owner (PO) của tool QLK trong công ty đang gặp tình trạng **quá tải thông tin** qua Discord:

- Nhận quá nhiều DM yêu cầu: fix bug, update tính năng, tư vấn sử dụng, giải quyết vấn đề
- Không thể phân biệt tin nhắn thường và yêu cầu kỹ thuật về QLK
- Không kiểm soát được thứ tự ưu tiên và thời gian xử lý
- Ảnh hưởng đến công việc cốt lõi: lên kế hoạch, quản lý backlog, xây dựng giải pháp

### Đối tượng sử dụng

| Vai trò | Mô tả | Nền tảng |
|---------|--------|----------|
| **User** | Nhân viên công ty sử dụng tool QLK | Discord user |
| **Admin (PO)** | Người quản trị, tiếp nhận và xử lý yêu cầu | Discord user + Admin account |

> **Lưu ý**: Hiện tại chỉ phục vụ user nội bộ công ty (Discord user). Chưa cần handle user ngoài Discord vì tool QLK cần nhiều thời gian mới public ra bên ngoài.

---

## Giải pháp

Xây dựng **QLK-Support** - một website độc lập để tiếp nhận và quản lý yêu cầu liên quan đến tool QLK.

### Nguyên tắc cốt lõi

1. **Tách biệt kênh giao tiếp**: Discord dùng để chat thường. Mọi yêu cầu về QLK đều qua website.
2. **Chuẩn hóa thông tin**: Form có cấu trúc, buộc user cung cấp đủ thông tin cần thiết.
3. **Kiểm soát thời gian**: PO xem và xử lý request theo lịch trình của mình, không bị interrupt.
4. **Minh bạch trạng thái**: User theo dõi được trạng thái yêu cầu, không cần hỏi lại PO.

### Cách triển khai

- PO thông báo trên các kênh nội bộ công ty: "Từ nay mọi yêu cầu về QLK gửi qua website QLK-Support"
- User truy cập website, đăng nhập bằng Discord, tạo yêu cầu
- PO đăng nhập admin dashboard để theo dõi, xử lý, cập nhật trạng thái

---

## Mục tiêu dự án

### Mục tiêu chính

- [x] Giảm tải DM trực tiếp cho PO trên Discord
- [x] Chuẩn hóa quy trình tiếp nhận yêu cầu về QLK
- [x] Cung cấp dashboard để PO theo dõi và quản lý request hiệu quả

### Mục tiêu phụ

- [x] Landing page với OG image cuốn hút khi share link
- [x] User tự theo dõi được trạng thái yêu cầu của mình
- [x] Thống kê tổng hợp giúp PO nắm bắt xu hướng yêu cầu
- [x] Tự động dọn dẹp dữ liệu cũ (archive + delete)

---

## Phạm vi dự án (Scope)

### Trong scope (v1)

- Website public với landing page + OG
- Discord OAuth2 login cho user
- Admin login (Discord OAuth2 + username/password backup)
- Form tạo yêu cầu chuẩn hóa với upload ảnh
- User xem danh sách yêu cầu đã tạo
- Admin dashboard: list, filter, search, update status, admin note
- Thống kê cơ bản
- Auto-archive sau 3 tháng, hard delete sau 6 tháng
- Deploy trên Vercel (qlk-support.vercel.app)

### Ngoài scope (v1)

- Discord bot
- User ngoài Discord (không có Discord account)
- Email/push notification
- Multi-admin / phân quyền nâng cao
- API public cho bên thứ 3
- Mobile app

---

## Quyết định đã confirm

| # | Quyết định | Trạng thái |
|---|-----------|------------|
| 1 | Không làm Discord bot, chỉ làm website | [DECIDED] |
| 2 | User login bằng Discord OAuth2 | [DECIDED] |
| 3 | Admin có 2 cách login: Discord + username/password backup | [DECIDED] |
| 4 | Database dùng Supabase (free tier) | [DECIDED] |
| 5 | Deploy trên Vercel (qlk-support.vercel.app) | [DECIDED] |
| 6 | Archive sau 3 tháng, hard delete sau 6 tháng | [DECIDED] |
| 7 | Chỉ phục vụ Discord user nội bộ (v1) | [DECIDED] |
| 8 | Tên project: QLK-Support | [DECIDED] |
