# Báo cáo bài tập: Xác thực và phân quyền nâng cao

Project `advanced-auth` sử dụng NestJS, JWT, Argon2, SQLite và CASL để thực hành sáu bài tập về xác thực và phân quyền.

## Cài đặt và chạy

Yêu cầu Node.js có hỗ trợ `node:sqlite` (Node.js 22.13 trở lên).

```bash
npm install
npm run start:dev
```

Mặc định API chạy tại `http://localhost:3000`. Database `auth.sqlite` được tạo khi ứng dụng khởi động; dữ liệu lương và blacklist được lưu tạm trong bộ nhớ.

## Bài 1: Tùy chỉnh JWT payload

Access token chứa `sub`, `role`, `departmentId` và `avatarUrl`, không chứa mật khẩu. Ảnh sau cho thấy payload được giải mã trên jwt.io.

![Payload JWT](img/Screenshot%202026-12-07%20%28bai-1%29.png)

## Bài 2: Băm mật khẩu bằng Argon2

Khi đăng ký, mật khẩu được băm bằng `argon2.hash()`. Khi đăng nhập, `argon2.verify()` kiểm tra mật khẩu với hash đã lưu. Terminal ghi nhận đăng nhập thành công.

![Đăng nhập thành công](img/Screenshot%202026-12-07%20%28bai-2%29.png)

## Bài 3: Refresh token rotation

Access token có thời hạn 15 phút. `POST /auth/refresh` kiểm tra refresh token, trả về cặp token mới và thay thế token cũ. Hash của refresh token được lưu trong SQLite.

![Refresh token thành công](img/Screenshot%202026-12-07%20%28bai-3%29.png)

## Bài 4: Loại password khỏi response

`ClassSerializerInterceptor` kết hợp `@Exclude()` trên trường `password_hash` của class `User`. Response đăng ký không hiển thị hash mật khẩu.

![Response đăng ký không có password hash](img/Screenshot%202026-12-07%20%28bai-4%29.png)

## Bài 5: Token blacklist

`POST /auth/logout` đưa access token vào blacklist. Khi token đã đăng xuất được dùng để gọi `GET /profile`, API trả về **401 Unauthorized**.

![Token đã đăng xuất bị từ chối](img/Screenshot%202026-12-07%20%28bai-5%29.png)

Blacklist hiện lưu trong bộ nhớ và mất khi server khởi động lại. Logout trong bài chỉ thu hồi access token hiện tại, chưa thu hồi refresh token.

## Bài 6: Phân quyền ABAC với CASL

`CaslAbilityFactory` quy định quyền đọc và cập nhật lương khi ID người dùng khớp `ownerId`. `SalaryGuard` kiểm tra quyền trên bản ghi do server cung cấp.

Đọc bản ghi lương 1 thành công:

![Đọc lương 1](img/Screenshot%202026-12-07%20%28bai-6%29%201.png)

Truy cập lương 2 bị từ chối với **403 Forbidden**:

![Truy cập bị từ chối](img/Screenshot%202026-12-07%20%28bai-6%29%202.png)

Đọc bản ghi lương 2 thành công với tài khoản phù hợp:

![Đọc lương 2](img/Screenshot%202026-12-07%20%28bai-6%29%203.png)

Cập nhật lương 1 thành công:

![Cập nhật lương](img/Screenshot%202026-12-07%20%28bai-6%29%204.png)

Dữ liệu lương là dữ liệu mẫu và được khởi tạo lại khi server chạy lại.

## Các API chính

- `POST /register`: đăng ký tài khoản.
- `POST /login`: đăng nhập, nhận access token và refresh token.
- `POST /auth/refresh`: đổi refresh token.
- `POST /auth/logout`: đưa access token hiện tại vào blacklist.
- `GET /profile`: xem payload của token hợp lệ.
- `GET /salaries/:id` và `PATCH /salaries/:id`: đọc và cập nhật lương theo quyền sở hữu.

Các API profile, logout và lương yêu cầu Bearer Token. Secret cố định trong project chỉ phục vụ thực hành.
