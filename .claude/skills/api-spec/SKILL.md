---
name: api-spec
description: Create detailed API endpoint specification docs (request/response schemas, validation rules, error codes, examples) from User Stories or feature specs. Use when generating API documentation ready for development and testing.
---

# Api Spec

## Phase 0 – Đọc Source Documents

Đọc theo thứ tự; dùng Grep/targeted Read — không đọc toàn file lớn:

| Tài liệu                   | Path                                             | Ghi chú                                                         |
| -------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| US Spec                    | `docs/spec/US-spec/US-X.Y_spec.md`               | Primary input                                                   |
| DB Schema                  | `docs/database/schema.md`                        | Grep entity names liên quan                                     |
| Error Catalog              | `docs/common/error-catalog.md`                   | Grep domain prefix khi cần                                      |
| Common Specs               | `docs/spec/common/*.md`                          | MANDATORY: `ls` directory, đọc tên file để biết shared patterns |
| API Detail template        | `.claude/templates/solution/api-detail-tmp.yaml` | Format chuẩn                                                    |
| Logic specs (optional)     | `docs/requirements/logic/`                       | Chỉ nếu có file liên quan                                       |
| Elicitation log (optional) | `docs/requirements/elicitation-log.md`           | Foundation nếu tồn tại                                          |
| Markdownlint rules         | `.claude/rules/markdownlint-output.md`           | Output quality compliance                                       |

> Trước khi viết endpoint, `ls docs/spec/common/` và build mental index `{filename → pattern topic}` (suy ra từ tên file). Khi cần dùng pattern thì Read file tương ứng. Index này áp dụng ở Phase 2c và Phase 3.

## Phase 1 – API Catalog

Kiểm tra `docs/api/api-list.md`:

- Đã có → Update thêm entries mới
- Chưa có → Tạo theo `.claude/templates/solution/api-catalog-tmp.yaml`

## Phase 2 – Phân tích & Elicitation

**2a. Phân tích US spec**: Xác định HTTP Method, Path, Auth, request fields, response fields, constraints.

**2b. Elicitation**: Nếu còn gap (data type chưa rõ, permission chưa xác nhận, validation rule mơ hồ) → invoke `elicitation` Detail Mode trước khi viết spec. Không để `[PENDING]` cho gì có thể elicit được.

**2c. Consistency Gate** — apply cho từng endpoint trước khi viết:

1. **Business Rules §2.6**: Phải traceable về US spec §2 hoặc §5 của endpoint này — không copy từ endpoint khác
2. **Request fields**: Tên field và enum match US spec §8 Item Detail Mapping cột `API Field`; nếu §8 chưa có → dùng DB schema column name
3. **Service dependencies §2.8**: Mỗi method phải có trong US spec §7 Sequence Diagram hoặc §5 Main Flow — không thêm vì "có vẻ cần"
4. **Canonical contract from common spec**: Nếu endpoint có khía cạnh đã được định nghĩa trong `docs/spec/common/` (vd: list endpoint → `pagination.md`), tên field/query param/response shape PHẢI khớp chính xác common doc. Reject nếu phát hiện drift (vd: dùng `limit` thay vì `pageSize`, hoặc đặt pagination meta sai vị trí so với common contract).

## Phase 3 – Tạo API Documents

> **Language**: Viết tiếng Việt có dấu. Giữ tiếng Anh: section titles, từ kỹ thuật (JWT, S3, endpoint…), JSON field names, error codes, code blocks.

**Mỗi (HTTP Method + Path) = 1 file riêng**. `GET /users` và `POST /users` → 2 files.

**Bước 0**: Đếm số `(Method, Path)` pairs từ US spec → N pairs = N files. Đặt tên file trước khi viết nội dung.

**Naming**: `docs/api/api-{chức-năng-kebab}.md` — mô tả chức năng, không dùng API ID làm filename.

Link mỗi file vào `api-list.md` sau khi tạo.

---

### §2.1 Basic Information

- `API ID`: lấy từ `api-list.md`; nếu chưa có → tạo mới theo domain pattern
- `Method + Path`: RESTful; collection endpoint = `""` (không trailing slash); verb → HTTP method, không để trong path
- `AuthRequired`: `JWT` | `Public`
- `AllowedRoles`: list roles được phép gọi API (ví dụ: `[HR_Admin, PM]`); nếu `AuthRequired: Public` → ghi `N/A`
- `SuccessStatus`: `200` | `201` | `204` — HTTP status khi thành công
- `Purpose`: 1 câu — actor + action + business outcome (WHAT, không HOW); readable bởi PM ❌ "Xử lý request"

---

### §2.2 Request

- **Pattern reference rule**: Nếu endpoint thuộc 1 pattern đã có trong `docs/spec/common/` (list → `pagination.md`, filter → `filtering.md`…) → KHÔNG redefine query params trong bảng. Thay bằng 1 dòng: `Pagination params: theo [pagination.md](../spec/common/pagination.md) §1.` Chỉ list inline những param đặc thù endpoint (filter custom, sort custom).
- **Headers**: Bỏ qua `Authorization: Bearer` (mặc định). Chỉ list custom headers.
- **Path Parameters**: Ghi Type rõ (`integer` / `uuid` / `string`). ❌ Bỏ sót khi endpoint có `:id`
- **Query Parameters**: `Required = No` nếu optional; ghi default value nếu có
- **Body**: Dot notation cho nested (`address.city`, `tags[]`). FK gửi lên dùng `positionId: integer` — không embed object trong request. ❌ `tags: string` → ✅ `tags: array[string]`
- Mọi Body field có Type và Required rõ; optional fields có note khi absent
- **List APIs — Filter & Sort**: Ghi rõ từng Query Parameter filterable (field name, type, optional) + `sort_by` (allowed values) + `sort_order` (`asc`/`desc`, default). Nếu không hỗ trợ → ghi tường minh "Không hỗ trợ filter/sort" để AI không tự thêm

---

### §2.3 Response

Bảng: `| Field | Type | Nullable | Description |`

- FK → master/related table: dùng **embedded resource** (xem Response Design Rules); ghi type là `object`
- **List APIs**: pagination response shape theo [pagination.md](../spec/common/pagination.md) §2 — KHÔNG tự liệt kê fields `meta.pagination.*` trong bảng response; thay bằng 1 dòng reference. Chỉ liệt kê inline những field thuộc `data.items[]`.
- Nullable fields: ghi type `integer | null` — ❌ không trả `0` hay `""` cho null
- Dates: type `string (ISO 8601)`. Tất cả UI fields từ Figma/US spec §8 phải có row trong bảng
- ❌ Sinh JSON example trong section này — examples thuộc §3

---

### §2.4 Validation Rules

Bảng: `| Field | Rule | Error Code |`

- Mỗi row: required/optional + format/type + boundary values + business constraint
- `VARCHAR(255)` → "Tối đa 255 ký tự"; `NOT NULL` → "Bắt buộc"
- Error Code: full format từ `error-catalog.md` (`BIZ_016_001`)
- Mọi Body field (§2.2) có ≥1 row. ❌ Copy US spec §9; ❌ "định dạng email hợp lệ" → ✅ `format: email (RFC 5321, max 255 ký tự)`

---

### §2.5 Error Codes

Bảng: `| Code | HTTP Status | Trigger Condition | Example Scenario |`

- **Full format bắt buộc**: `AUTH_001_003` (không viết tắt `AUTH_006`)
- **Luôn có**: `AUTH_001_003` (invalid/missing token) + `AUTH_001_004` (wrong role nếu restricted) + `SYS_000_001`
- Mỗi error khác nhau = 1 row riêng; Trigger Condition cụ thể — ❌ "Request không hợp lệ"
- Mọi code phải verify từ `error-catalog.md` — không dùng từ memory

---

### §2.6 Business Rules

- **CHỈ** rules đặc thù API layer: scope enforcement, rate limit, transform logic, side effects sau write
- Rules đã có trong US spec §2 → link: `"Xem business rules tại [US-X.Y §2](link)."` — không copy
- Thêm context API-specific nếu cần diễn giải thêm

---

### §2.7 Database Mapping

- **Table Operations**: tables read/write + Operation (`SELECT`/`INSERT`/`UPDATE`/`DELETE`) + **TẤT CẢ columns của bảng** — không ghi `*` hay bỏ sót, kể cả columns không bị operation này touch.
- **Write Mapping** (POST/PUT/PATCH): bảng `| Request Field | DB Column | Transform |` phải có **1 row cho MỖI column trong bảng**, bao gồm:
  - Columns map từ request body → ghi tên field + transform
  - System-set (JWT, NOW(), default) → ghi `—` ở Request Field, ghi giá trị cụ thể ở Transform (ví dụ: `'pending'`, `NOW()`, `FALSE`)
  - Columns không bị touch trong operation này → ghi `—` | `column_name` | `(không thay đổi)` — đặc biệt quan trọng với UPDATE: phải rõ column nào vẫn NULL, column nào giữ giá trị cũ

  ✅ Đúng (INSERT — liệt kê đủ kể cả NULL columns chưa đến bước):

  ```text
  | Request Field | DB Column                | Transform                                                         |
  | requestType   | request_type             | raw                                                               |
  | startMonth    | start_month              | YYYY-MM → DATE (YYYY-MM-01); NULL nếu daily                       |
  | reason        | reason                   | trim()                                                            |
  | —             | created_by               | JWT sub                                                           |
  | —             | status                   | 'pending' nếu role=employee/pm; 'pending_director' nếu team_manager |
  | —             | is_schedule_registered   | FALSE (default)                                                   |
  | —             | director_decision_by     | NULL (chưa đến bước)                                              |
  | —             | director_decision_status | NULL (chưa đến bước)                                              |
  | —             | approved_package_type    | NULL (chưa approved)                                              |
  | —             | created_at               | NOW()                                                             |
  | —             | updated_at               | NOW()                                                             |
  ```

  ✅ Đúng (UPDATE — ghi rõ columns không thay đổi):

  ```text
  | Request Field | DB Column                | Transform                          |
  | —             | status                   | 'pending_director'                 |
  | —             | updated_at               | NOW()                              |
  | —             | director_decision_by     | (không thay đổi — vẫn NULL)        |
  | —             | director_decision_status | (không thay đổi — vẫn NULL)        |
  | —             | created_by, reason, ...  | (không thay đổi)                   |
  ```

  ❌ Sai — bỏ sót system columns và columns không touch:

  ```text
  | reason | reason | trim() |
  | —      | created_by | JWT sub |
  ```

  _(Thiếu: status, created_at, director_decision\_\*, approved\_\* → developer không biết set NULL hay bỏ qua)_

- **Read Mapping** (GET): JOIN columns rõ (`positions.name → position.name`)
- Column names: snake_case, khớp chính xác schema. ❌ Write Mapping cho GET. ❌ `fullName` → ✅ `full_name`

---

### §2.8 Service Dependencies

Format bắt buộc: `{ServiceName}.{method_name}(params) → return_type`

- Mỗi service ≥2–3 method calls — list đầy đủ
- External services: `SESClient.send_email(to, template, context) → void`
- Side effects ghi trong return_type hoặc note dưới method
- ❌ "ViolationService xử lý business logic" — phải có params và return type

---

### §2.9 Sequence Diagram Reference

- US spec đã có diagram → link: `"Xem [US-X.Y §7 Sequence Diagram](link)"`
- Flow phức tạp chưa có trong US spec → embed Mermaid
- Flow đơn giản → bỏ qua section này

---

### §3 Examples

- **Bắt buộc**: ≥1 success example (HTTP 200/201, full response body)
- Error examples: ≥1 per major error code (400, 401, 403, 404, 422)
- Data realistic: ISO 8601 dates, numeric IDs, Vietnamese names — ❌ `"string"`, `123`, `"test@test.com"`
- `message` trong error response: lấy từ cột `Message (EN)` trong error-catalog — ❌ dùng Message (VI)

**Format — 1 code block duy nhất per example**:

```json
METHOD /api/v1/resource
Authorization: Bearer <role_token>
Content-Type: application/json

{request body JSON}

HTTP/1.1 STATUS_CODE STATUS_TEXT
{response body JSON}
```

- Token: `<hr_admin_token>`, `<employee_token>` — không dùng fake JWT chuỗi dài
- GET/DELETE: bỏ request body, chỉ giữ method/path + headers → blank line → HTTP response
- Error examples: chỉ cần HTTP status + error body (bỏ request body nếu giống success)
- ❌ Label `**Request:**` / `**Response 200:**` riêng — format HTTP tự giải thích

---

### §4 Change Log

- Bắt đầu từ `v1.0` với ngày tạo
- Mỗi update → thêm row mới (không edit row cũ)
- `Author`: tên người hoặc `AI`

---

## Response Design Rules

**FK sang bảng master/related → Embedded Resource**:

- ❌ `"positionId": 3` — flat FK, buộc client tự lookup
- ✅ `"position": { "id": 3, "name": "Backend Engineer" }`

Quy tắc:

- Field name ngoài = entity name (không kèm "Id"): `position`, `team`, `manager`
- Internal fields = column names từ bảng join (snake_case → camelCase), chỉ display fields (`id` + `name`); bỏ `deleted_at`, `created_at`, `updated_at`
- FK null → `null` (không trả `{ "id": null, "name": null }`)

## Phase 4 – Cập nhật Tài liệu Liên quan

1. **US spec §8 Item Mapping sync**: So sánh request/response fields với §8 Item Detail Mapping:
   - Đọc `docs/spec/US-spec/US-X.Y_spec.md` §8
   - Nếu có diff (field name đổi, field mới, field xóa, nesting thay đổi) → hiển thị diff và hỏi user:

     ```text
     Phát hiện X sự khác biệt giữa API spec và Item Detail Mapping trong US-X.Y:
     - [field cũ] → [field mới]
     - [field mới thêm] (chưa có trong Item Mapping)
     Bạn có muốn cập nhật §8 Item Detail Mapping trong US spec không? (yes/no)
     ```

   - User xác nhận → update US spec §8

2. **Error Catalog**: Nếu có error code mới → thêm vào `docs/common/error-catalog.md` theo template

3. **Common-spec consumer tables**: Với mỗi file `docs/spec/common/<name>.md` mà API spec này reference:
   - Mở file, tìm bảng áp dụng (heading `## Áp dụng` / `## Usage` / `## Applies To`)
   - Đọc header columns hiện tại, append 1 row cho US-X.Y khớp schema
   - Nếu US đã có row (us-spec đã append trước đó) → skip
   - Nếu file không có bảng → skip
