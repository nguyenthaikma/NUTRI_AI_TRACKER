# TC → Test Code Mapping Rules

Quick-reference chuyển đổi từ manual IT test case structure → automated test code.

---

## IT_API Mapping (Pytest)

### TC Type → Function Name Suffix

| TC Type (Loại)              | Function name suffix          |
| --------------------------- | ----------------------------- |
| Happy Path                  | `_success`                    |
| Auth (no token)             | `_unauthorized`               |
| Auth (wrong role)           | `_forbidden`                  |
| Permission (data ownership) | `_no_permission_{scope}`      |
| Validation                  | `_validation_error`           |
| Business                    | `_business_rule_{error_code}` |
| Data Consistency            | `_data_consistency`           |

### TC Title → Descriptive Suffix

Translate Vietnamese TC title → English snake_case suffix:

| Vietnamese TC Title                 | English suffix               |
| ----------------------------------- | ---------------------------- |
| "PM tạo thành công"                 | `pm_create_success`          |
| "TM tạo thành công — thuộc team"    | `tm_create_success_team`     |
| "Không có token Authorization"      | `no_auth_token`              |
| "Token hết hạn"                     | `expired_token`              |
| "Role Employee cố tạo"              | `employee_role_forbidden`    |
| "Body thiếu `fieldName`"            | `missing_field_{field_name}` |
| "`field` sai kiểu"                  | `invalid_field_type`         |
| "Nhân viên không tồn tại"           | `employee_not_found`         |
| "Nhân viên ngoài scope"             | `employee_out_of_scope`      |
| "Không thuộc team/project của mình" | `no_permission_{scope}`      |
| "PM không quản lý employee này"     | `pm_no_permission_employee`  |
| "Đã tồn tại / trùng"                | `duplicate_{entity}`         |
| "Verify DB state"                   | `verify_db_state`            |

### Complete Function Name Pattern

```text
test_tc_{seq}_{descriptive_suffix}
```

**Seq format**: dùng số gốc từ TC ID, bao gồm cả letter suffix nếu có:

- TC-001 → `test_tc_001_...`
- TC-019b → `test_tc_019b_...` (giữ nguyên letter suffix, KHÔNG thêm underscore trước letter)
- TC-028c → `test_tc_028c_...`

Examples:

- `test_tc_001_pm_create_success`
- `test_tc_003_no_auth_token`
- `test_tc_007_missing_employee_id`
- `test_tc_015_duplicate_pending_red_card`
- `test_tc_019b_team_id_precedence_over_project_id`
- `test_tc_028c_expired_status_detail_view`

### TC Section → Code Section

| TC Section                             | Pytest Code                                                           |
| -------------------------------------- | --------------------------------------------------------------------- |
| **API Configuration** → Authentication | `headers={"Authorization": f"Bearer {token_fixture}"}`                |
| **API Configuration** → Request Body   | `json={"camelCaseField": value}` — **always camelCase**               |
| **API Configuration** → Endpoint       | `await client.post("/api/v1/{endpoint}", ...)`                        |
| **Expected Results** → HTTP Status     | `assert response.status_code == {status}`                             |
| **Expected Results** → Response field  | `assert response.json()["data"]["{camelField}"] == {value}`           |
| **Expected Results** → Error code      | `assert response.json()["error"]["code"] == "{ERROR_CODE}"`           |
| **Expected Results** → DB state        | `await db_session.refresh(obj)` + `assert obj.field == value`         |
| **Preconditions** → DB data            | pytest fixture params: `employee_in_scope`, `existing_red_card`, etc. |

### Fixture Naming Conventions

| Preconditions                              | Fixture Name                      |
| ------------------------------------------ | --------------------------------- |
| PM user authenticated                      | `pm_token: str`                   |
| TM user authenticated                      | `tm_token: str`                   |
| Employee user authenticated                | `employee_token: str`             |
| HR Admin authenticated                     | `hr_admin_token: str`             |
| Employee in PM's scope                     | `employee_in_scope: Employee`     |
| Employee NOT in scope                      | `employee_out_of_scope: Employee` |
| Entity already exists (for duplicate test) | `existing_{entity}: {Entity}`     |
| Deactivated entity                         | `deactivated_{entity}: {Entity}`  |

### Class Grouping

Group all TCs for one API endpoint into one class:

```python
class TestRcard001CreateRedCard:
    """RCARD-001: POST /api/v1/red-cards"""
    async def test_tc_001_pm_create_success(self, ...): ...
    async def test_tc_003_no_auth_token(self, ...): ...
```

---

## IT_FE Mapping (Vitest)

### TC Type → Test Pattern

| TC Type (Loại) | Test Pattern                                                                             |
| -------------- | ---------------------------------------------------------------------------------------- |
| UI Render      | `it('TC-ID: renders {component}')` → assert `getByTestId`/`getByRole`                    |
| API Mock→UI    | `it('TC-ID: shows ... when API returns ...')` → `server.use()` override + assert UI      |
| State→UI       | `it('TC-ID: updates ... when state changes')` → trigger action + assert UI change        |
| Validation     | `it('TC-ID: shows validation error for ...')` → submit invalid → assert error message    |
| Error State    | `it('TC-ID: displays error ... on API failure')` → mock error response → assert error UI |

### TC Section → Code Section

| TC Section                                                                                         | Vitest Code                                                                                                                                                                                                                                                                               |
| -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Mock Data Reference** → endpoint + response                                                      | MSW handler in `beforeEach` or `server.use()`                                                                                                                                                                                                                                             |
| **Preconditions** → component state                                                                | `render(<Component ...props />, { wrapper: createWrapper() })`                                                                                                                                                                                                                            |
| **Preconditions** → specific API mock                                                              | `server.use(http.{method}(...))` before render                                                                                                                                                                                                                                            |
| **Steps** → user clicks                                                                            | `await userEvent.click(screen.getByTestId('btn-id'))`                                                                                                                                                                                                                                     |
| **Steps** → user types                                                                             | `await userEvent.type(screen.getByTestId('input-id'), 'value')`                                                                                                                                                                                                                           |
| **Steps** → user selects                                                                           | `await userEvent.selectOptions(screen.getByTestId('select-id'), 'value')`                                                                                                                                                                                                                 |
| **Expected Results** → element visible                                                             | `expect(screen.getByTestId('el-id')).toBeInTheDocument()`                                                                                                                                                                                                                                 |
| **Expected Results** → element not visible                                                         | `expect(screen.queryByTestId('el-id')).not.toBeInTheDocument()`                                                                                                                                                                                                                           |
| **Expected Results** → text content                                                                | `expect(screen.getByTestId('el-id')).toHaveTextContent('text')`                                                                                                                                                                                                                           |
| **Expected Results** → API called                                                                  | `vi.fn()` on handler + `expect(mockFn).toHaveBeenCalledWith(...)`                                                                                                                                                                                                                         |
| **Expected Results** → async state                                                                 | `await waitFor(() => expect(...).toBeInTheDocument())`                                                                                                                                                                                                                                    |
| **Expected Results** → combined display (`·` / `—` / `/` nối nhiều field, hoặc "API field" có `+`) | `expect(screen.getByTestId('el')).toHaveTextContent('PM · Đã phê duyệt · pm.nguyen')` — verify FULL string, không verify fragment. Nếu source render nhiều elements riêng → verify từng element đầy đủ. **KHÔNG**: `toHaveTextContent('PM')` khi spec là `PM · Đã phê duyệt · pm.nguyen`. |
| **Expected Results** → image/selfie/photo (ảnh hiển thị, có `src` URL)                             | `expect(screen.getByTestId('el-selfie').querySelector('img')).toHaveAttribute('src', mockUrl)`                                                                                                                                                                                            |
| **Expected Results** → clickable image (link wrapper bao quanh `<img>`)                            | `expect(screen.getByTestId('el-selfie').tagName.toLowerCase()).toBe('a')` (nếu `<a>` là testid element) HOẶC `expect(screen.getByTestId('el-selfie').closest('a')).toHaveAttribute('href', mockUrl)` (nếu `<img>` là testid element)                                                      |
| **Expected Results** → image placeholder (dashed border, không có ảnh)                             | `expect(screen.getByTestId('el-selfie')).toBeInTheDocument()` + `expect(screen.getByTestId('el-selfie').querySelector('img')).toBeNull()`                                                                                                                                                 |

### IT Label Format

```typescript
it('IT-FE-US-{us-id}-{seq}: {concise description}', ...)
```

**Seq format**: giữ nguyên số gốc từ TC ID, bao gồm letter suffix nếu có (giống IT_API):

- TC-001 → `IT-FE-US-6.1-001`
- TC-028c → `IT-FE-US-6.7-028c`

Examples:

- `it('IT-FE-US-6.1-001: renders modal with employee search field')`
- `it('IT-FE-US-6.1-005: shows BIZ_014_003 error when duplicate API returns 409')`
- `it('IT-FE-US-6.1-010: disables submit button while API is loading')`
- `it('IT-FE-US-6.7-028c: renders expired status detail view')`

### MSW Setup Pattern

Default handler (happy path) → `beforeEach`:

```typescript
beforeEach(() => {
  server.use(
    http.get(`${env.API_BASE_URL}/api/v1/employees`, () =>
      HttpResponse.json(mockEmployeeListSuccess),
    ),
    http.post(`${env.API_BASE_URL}/api/v1/red-cards`, () =>
      HttpResponse.json(mockCreateSuccess, { status: 201 }),
    ),
  );
});
```

Error override → inside specific `it()`:

```typescript
it("IT-FE-US-6.1-005: shows error on duplicate", async () => {
  server.use(
    http.post(`${env.API_BASE_URL}/api/v1/red-cards`, () =>
      HttpResponse.json(mockDuplicateError, { status: 409 }),
    ),
  );
  // ... render and assert
});
```

---

## Common Patterns

### Preconditions: "Người dùng đã đăng nhập / đã authenticate"

**IT_API**: Pass `pm_token` / `tm_token` / `employee_token` fixture to test function params.  
**IT_FE**: Wrap with local `createWrapper()` (I18nextProvider + QueryClientProvider) — auth state via MSW mock for auth endpoint.

### Expected Results: "DB record được tạo với các fields..."

**IT_API**:

```python
# After asserting HTTP response, verify DB:
result = await db_session.execute(
    select(RedCard).where(RedCard.id == data["id"])
)
record = result.scalar_one()
assert record.reason == "Vi phạm bảo mật..."
assert record.status == "pending"
```

### Expected Results: "Toast notification hiển thị"

**IT_FE**:

```typescript
await waitFor(() => {
  expect(screen.getByTestId("toast-success")).toBeInTheDocument();
  // or: expect(screen.getByRole('alert')).toHaveTextContent(/success/i);
});
```

### Expected Results: "Form được reset / Modal đóng"

**IT_FE**:

```typescript
await waitFor(() => {
  expect(screen.queryByTestId("modal-id")).not.toBeInTheDocument();
});
```
