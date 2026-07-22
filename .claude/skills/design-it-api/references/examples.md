# IT-API Test Case Examples

Tài liệu này chứa các ví dụ chi tiết về cách viết Integration Test cho API layer.

> **QUAN TRỌNG**: Test Steps chỉ chứa hành động (setup data, send request). Tất cả verification/kiểm tra phải nằm trong Expected Results.

## Table of Contents

1. [Ví dụ 1: Happy Path với Spec](#ví-dụ-1-happy-path-với-spec)
2. [Ví dụ 2: Schema Validation không có Spec](#ví-dụ-2-schema-validation-không-có-spec)
3. [Ví dụ 3: Authentication & Authorization](#ví-dụ-3-authentication--authorization)
4. [Ví dụ 4: Validation & Error Messages](#ví-dụ-4-validation--error-messages)
5. [Ví dụ 5: Pagination & Filter](#ví-dụ-5-pagination--filter)
6. [Ví dụ 6: Transaction Boundary & Rollback](#ví-dụ-6-transaction-boundary--rollback)

---

## Ví dụ 1: Happy Path với Spec

Test Case IT API với Spec có sẵn - Happy Path

````markdown
**Test Case ID**: IT-API-001

**Story ID**: EPIC1-1.1

**Title**: Tạo user mới thành công — verify response 201 và database record

### API Configuration

- Source: {project-root}/docs/api/api-users-create.md
- Endpoint: POST /api/users
- Authentication: Bearer token (admin role)
- Request Headers:
  ```json
  {
    "Authorization": "Bearer {valid_admin_token}",
    "Content-Type": "application/json"
  }
  ```
````

- Request Body Schema:

  ```json
  {
    "username": string (required, min 3 chars),
    "email": string (required, email format),
    "password": string (required, min 8 chars),
    "role": string (optional, enum: [user, admin])
  }
  ```

- Response Schema (Success - 201):

  ```json
  {
    "id": number,
    "username": string,
    "email": string,
    "role": string,
    "created_at": datetime
  }
  ```

### Preconditions

- Database table "users" đã tồn tại và trống
- API server đang chạy
- Valid admin authentication token sẵn sàng

#### Steps

1. Send POST /api/users với headers: {"Authorization": "Bearer {valid_admin_token}"}
2. Request body: {"username": "john_doe", "email": "<john@example.com>", "password": "password123", "role": "user"}

##### Expected Results

- Service UserService.createUser() được gọi
- Service validate input (username unique, email format hợp lệ, password length ≥8)
- Service thực hiện INSERT vào database table "users"
- Database table "users" có record mới với:
  - username = "john_doe"
  - email = "<john@example.com>"
  - role = "user"
  - created_at = current timestamp
  - id được auto-generate
- API response status code 201
- API response body schema match với spec:

  ```json
  {
    "id": number,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "created_at": "2024-01-15T10:30:00Z"
  }
  ```

- Data Consistency: Response data match với database record (id, username, email, role, created_at)

---

## Ví dụ 2: Schema Validation không có Spec

Test Case IT API KHÔNG có Spec - Schema Validation

````markdown
**Test Case ID**: IT-API-002

**Story ID**: EPIC2-2.1

**Title**: GET danh sách products — verify response schema match thiết kế

### API Configuration

- Source: Thiết kế API contract dựa trên User Story EPIC2-2.1
- Endpoint: GET /api/products (thiết kế)
- Authentication: Bearer token
- Request Query Params: { page: number, pageSize: number, category: string (optional) }
- Response (Success - 200):
  ```json
  {
    "data": [
      {
        "id": number (required),
        "name": string (required),
        "price": number (required),
        "category": string (required),
        "stock": number (required),
        "imageUrl": string (optional),
        "created_at": datetime (required)
      }
    ],
    "total": number (required),
    "page": number (required),
    "pageSize": number (required),
    "totalPages": number (required)
  }
  ```
````

- Rationale: Thiết kế dựa trên AC "Hiển thị product list với pagination và filter by category"

### Preconditions

- Database có 10 products trong table "products"
- API server đang chạy
- Valid authentication token sẵn sàng

#### Steps

1. Send GET /api/products với headers: {"Authorization": "Bearer {valid_token}"}

##### Expected Results

- Service ProductService.getAllProducts() được gọi
- Service query database table "products"
- API response status code 200
- Response body structure match thiết kế:
  - Root object có fields: data (array), total, page, pageSize, totalPages
  - data array chứa 10 items
  - Mỗi item có fields: id (number), name (string), price (number), category (string), stock (number), imageUrl (string/null), created_at (datetime)
- Required fields không null/undefined
- Data types đúng cho từng field
- Pagination metadata: total=10, page=1, pageSize=10, totalPages=1
- Data trong response match với database records

---

## Ví dụ 3: Authentication & Authorization

Test Case IT API với Spec - Authentication & Authorization

````markdown
**Test Case ID**: IT-API-003

**Story ID**: EPIC1-1.2

**Title**: Từ chối DELETE user khi role không đủ quyền — verify 403 và database không thay đổi

### API Configuration

- Source: {project-root}/docs/api/api-users-delete.md
- Endpoint: DELETE /api/users/{id}
- Authentication: Bearer token (admin role required)
- Response (Error - 403):
  ```json
  {
    "error": "Forbidden",
    "message": "You do not have permission to delete users",
    "code": "INSUFFICIENT_PERMISSIONS"
  }
  ```
````

### Preconditions

- Database có user id=123 trong table "users"
- Database có user với role = "user" (không phải admin)
- API server đang chạy
- Valid token cho user role (không phải admin) sẵn sàng

#### Steps

1. Send DELETE /api/users/123 với headers: {"Authorization": "Bearer {user_token}"}

##### Expected Results

- Service AuthService.validateToken() được gọi
- Service decode token và extract user role = "user"
- Service check permissions: DELETE users requires role = "admin"
- Service reject request do insufficient permissions (user role ≠ admin role)
- Service KHÔNG gọi database DELETE operation
- Database table "users" KHÔNG bị thay đổi (user id=123 vẫn tồn tại)
- API response status code 403
- Response body match spec:

  ```json
  {
    "error": "Forbidden",
    "message": "You do not have permission to delete users",
    "code": "INSUFFICIENT_PERMISSIONS"
  }
  ```

---

## Ví dụ 4: Validation & Error Messages

Test Case IT API với Spec - Validation & Error Messages

````markdown
**Test Case ID**: IT-API-004

**Story ID**: EPIC1-1.3

**Title**: Trả về validation errors khi tạo user với dữ liệu không hợp lệ và email trùng

### API Configuration

- Source: {project-root}/docs/api/api-users-create.md
- Endpoint: POST /api/users
- Request Body (Invalid):
  ```json
  {
    "username": "ab", // too short (min 3 chars)
    "email": "existing@example.com", // already exists in DB
    "password": "123" // too short (min 8 chars)
  }
  ```
````

- Response (Error - 400):

  ```json
  {
    "error": "Validation Error",
    "errors": [
      {
        "field": string,
        "message": string
      }
    ]
  }
  ```

### Preconditions

- Database table "users" có user với email "<existing@example.com>"
- API server đang chạy
- Valid admin authentication token

#### Steps

1. Send POST /api/users với body:

   ```json
   {
     "username": "ab",
     "email": "existing@example.com",
     "password": "123"
   }
   ```

##### Expected Results

- Service UserService.createUser() được gọi
- Service validate input và phát hiện multiple errors:
  - username length < 3
  - email already exists trong database
  - password length < 8
- Service KHÔNG thực hiện database INSERT operation
- Database table "users" KHÔNG có record mới (vẫn chỉ 1 record)
- API response status code 400
- Response body structure match spec:

  ```json
  {
    "error": "Validation Error",
    "errors": [
      {
        "field": "username",
        "message": "Username must be at least 3 characters"
      },
      {
        "field": "email",
        "message": "Email already exists"
      },
      {
        "field": "password",
        "message": "Password must be at least 8 characters"
      }
    ]
  }
  ```

- All validation errors được return đầy đủ

---

## Ví dụ 5: Pagination & Filter

Test Case IT API - Pagination & Filter

````markdown
**Test Case ID**: IT-API-005

**Story ID**: EPIC2-2.2

**Title**: GET users với pagination và filter theo role — verify data đúng page và filter

### API Configuration

- Source: {project-root}/docs/api/api-users-list.md
- Endpoint: GET /api/users
- Request Query: { page: number, pageSize: number, role: string, sort: string }
- Response (Success - 200):
  ```json
  {
    "data": [user objects],
    "total": number,
    "page": number,
    "pageSize": number,
    "totalPages": number
  }
  ```
````

### Preconditions

- Database có 25 users với roles: 10 "admin", 15 "user"
- API server đang chạy
- Valid authentication token

#### Steps

1. Send GET /api/users?page=2&pageSize=10&role=user&sort=created_at:desc

##### Expected Results

- Service UserService.getUsers() được gọi với pagination và filter params
- Service build database query:
  - WHERE role = 'user'
  - ORDER BY created_at DESC
  - LIMIT 10 OFFSET 10
- Database query execute và return 5 records (page 2 của 15 users role="user")
- API response status code 200
- Response body structure:

  ```json
  {
    "data": [5 users với role="user"],
    "total": 15,
    "page": 2,
    "pageSize": 10,
    "totalPages": 2
  }
  ```

- data array chứa exactly 5 items
- Tất cả items có role="user" (không có admin)
- Data sorted theo created_at descending
- Pagination metadata: total=15, page=2, pageSize=10, totalPages=2

---

## Ví dụ 6: Transaction Boundary & Rollback

Test Case IT API - Transaction Boundary & Rollback

````markdown
**Test Case ID**: IT-API-006

**Story ID**: EPIC3-3.1

**Title**: Rollback transaction khi tạo order với stock không đủ — verify database không thay đổi

### API Configuration

- Source: {project-root}/docs/api/api-orders-create.md
- Endpoint: POST /api/orders
- Request Body:
  ```json
  {
    "userId": number,
    "items": [
      {
        "productId": number,
        "quantity": number
      }
    ]
  }
  ```
````

- Response (Error - 400):

  ```json
  {
    "error": "Order Failed",
    "message": string,
    "code": string
  }
  ```

### Preconditions

- Database có user id=1 với balance=1000 trong table "users"
- Database có product id=100 với stock=5 trong table "products"
- API server đang chạy
- Valid authentication token

#### Steps

1. Send POST /api/orders với body:

   ```json
   {
     "userId": 1,
     "items": [{ "productId": 100, "quantity": 10 }]
   }
   ```

##### Expected Results

- Service OrderService.createOrder() bắt đầu database transaction
- Service thực hiện multiple operations trong transaction:
  - INSERT vào table "orders" (order record created)
  - UPDATE table "users" SET balance = balance - total_amount
  - UPDATE table "products" SET stock = stock - quantity (SẼ FAIL: stock=5, quantity=10 → stock=-5 violates constraint)
- Operation UPDATE products FAIL do constraint violation: stock cannot be negative
- Service catch error và trigger transaction ROLLBACK
- Database state sau rollback:
  - Table "orders": KHÔNG có record mới
  - Table "users" id=1: balance vẫn = 1000 (không thay đổi)
  - Table "products" id=100: stock vẫn = 5 (không thay đổi)
- API response status code 400
- Response body:

  ```json
  {
    "error": "Order Failed",
    "message": "Insufficient stock for product 100",
    "code": "INSUFFICIENT_STOCK"
  }
  ```

- Transaction: Một operation fail → tất cả operations rollback
- Data Consistency: Database state hoàn toàn không bị ảnh hưởng bởi failed transaction
