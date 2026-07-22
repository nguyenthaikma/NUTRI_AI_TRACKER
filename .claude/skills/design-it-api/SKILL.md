---
name: IT-API
description: 'Design manual integration tests for API layer testing API-Service-Database integration with real environments. Use when: (1) User mentions "integration test API", "test tích hợp API", "manual test cho API", (2) User provides Epic/Stories needing API test cases, (3) Testing API endpoints with real services and databases, (4) Verifying CRUD operations, transactions, authentication, authorization, (5) Testing schema validation, pagination, filtering, sorting, (6) Checking data consistency between API responses and database state.'
---

# IT-API

## Reference Files

- `.claude/rules/markdownlint-output.md` (output quality — markdownlint compliance)

## 1. Overview

Thiết kế Integration Test Manual cho API layer, tập trung vào tích hợp giữa API endpoints, Services, và Database với môi trường thật.

**Mindset**: Senior QC Manual với tư duy tích hợp API-Service-Database. Focus vào data flow: **API Request → Service Processing → Database Operations → API Response**, verify data consistency, transaction management, và error handling.

## 2. Usage

### Phase 1: Xác định tất cả API liên quan trong US

#### BẮT BUỘC xác định scope đầy đủ trước khi thiết kế

Khi nhận US-ID (ví dụ: `US-1.1`):

##### Bước 1: Đọc User Story

- Đọc `docs/requirements/UserStories.md` → tìm US-ID được chỉ định
- Đọc Acceptance Criteria để hiểu các hành động người dùng và luồng nghiệp vụ

###### Bước 2: Đọc US Spec (nếu có)

- Kiểm tra `docs/spec/US-spec/US-{id}_spec.md` → tìm danh sách API endpoints được sử dụng
- Nếu spec có section "API Endpoints" hoặc "API Contract" → lấy danh sách từ đó

###### Bước 3: Xác định danh sách API cần test

- Scan `docs/api/` để tìm tất cả file spec liên quan đến US
- Dựa trên AC và business flow, xác định **TẤT CẢ API endpoints** bị ảnh hưởng bởi US này
- Tạo danh sách: `[api-name-1, api-name-2, ...]`

> **CRITICAL**: Không bỏ sót API. Một US có thể liên quan nhiều API (ví dụ: US đăng ký hybrid → cần test cả API tạo đăng ký, API kiểm tra eligibility, API gửi notification).

###### Bước 4: Với mỗi API trong danh sách → thực hiện Phase 2 + Phase 3

### Phase 2: Kiểm tra API Specification (lặp cho từng API)

#### BẮT BUỘC kiểm tra API spec trước khi thiết kế test cases

Check `docs/api/${api_name}.md`:

**A. Có API Spec** - Extract thông tin đầy đủ, sau đó tạo **TC Requirements list** (bắt buộc trước khi viết bất kỳ TC nào):

1. **All Endpoints**: methods, paths, authentication requirements
2. **Request Schemas**: fields, types, validation rules (required, format, min/max length)
3. **Response Schemas**: success (2xx) và ALL error scenarios (4xx, 5xx)
4. **ALL Error Codes**: Extract danh sách đầy đủ (ví dụ: AUTH-001 đến AUTH-015)
   - **CRITICAL**: Phân biệt các error codes tương tự nhau:
     - AUTH-007 (database error TRƯỚC operation) vs AUTH-008 (error SAU operation)
     - 400 validation errors (nhiều codes khác nhau)
     - 500 system errors (các loại khác nhau: DB, email, external service)
   - **CRITICAL — Field-specific vs Generic error code**: Nếu một field đã có business-specific error code (VD: `BIZ_014_008` cho `reason` rỗng/whitespace), thì **cùng code đó áp dụng cho mọi trạng thái invalid của field đó** (kể cả quá dài) — KHÔNG dùng generic `VAL_*` max-length. Luôn kiểm tra: field này có dùng chung 1 code cho tất cả invalid states không?
5. **Security Features**: Rate limiting (429), account lockout, token expiry
6. **Business Rules**: Transaction boundaries, data constraints, special validations

##### Output bắt buộc sau Phase 2: TC Requirements List

Sau khi extract xong, liệt kê thành danh sách phẳng — **1 item = 1 TC sẽ viết**. Cấu trúc mẫu:

```text
TC Requirements cho API {name}:

Happy path (mỗi valid scenario theo BR logic = 1 TC riêng — không gộp):
- [TC-REQ-01] {action} thành công — {điều kiện cụ thể từ BR} → {status} + verify DB

(Lưu ý: mỗi branch logic trong BR có valid outcome riêng phải là 1 TC độc lập.
Ví dụ: BR "TM auto-approve step1" → TC riêng verify step1_status=approved sau submit của TM)

Request fields:
- [TC-REQ-N] Thiếu field `{field}` (required) → error code {code}
- [TC-REQ-N] `{field}` rỗng/whitespace → error code {code}
- [TC-REQ-N] `{field}` sai format/vượt max length → error code {code}

Query params (nếu có):
- [TC-REQ-N] `{param}` invalid → error code {code}

Error codes (1 TC per code — không gộp):
- [TC-REQ-N] {ERROR_CODE} → {HTTP status} {điều kiện trigger}

Status codes không có error code riêng:
- [TC-REQ-N] {HTTP status} {scenario} → error body theo spec
```

**Rule bắt buộc**: Không được bắt đầu viết TC trước khi có TC Requirements list đầy đủ. Mỗi item phải có TC tương ứng ở Phase 4. Item nào không viết được → ghi `[PENDING + lý do]` vào cuối file output.

##### Checklist khi có Spec

- [ ] Đã extract TẤT CẢ error codes (đừng bỏ sót!)
- [ ] Đã tạo 1 test case riêng cho TỪNG error code
- [ ] Đã phân biệt các error types (pre-operation vs post-operation errors)
- [ ] Đã document rate limiting requirements (nếu có)
- [ ] Đã identify transaction scenarios
- [ ] Đã list TẤT CẢ required fields → có TC-REQ missing/empty cho từng field
- [ ] Đã list TẤT CẢ optional fields có validation → có TC-REQ invalid cho từng field
- [ ] Đã list TẤT CẢ HTTP status codes trong spec → có ≥1 TC-REQ per status code
- [ ] Đã list query params có validation → có TC-REQ invalid per param
- [ ] Đã extract TẤT CẢ valid scenarios từ BR logic → mỗi valid branch = 1 TC-REQ happy path riêng

**B. Không có Spec** - Analyze User Story to design API contract: endpoints, methods, request/response structure, validation rules, authentication. Document in test case và suggest tạo spec file.

### Phase 2.5: BR Analysis — BẮT BUỘC trước khi thiết kế test

**Không được bỏ qua bước này.** BR bị bỏ sót ở phase này sẽ không có TC cover — kể cả khi Coverage Summary có bảng "Coverage theo BR".

1. **Extract tất cả BRs** từ US Spec §2 "Business Rules" — liệt kê đầy đủ theo ID

2. **Phân loại từng BR** theo khả năng test ở API layer:
   - `API-testable` — BR enforced ở API/Service layer và verify được qua response: validation rules, quota check, duplicate prevention, status transition, eligibility check
   - `DB-only` — Side-effect chỉ trong DB, không expose qua API response (trigger, audit flag, cascade) → cần SQL verify hoặc subsequent GET request
   - `Async` — BR xử lý bất đồng bộ (notification, email, Celery task) → test riêng: verify action thành công, verify side-effect sau độ trễ hoặc mock
   - `FE-only` — BR chỉ enforce ở client-side (calendar disable, button state) → không cần TC API

3. **Output bảng BR mapping** (bắt buộc đưa vào Coverage Summary §"Coverage theo BR"):

   ```markdown
   | BR ID       | Mô tả ngắn                          | Loại         | TC API cần tạo                           |
   | ----------- | ----------------------------------- | ------------ | ---------------------------------------- |
   | BR-USX.X-1  | Chỉ employee có lịch active...      | API-testable | TC: POST → 422/404 khi không có lịch     |
   | BR-USX.X-8  | Lịch không cập nhật ngay khi submit | DB-only      | TC: GET schedules sau submit → unchanged |
   | BR-USX.X-10 | Slack notification async            | Async        | TC: submit → 201 OK; Slack verify riêng  |
   | BR-USX.X-13 | TM auto-approve step1               | API-testable | TC: POST by TM → step1_status=approved   |
   ```

4. **Rule bắt buộc**: Mỗi BR `API-testable` phải có ≥1 TC. BR `DB-only` phải có TC verify DB state qua subsequent request hoặc SQL query. BR `Async` phải có TC verify action thành công (không cần verify side-effect nếu không test được). Sau khi viết xong TC, quét lại bảng — mọi row chưa có TC tương ứng phải được bổ sung hoặc đánh dấu `[PENDING]`.

### Phase 3: Thiết kế cấu trúc test (lặp cho từng API)

**In Scope:** Real API-Service-Database flow, CRUD operations, schema validation, authentication/authorization, input validation, pagination/filtering/sorting, transactions & rollback, data consistency.

**Out of Scope:** UI behavior, E2E multi-screen journeys, performance/security testing, third-party integrations.

**Quy trình Phase 3** (thay vì thiết kế scenarios chung chung):

1. Lấy TC Requirements list từ Phase 2
2. Với mỗi TC-REQ item → xác định Preconditions cụ thể, HTTP request, Expected Results (response + DB state)
3. Sắp xếp thứ tự: happy path TC-REQ trước → error/validation TC-REQ sau → edge cases cuối
4. Assign TC ID cho từng TC-REQ (format: IT-API-{NAME}-{NNN})

### Phase 4: Viết test cases (lặp cho từng API)

**Trước khi kết thúc file**, đối chiếu lại TC Requirements list từ Phase 2:

- Mỗi TC-REQ phải có TC ID tương ứng đã được viết trong file
- TC-REQ nào chưa có TC → bắt buộc thêm TC hoặc ghi `[PENDING + lý do]` ở cuối file

#### See [templates/quality/testcase-it-api-tmpl.yaml](../../templates/quality/testcase-it-api-tmpl.yaml) for test case template and complete examples

#### BẮT BUỘC: Coverage Summary ở đầu mỗi file output

Mỗi file IT-API phải bắt đầu bằng **Coverage Summary** ngay sau tiêu đề H1, trước test case đầu tiên. Cấu trúc cố định gồm 4 bảng:

**1. Tổng quan** — tổng hợp metrics:

```markdown
### Tổng quan

| Metric          | Số lượng |
| :-------------- | :------: |
| Tổng số TC      |    N     |
| High Priority   |    N     |
| Medium Priority |    N     |
| Low Priority    |    N     |
| Happy Path      |    N     |
| Error Path      |    N     |
| Edge Case       |    N     |
```

**2. Danh sách TC** — index toàn bộ TC trong file:

```markdown
### Danh sách TC

| TC ID           | Tên ngắn gọn | AC / BR liên quan | Priority |    Loại    |
| :-------------- | :----------- | :---------------- | :------: | :--------: |
| IT-API-XXXX-001 | Mô tả ngắn   | AC-1, BR-US3.3-1  |   High   | Happy Path |
```

**3. Coverage theo AC** — mỗi AC trong spec có ít nhất 1 TC:

```markdown
### Coverage theo AC

| AC   | Mô tả AC                  | TC liên quan       |
| :--- | :------------------------ | :----------------- |
| AC-1 | Mô tả acceptance criteria | XXXX-001, XXXX-002 |
```

**4. Coverage theo BR** — mỗi Business Rule được test:

```markdown
### Coverage theo BR

| BR         | Mô tả BR            | TC liên quan       |
| :--------- | :------------------ | :----------------- |
| BR-USX.X-1 | Mô tả business rule | XXXX-001, XXXX-003 |
```

**5. Coverage theo HTTP status** — mỗi status code có ít nhất 1 TC:

```markdown
### Coverage theo HTTP status

| HTTP | Scenario         | TC liên quan       |
| :--- | :--------------- | :----------------- |
| 200  | Action hợp lệ    | XXXX-001, XXXX-002 |
| 400  | Validation error | XXXX-005, XXXX-006 |
| 401  | Thiếu/sai token  | XXXX-007           |
| 409  | Conflict         | XXXX-008           |
```

> **Quy trình**: Viết tất cả TC trước → đếm lại → điền Coverage Summary chính xác. Không được ước lượng.

**1 file = 1 API endpoint** (bắt buộc): Mỗi API endpoint có một file test case riêng. Nếu một US có nhiều API (ví dụ: RCARD-002 và RCARD-003), tạo 2 file riêng biệt — KHÔNG gộp chung vào 1 file.

**Shared API**: Khi nhiều stories cùng sử dụng chung 1 API endpoint, CẬP NHẬT file test case hiện có của API đó (thêm test cases mới vào file), KHÔNG tạo file mới. Ví dụ: US-1.1 và US-2.3 đều dùng API `api-auth-register` → cả 2 đều ghi vào `IT_API/IT-api-auth-register.md`.

**Detailed Examples**: See [references/examples.md](references/examples.md) for 6 complete test case examples covering:

1. Happy Path với Spec
2. Schema Validation không có Spec
3. Authentication & Authorization
4. Validation & Error Messages
5. Pagination & Filter
6. Transaction Boundary & Rollback

### Phase 5: Review & Validate

#### See [references/checklists.md](references/checklists.md) for full review checklists

Sau khi hoàn thành tất cả API trong danh sách → tổng kết:

- Danh sách file đã tạo/cập nhật
- Tổng số test cases theo từng API
- Các `[PENDING]` còn lại cần clarify

## 3. Tools

- Input: US-ID → `docs/requirements/UserStories.md` + `docs/spec/US-spec/US-{id}_spec.md`
- API Spec: `docs/api/${api_name}.md` (ví dụ: `docs/api/api-auth-register.md`)
- Output: `test/testcase/IT/IT_API/IT-${api_name}.md`
  - `api_name` = **tên API** (lấy từ tên resource/action trong URL) — **KHÔNG dùng mã API** (như CHKIN-003, ELIG-007)
  - Ví dụ đúng: `IT-checkin.md`, `IT-timesheet-today.md`, `IT-api-auth-register.md`, `IT-red-card-create.md`
  - Ví dụ sai: `IT-CHKIN-003.md`, `IT-ELIG-007.md`, `IT-AUTH-001.md`
  - Cách đặt tên: đọc path URL → lấy resource + action nếu cần. Ví dụ: `/api/v1/checkins` → `checkin`; `/api/v1/timesheets/today` → `timesheet-today`; `/api/v1/red-cards` (POST create) → `red-card-create`

> **Token efficiency**: Luôn dùng `Read` tool để đọc trực tiếp từ file path — KHÔNG nhận nội dung file paste sẵn trong prompt. Nếu caller đã truyền nội dung API spec vào prompt, bỏ qua và tự đọc lại từ `docs/api/`.

## 4. Output Format

Chỉ sinh Manual Test Case dưới dạng file Markdown. Ngôn ngữ: **Tiếng Việt có dấu đầy đủ** (bắt buộc — không được viết tắt hoặc bỏ dấu). Văn phong: Chuẩn tài liệu kiểm thử.

Mỗi test case bắt buộc phải thể hiện rõ:

- Tích hợp giữa ít nhất 2 layers (API ↔ Service, Service ↔ Database)
- Flow: API Request → Service Processing → Database Operations → API Response
- Verify ở nhiều layers: API Response + Service Behavior + Database State
- Data consistency check và API configuration (từ spec hoặc thiết kế)

### Cấu trúc bắt buộc của mỗi Test Case

Mỗi TC **phải có đủ 5 section** theo thứ tự:

```text
### Preconditions        ← DB setup — xem quy tắc bên dưới
### Steps           ← HTTP request cụ thể
### Expected Results     ← assert response + DB state
**Teardown:**             ← cleanup DB — bắt buộc, không được bỏ qua
**Fixtures / Test Data:** ← khai báo placeholders — xem quy tắc bên dưới
```

#### Quy tắc viết Preconditions

Preconditions phải mô tả **DB state cụ thể**, không được viết chung chung. Mỗi entity cần:

- Tên bảng + các cột cần set
- Giá trị hoặc placeholder (VD: `{pm_id}`, `{rc_id}`)
- Quan hệ FK giữa các bảng

✅ **Đúng:**

```text
- INSERT `users`: id=`{pm_id}`, role='pm', is_active=TRUE
- INSERT `project_assignments`: user_id=`{pm_id}`, project_id=`{p1_id}`, project_role='pm', is_active=TRUE
- INSERT `red_cards`: id=`{rc_id}`, user_id=`{emp_id}`, issued_by=`{pm_id}`, status='active', end_date >= CURRENT_DATE
```

❌ **Sai (quá chung chung):**

```text
- Tồn tại PM là PM của project P1
- Tồn tại Red Card active trong DB
```

#### Quy tắc viết Teardown

**Bắt buộc** — mỗi TC phải có section Teardown ngay sau Expected Results:

```text
**Teardown:**
- DELETE `red_cards` WHERE id = `{rc_id}`
- DELETE `project_assignments` WHERE user_id = `{pm_id}`
- DELETE `users` WHERE id IN (`{pm_id}`, `{emp_id}`)
```

- Xóa theo thứ tự FK (child trước, parent sau)
- Nếu nhiều TCs dùng chung fixture → ghi `(shared fixture — cleanup sau toàn bộ test suite)`

#### Quy tắc viết Expected Results — DB state sau write operation

Khi Expected Results có DB operation (INSERT/UPDATE/DELETE), **bắt buộc** mô tả từng column cụ thể — không được viết chung chung.

**INSERT** — liệt kê TẤT CẢ columns được ghi, kèm giá trị hoặc placeholder:

✅ **Đúng:**

```text
DB state sau request:
- `hybrid_exception_requests`: id=`{req_id}`, created_by=`{actor_id}`, request_type='monthly',
  start_month='2026-06-01', end_month='2026-08-01', reason=`{reason}`,
  status='pending', is_schedule_registered=FALSE, created_at≈NOW()
- `hybrid_exception_request_approvals` (2 rows):
  - row 1: request_id=`{req_id}`, reviewer_id=`{pm_id}`, reviewer_role='pm', status='pending', decision=NULL
  - row 2: request_id=`{req_id}`, reviewer_id=`{tm_id}`, reviewer_role='team_manager', status='pending', decision=NULL
```

❌ **Sai (quá chung chung):**

```text
- Record được tạo trong `hybrid_exception_requests`
- Approval records được INSERT cho PM và TM
```

**UPDATE** — chỉ rõ column nào thay đổi sang giá trị gì, column nào giữ nguyên (nếu quan trọng):

✅ **Đúng:**

```text
DB state sau request:
- `hybrid_exception_requests` WHERE id=`{req_id}`:
  - status: 'pending' → 'pending_director'  (thay đổi)
  - updated_at: ≈NOW()                       (thay đổi)
  - director_decision_by, director_decision_status: vẫn NULL (chưa đến bước)
```

❌ **Sai:**

```text
- Status của request được cập nhật
- Record được UPDATE trong bảng hybrid_exception_requests
```

**Quy tắc bổ sung:**

- Columns có giá trị computed/dynamic (timestamp, auto-increment ID): ghi `≈NOW()` hoặc `auto-generated`
- Columns NULL theo thiết kế khi chưa đến bước: ghi rõ `= NULL` — QC phải verify null, không được bỏ qua
- INSERT nhiều rows (bulk): liệt kê từng row riêng hoặc dùng pattern "_N rows, mỗi row có:_ ..."
- Thứ tự trong Expected Results: API Response trước → DB state sau (giống thứ tự QC thực thi verify)

#### Quy tắc viết Fixtures / Test Data

Section cuối mỗi TC khai báo tất cả placeholders dưới dạng bảng:

```text
**Fixtures / Test Data:**
| Placeholder | Table | Column(s) | Value / Note |
|---|---|---|---|
| `{pm_id}` | `users` | `id`, `role='pm'` | Auto-generated |
| `{p1_id}` | `projects` | `id`, `name='Project Alpha'` | Shared fixture |
| `{rc_id}` | `red_cards` | `id`, `status='active'` | TC-specific |
```

- `Auto-generated`: tạo mới trong pytest fixture
- `Shared fixture`: dùng chung với TCs khác, không tạo lại
- `TC-specific`: tạo và xóa trong scope TC này

##### See [references/examples.md](references/examples.md) for complete test case examples

## 5. Key Principles

1. **Integration Focus**: Test tích hợp ≥2 layers (API-Service-Database). Verify data flow, consistency, transactions, error handling, schema compliance.

2. **Data Flow Verification**: Check consistency across API response + Service behavior + Database state.

3. **Automation-ready**: Mỗi TC phải có đủ Teardown + Fixtures section. Preconditions phải ở dạng DB ops (table + columns + values) — không viết ngôn ngữ tự nhiên chung chung. Placeholders phải được khai báo đầy đủ trong Fixtures table để có thể implement thành pytest fixtures không cần đọc lại spec.

4. **Completeness**: Cover happy path, auth (401/403), validation (400), constraints, transactions, pagination, filter/sort, all spec scenarios.

   **Scope variations = separate TCs**: Nếu một role có nhiều cách qualify scope (ví dụ: TM qualify qua team scope HOẶC project scope), mỗi path phải là **1 test case riêng** — không gộp thành "verify scope UNION". Mỗi TC phải chứng minh **đúng một scope mechanism** hoạt động độc lập. Ví dụ: TC-002a (TM → nhân viên cùng team, không cùng project) và TC-002b (TM → nhân viên cùng project, không cùng team).

5. **No Hallucination**: Mark [PENDING] when unclear. Document API contract source.

6. **Clarity**: Test case tự giải thích, preconditions rõ ràng, expected result verify ở nhiều layers.

## 6. Common Pitfalls

### See [references/common-pitfalls.md](references/common-pitfalls.md) for full list including critical lessons learned

## 7. Next Steps

After completing IT-API test cases, suggest:

1. Execute test cases theo plan với real API endpoints và database
2. Report bugs found và link back to test case ID
3. Review test coverage với team
4. Verify data cleanup sau mỗi test để đảm bảo database state consistent
