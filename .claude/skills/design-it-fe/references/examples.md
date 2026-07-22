# IT-FE Test Case Examples

Tài liệu này chứa các ví dụ chi tiết về cách viết Integration Test cho Frontend components.

> **QUAN TRỌNG**: Test Steps chỉ chứa hành động (user nhập, click, navigate). Tất cả verification/kiểm tra phải nằm trong Expected Results.

## Table of Contents

1. [Ví dụ 1: Test Case với API Spec có sẵn](#ví-dụ-1-test-case-với-api-spec-có-sẵn)
2. [Ví dụ 2: Test Case không có API Spec (thiết kế mock)](#ví-dụ-2-test-case-không-có-api-spec-thiết-kế-mock)
3. [Ví dụ 3: Test Case Error Handling với Spec](#ví-dụ-3-test-case-error-handling-với-spec)

---

## Ví dụ 1: Test Case với API Spec có sẵn

````markdown
**Test Case ID**: IT-FE-001

**Story ID**: EPIC1-1.1

**Title**: Verify integration User Action → API Call → State Trigger → UI Render khi load danh sách users

### API Mock Configuration

- Source: {project-root}/docs/api/{api_name}/get-users.yaml
- Endpoint: GET /api/users
- Request Query: { page: 1, limit: 10 }
- Response Schema (Success - 200):
  ```json
  {
    "data": [
      {"id": number, "name": string, "email": string}
    ],
    "total": number,
    "status": 200
  }
  ```
````

- Response Schema (Error - 500):

  ```json
  {
    "error": string,
    "status": 500
  }
  ```

### Preconditions

- Màn hình Dashboard được render
- Danh sách users đang trống
- API mock GET /api/users được setup với response schema từ spec trên

#### Steps

1. User click button "Tải danh sách người dùng"

##### Expected Results

- API mock GET /api/users được gọi đúng 1 lần
- State loading được trigger → Màn hình hiển thị loading spinner
- API mock trả về response theo schema spec:

  ```json
  {
    "data": [
      { "id": 1, "name": "Nguyễn Văn A", "email": "a@test.com" },
      { "id": 2, "name": "Trần Thị B", "email": "b@test.com" }
    ],
    "total": 2,
    "status": 200
  }
  ```

- State userList được trigger → UI update với danh sách users
- Loading spinner biến mất
- Màn hình hiển thị đúng số lượng users và thông tin (tên, email)

---

## Ví dụ 2: Test Case không có API Spec (thiết kế mock)

````markdown
**Test Case ID**: IT-FE-002

**Story ID**: EPIC2-2.3

**Title**: Verify integration Filter Category → State Trigger → Product List Re-render

### API Mock Configuration

- Source: Thiết kế mock dựa trên User Story EPIC2-2.3
- Endpoint: GET /api/products (thiết kế)
- Request Query: { category: string }
- Response (Success - 200):
  ```json
  {
    "data": [
      {
        "id": number,
        "name": string,
        "price": number,
        "category": string,
        "imageUrl": string
      }
    ],
    "total": number,
    "status": 200
  }
  ```
````

- Response (Empty - 200):

  ```json
  {
    "data": [],
    "total": 0,
    "status": 200
  }
  ```

- Rationale: Thiết kế dựa trên AC "Hiển thị product name, price, image" và "Filter theo category"

### Preconditions

- Màn hình Product List được render
- Components: FilterDropdown, ProductGrid
- API mock GET /api/products được setup với responses ở trên

#### Steps

1. User chọn "Electronics" từ FilterDropdown

##### Expected Results

- API mock GET /api/products?category=Electronics được gọi
- State loading được trigger → Màn hình hiển thị loading
- API mock trả về:

  ```json
  {
    "data": [
      {
        "id": 1,
        "name": "Laptop",
        "price": 25000000,
        "category": "Electronics",
        "imageUrl": "laptop.jpg"
      }
    ],
    "total": 1,
    "status": 200
  }
  ```

- State selectedCategory được trigger → FilterDropdown hiển thị "Electronics" được chọn
- State filteredProducts được trigger → ProductGrid re-render
- Màn hình chỉ hiển thị các products thuộc category "Electronics"
- Components: FilterDropdown và ProductGrid đồng bộ với nhau

---

## Ví dụ 3: Test Case Error Handling với Spec

```markdown
**Test Case ID**: IT-FE-003

**Story ID**: EPIC1-1.2

**Title**: Verify error handling khi API trả về error theo spec

### API Mock Configuration

- Source: {project-root}/docs/api/{api_name}/post-login.yaml
- Endpoint: POST /api/login
- Response (Error - 401): Trả về error "Email hoặc mật khẩu không đúng"

### Preconditions

- Màn hình Login được render
- API mock POST /api/login được setup trả về error 401

### Steps

1. User nhập email và password sai
2. User click button "Đăng nhập"

### Expected Results

- State isSubmitting được trigger → Button hiển thị "Đang xử lý..." và disabled
- API mock POST /api/login được gọi đúng 1 lần
- API mock trả về error 401
- State error được trigger → Màn hình hiển thị error message "Email hoặc mật khẩu không đúng"
- Error message hiển thị màu đỏ
- Button "Đăng nhập" trở lại trạng thái enabled
```
