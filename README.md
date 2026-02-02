# Symphony - Hệ thống Đăng nhập

## 🚀 Chạy ứng dụng

```bash
docker-compose up --build
```

## 🔑 Đăng nhập ngay

Sau khi khởi động, mở trình duyệt và truy cập:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000

**Thông tin đăng nhập mặc định:**
- Email: `admin@test.com`
- Password: `admin123`

Hệ thống tự động tạo user mặc định khi khởi động lần đầu.

## 📦 Cấu trúc

- **Backend**: NestJS + PostgreSQL + TypeORM
- **Frontend**: React + Vite
- **Database**: PostgreSQL
- **Cache**: Redis

## 🛠️ API Endpoints

- `POST /auth/login` - Đăng nhập
  ```json
  {
    "email": "admin@test.com",
    "password": "admin123"
  }
  ```
