# QLK-Support Documentation

> Tài liệu gốc (Source of Truth) cho dự án QLK-Support.
> Mọi quyết định thiết kế, spec, và implementation plan đều được ghi nhận tại đây.

## Cấu trúc tài liệu

```
docs/
├── README.md                    # File này - Mục lục tài liệu
├── VISION.md                    # Tầm nhìn, bối cảnh, mục tiêu dự án
├── REQUIREMENTS.md              # Yêu cầu chức năng & phi chức năng
├── specs/
│   ├── user-flow.md             # Luồng người dùng chi tiết
│   ├── form-spec.md             # Spec form tạo yêu cầu
│   ├── admin-dashboard.md       # Spec admin dashboard
│   └── auth-spec.md             # Spec xác thực & phân quyền
├── architecture/
│   ├── tech-stack.md            # Tech stack & lý do lựa chọn
│   ├── database-schema.md       # Database schema chi tiết
│   ├── api-design.md            # API endpoints design
│   └── deployment.md            # Chiến lược deploy & infrastructure
└── guides/
    ├── implementation-plan.md   # Kế hoạch triển khai theo phases
    └── setup-guide.md           # Hướng dẫn setup môi trường dev
```

## Quy ước

- Ngôn ngữ tài liệu: **Tiếng Việt** (technical terms giữ nguyên tiếng Anh)
- Mọi thay đổi spec cần cập nhật tại đây trước khi code
- Prefix `[DECIDED]` cho các quyết định đã confirm
- Prefix `[PENDING]` cho các mục chưa finalize
