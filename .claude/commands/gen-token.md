---
name: gen-token
description: "Tạo JWT token cho một user ID và thêm vào test/automation/.env. Tự động lấy thông tin user qua HR Admin API."
argument-hint: "<userId> [role]"
---

# Gen Token

Tạo JWT token cho user `$ARGUMENTS` và thêm vào `test/automation/.env`.

**Nếu không có argument**, báo lỗi:

```text
Cú pháp: /gen-token <userId> [role]
Ví dụ:   /gen-token 177
Ví dụ:   /gen-token 33 pm
Role mặc định: employee
```

## Quy trình

### 1. Parse argument

- Extract `userId` (bắt buộc) và `role` (tùy chọn, default = `employee`) từ `$ARGUMENTS`
- Validate `userId` là số nguyên dương

### 2. Đọc JWT secret

Đọc `JWT_SECRET_KEY` từ `backend/.env`:

```bash
grep "JWT_SECRET_KEY" backend/.env
```

### 3. Generate JWT token

Dùng Python để tạo token — cùng format với các token hiện có trong `test/automation/.env`:

- `iat`: `1776228444` (fixed — nhất quán với các token khác)
- `exp`: `4070908800` (năm 2099 — token không hết hạn)
- `sub`: `"<userId>"` (string)
- `role`: giá trị từ argument hoặc `"employee"`

```python
import hmac, hashlib, base64, json

secret = '<JWT_SECRET_KEY>'

def b64url(s):
    if isinstance(s, str): s = s.encode()
    return base64.urlsafe_b64encode(s).rstrip(b'=').decode()

header  = b64url('{"alg":"HS256","typ":"JWT"}')
payload = b64url(f'{{"sub":"{userId}","role":"{role}","iat":1776228444,"exp":4070908800}}')
sig     = hmac.new(secret.encode(), f'{header}.{payload}'.encode(), hashlib.sha256).digest()
token   = f'{header}.{payload}.{b64url(sig)}'
```

### 4. Lookup thông tin user qua API

Dùng `TOKEN_HR_ADMIN` từ `test/automation/.env` để gọi:

```bash
GET /api/v1/employees/<userId>
```

Extract từ response: `fullName`, `email`, `employeeCode`, `role`, `avatarUrl`,
`team.id`, `team.name`

Nếu API trả lỗi (user không tồn tại) → báo lỗi, dừng:

```text
User id=<userId> không tồn tại trên dev environment.
```

### 5. Verify token hợp lệ

Gọi API với token vừa tạo để xác nhận token được server chấp nhận:

```bash
GET /api/v1/schedules/my   # hoặc endpoint phù hợp với role
```

Nếu nhận `401` → báo lỗi JWT secret không khớp, dừng.

### 6. Kiểm tra trùng

Đọc `test/automation/.env`, tìm key `TOKEN_<ROLE_UPPER>_<userId>`:

- Nếu đã tồn tại → hỏi xác nhận có muốn ghi đè không
- Nếu chưa có → tiếp tục

### 7. Thêm vào .env

Tạo entry theo format nhất quán với các token hiện có:

```text
TOKEN_<ROLE_UPPER>_<userId>={"state": {"accessToken": "<token>","user": {"id": <userId>,"email": "<email>","fullName": "<fullName>","accountName": "<fullName>","role": "<role>","avatarUrl": "<avatarUrl>","teamId": <teamId>,"teamName": "<teamName>"}},"version": 0}
```

Append vào cuối file `test/automation/.env` (trước dòng trống cuối cùng nếu có).

### 8. Thông báo kết quả

```text
✅ TOKEN_<ROLE_UPPER>_<userId> đã được thêm vào test/automation/.env

User: <fullName> (id=<userId>)
Role: <role>
Team: <teamName> (id=<teamId>)
Email: <email>
```
