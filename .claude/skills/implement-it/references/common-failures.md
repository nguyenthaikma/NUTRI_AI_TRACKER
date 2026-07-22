# Common Failures — implement-it

Tra cứu nhanh khi test code sinh ra bị fail. Organized theo error message pattern.

---

## IT_FE — Vitest Failures

---

### F-FE-001: `TestingLibraryElementError: Unable to find an element by: [data-testid="xxx"]`

**Nguyên nhân**: `data-testid` không tồn tại trong component, hoặc testid bị đặt tên khác.

**Fix**:

```bash
# Tìm testid thực tế trong component
grep -r 'data-testid' frontend/src/features/{feature}/
```

- Nếu testid khác → sửa trong test
- Nếu component chưa có testid nào cho element đó → dùng `getByRole` hoặc `getByText` thay thế, thêm comment `// TODO: add data-testid="{suggested-name}" to component`

---

### F-FE-002: `Error: No handlers found for request: {METHOD} {URL}`

**Nguyên nhân**: MSW không có handler match URL này.

**Check list**:

1. Handler có dùng `env.API_BASE_URL` không? (`${env.API_BASE_URL}/api/v1/...`)
2. Handler đã được export từ handler file chưa?
3. Handler file đã được import vào barrel (`handlers.ts` hoặc `handlers/index.ts`) chưa?
4. `server` trong test setup có load handlers không?

**Fix điển hình**:

```typescript
// SAI — hardcode URL
http.post('http://localhost:8000/api/v1/red-cards', ...)

// ĐÚNG — dùng env
http.post(`${env.API_BASE_URL}/api/v1/red-cards`, ...)
```

---

### F-FE-003: `waitFor` timeout — `Timed out in waitFor after 1000ms`

**Nguyên nhân**: Async state không được update trong 1000ms.

**Check list**:

1. Action (`userEvent.click`) có `await` không?
2. Assertion có được wrap trong `waitFor` không?
3. MSW handler có trả về response không?

**Fix**:

```typescript
// SAI
userEvent.click(screen.getByTestId("submit-btn"));
expect(screen.getByTestId("toast-success")).toBeInTheDocument();

// ĐÚNG
await userEvent.click(screen.getByTestId("submit-btn"));
await waitFor(() => {
  expect(screen.getByTestId("toast-success")).toBeInTheDocument();
});
```

---

### F-FE-004: `Cannot read properties of undefined (reading 'xxx')`

**Nguyên nhân**: Component render thiếu required props, hoặc thiếu context provider.

**Fix**:

1. Đọc component source: kiểm tra required props
2. Thêm props khi render: `render(<Component requiredProp={value} />, ...)`
3. Đảm bảo dùng local `createWrapper()` làm wrapper (định nghĩa trong cùng file test)

---

### F-FE-005: `TypeError: Cannot read properties of null` khi query

**Nguyên nhân**: Dùng `getBy` thay vì `queryBy` cho assertion "element không tồn tại".

**Fix**:

```typescript
// SAI — getBy throws khi không tìm thấy
expect(screen.getByTestId("error-msg")).not.toBeInTheDocument();

// ĐÚNG — queryBy trả về null khi không tìm thấy
expect(screen.queryByTestId("error-msg")).not.toBeInTheDocument();
```

---

### F-FE-006: Import/Module not found

**Nguyên nhân**: Import path sai.

**Fix**:

```bash
# Tìm đúng path
find frontend/src -name "ComponentName.tsx"
# Hoặc dùng Glob tool
```

- Kiểm tra alias: project dùng `@/` cho `src/` → `import { X } from '@/features/...'`

---

### F-FE-007: `server is not defined`

**Nguyên nhân**: Thiếu import `server` từ MSW setup.

**Fix**: Thêm vào đầu test file:

```typescript
import { server } from "@/mocks/server";
```

---

## IT_API — Pytest Failures

---

### F-API-001: `fixture 'xxx_token' not found`

**Nguyên nhân**: Fixture chưa được định nghĩa trong `conftest.py`.

**Fix**: Thêm fixture vào `backend/tests/conftest.py`:

```python
@pytest_asyncio.fixture
async def pm_token(pm_user: Employee) -> str:
    """JWT token for PM role user."""
    return create_access_token({"sub": str(pm_user.id), "role": "pm"})
```

Kiểm tra fixture nào đã có bằng:

```bash
grep -n "def pm_token\|def tm_token\|def employee_token" backend/tests/conftest.py
```

---

### F-API-002: `sqlalchemy.exc.IntegrityError: violates foreign key constraint`

**Nguyên nhân**: Fixture tạo entity nhưng FK parent chưa tồn tại.

**Fix**: Tạo parent trước trong fixture chain:

```python
# SAI — tạo Employee mà không có Department/Project
@pytest_asyncio.fixture
async def employee_in_scope(db_session: AsyncSession) -> Employee:
    employee = Employee(project_id=999)  # project 999 không tồn tại!

# ĐÚNG — dùng fixture chain
@pytest_asyncio.fixture
async def employee_in_scope(db_session: AsyncSession, pm_project: Project) -> Employee:
    employee = Employee(project_id=pm_project.id)  # FK hợp lệ
```

---

### F-API-003: `AssertionError: assert {actual_status} == {expected_status}`

**Nguyên nhân phổ biến**:

- **`assert 422 == 201`**: Request body sai format (validation error)
- **`assert 400 == 201`**: Business rule bị vi phạm (entity state không đúng)
- **`assert 403 == 401`**: Token fixture dùng sai role

**Diagnose**: In response body để xem error:

```python
print(response.json())  # Thêm tạm để debug
assert response.status_code == 201
```

**Fix 422**: Kiểm tra camelCase trong payload — `employeeId` không phải `employee_id`.

**Fix 400 (business rule)**: Kiểm tra precondition fixture — entity có đúng state không?

```python
# Ví dụ: test "employee not hybrid" nhưng fixture lại set is_hybrid=True
employee = Employee(is_hybrid=False)  # phải match precondition trong TC
```

---

### F-API-004: `KeyError: 'employee_id'` trong assertion

**Nguyên nhân**: JSON response dùng camelCase nhưng assertion dùng snake_case.

**Fix**:

```python
# SAI
assert data["employee_id"] == 42

# ĐÚNG — API trả về camelCase
assert data["employeeId"] == 42
```

---

### F-API-005: `sqlalchemy.exc.NoResultFound` / `scalar_one()` raises

**Nguyên nhân**: Query DB nhưng record không tồn tại — POST thực ra đã fail.

**Diagnose**: Kiểm tra `response.status_code` trước khi query DB:

```python
assert response.status_code == 201  # phải pass trước
data = response.json()["data"]
# Chỉ query DB sau khi chắc chắn record đã được tạo
result = await db_session.execute(select(RedCard).where(RedCard.id == data["id"]))
```

---

### F-API-006: `assert 401 == 403` hoặc ngược lại

**Nguyên nhân**: Nhầm lẫn giữa 401 (unauthenticated) và 403 (authenticated nhưng unauthorized).

**Fix**:

- `401` → gửi request **không có** Authorization header
- `403` → gửi request **có** Authorization header với **sai role**

```python
# TC auth no token → 401: không có header
response = await client.post("/api/v1/red-cards", json=payload)

# TC auth wrong role → 403: có header, sai role
response = await client.post(
    "/api/v1/red-cards",
    json=payload,
    headers={"Authorization": f"Bearer {employee_token}"},  # employee không có quyền
)
```

---

### F-API-007: `assert response.json()["error"]["code"] == "BIZ_014_001"` fails

**Nguyên nhân**: Error code trong response khác với TC.

**Diagnose**: In toàn bộ response:

```python
print(response.status_code, response.json())
```

Có thể test hit sai error (ví dụ: 422 validation thay vì 404 business). Kiểm tra fixture setup — entity ID có tồn tại không?

---

### G-API-001: Source raise đúng HTTP status nhưng sai error code string — Phase 2.5 bỏ sót

**Triệu chứng**: Test pass (hoặc không được viết), nhưng source trả `BIZ_014_009` trong khi TC Expected Results ghi `VAL_000_001`.

**Nguồn gốc**: Phase 2.5 Dạng C audit chỉ check HTTP status, không compare exact error code string. Đặc biệt xảy ra khi test untraced (không có TC ID) đang pass với assertion sai.

**Ví dụ thực tế (RCARD-003-TC-010)**:

```python
# Test untraced — không trace được về TC-010
async def test_get_detail_project_no_user_id_400(...):
    """400 when project card missing userId (BIZ_014_009)."""
    # Source thực tế raise BIZ_014_009
    # TC-010 Expected Results: VAL_000_001
    # → Test pass nhưng assert sai code — bug không bị phát hiện
    assert resp.json()["error"]["code"] == BIZ_RED_CARD_USER_REQUIRED  # "BIZ_014_009"
```

**Cách detect**:

```bash
# 1. Lấy expected code từ TC Expected Results
# TC-010: "code": "VAL_000_001"

# 2. Grep source tìm constant tương ứng với case đó
grep -n "card_type == RedCardType.PROJECT and user_id is None" backend/app/services/red_card_service.py
# → Đọc code raise ngay sau đó → so sánh với "VAL_000_001"

# 3. Grep constant đang được dùng để confirm giá trị string
grep -n "BIZ_RED_CARD_USER_REQUIRED\s*=" backend/app/core/error_codes.py
# → Thấy = "BIZ_014_009" → mismatch với "VAL_000_001"
```

**Fix**:

1. Source service: đổi `code=BIZ_RED_CARD_USER_REQUIRED` → `code=VAL_INVALID_INPUT`
2. Existing test: đổi assertion + docstring để dùng `VAL_INVALID_INPUT`
3. Remove unused constant import nếu không còn dùng ở chỗ nào khác

**Phòng ngừa**: Phase 2.5 Dạng C BẮT BUỘC grep constant value, không chỉ check status code. Với mọi untraced test có keyword `400`/`422`/`BIZ_`/`VAL_`, phải so assertion với TC Expected Results.

---

### G-FE-004: Phase 2.5 phát hiện mismatch nhưng ghi ⚠️ note rồi tiếp tục — "Tests verify what source actually renders"

**Triệu chứng**: Test được implement và pass, nhưng có comment trong file:

```typescript
// ⚠️ Phase 2.5 notes:
//   - TC mock uses approvedBy.accountName; source renders approvedBy.fullName → tests use fullName
//   - Tests verify what source actually renders
```

**Nguồn gốc**: Phase 2.5 Dạng B **đã phát hiện** mismatch `accountName` vs `fullName`, nhưng thay vì raise blocker, skill ghi ⚠️ comment và viết test verify source behavior (sai spec). Bug tồn tại ẩn — test pass nhưng source sai.

**Ví dụ thực tế (US-6.6 TC-008)**:

```typescript
// TC-008 Expected Results (TC doc):
// | Người duyệt | data.approvalFlow.director.approvedBy.accountName | "pham.duc" | pham.duc |

// Source render (sai):
actorName={director.approvedBy?.fullName}  // fullName thay vì accountName

// Test được viết (sai — verify source, không verify spec):
expect(step2).toHaveTextContent('Pham Van Duc');  // fullName value, không phải "pham.duc"
```

**Quy tắc cứng**: Comment "Tests verify what source actually renders" = **prohibited pattern**.

- Khi viết câu này → DỪNG NGAY
- Raise blocker theo format Phase 2.5: `⚠️ Source-Spec Mismatch — TC-{ID} (Dạng B)`
- Chờ user confirm → sau đó fix source → viết test đúng spec

**Cách detect khi review**: Grep file test tìm comment "verify what source":

```bash
grep -rn "verify what source\|Tests verify" frontend/src/ backend/tests/
```

Bất kỳ hit nào = unresolved blocker cần xử lý ngay.

---

### F-API-008: Test pass nhưng assertion sai (false positive)

**Nguyên nhân**: Assertion quá lỏng — chỉ check status code, không check response body.

**Fix**: Luôn assert cả status code VÀ response body:

```python
assert response.status_code == 201
data = response.json()["data"]
assert data["status"] == "pending"      # check field value
assert data["cardType"] == "individual" # check business data
assert "id" in data                     # check required fields present
```

---

## Phase 2.5 Audit Anti-patterns

---

### Dạng B — Field-level UI mapping anti-patterns

#### Anti-pattern B-1: Positional spec — Icon trong container riêng (US-8.7 IT-FE-003)

Spec: "icon đồng hồ vàng hiển thị **cạnh** giờ ra" → source render icon trong `<td>` riêng cột "Status", không trong `<td>` chứa giờ.

Phase 2.5 chỉ grep thấy `renderExcuseIcon` tồn tại → ✅ (sai). Phải kiểm tra `renderExcuseIcon` được gọi **trong** cùng `<td>` với `formatTime`.

**Grep pattern để bắt lỗi**:

```bash
# Tìm JSX block render element B (giờ) → đọc toàn bộ <td> đó
grep -n "formatTime\|checkout-at\|checkin-at" frontend/src/features/{feature}/components/{Component}.tsx
# Sau đó đọc toàn bộ <td> tương ứng → kiểm tra renderExcuseIcon có nằm trong cùng <td> không
```

---

#### Anti-pattern B-2: Bỏ qua rows ảnh selfie vì "không có text" (US-8.7)

Row "Ảnh selfie hiển thị" không có text content nhưng vẫn là mandatory assertion. Bỏ qua → bug lọt qua TDD.

Phải grep source: `grep -n "<img\|selfieUrl\|src=" {component_file}` tại vùng code render block tương ứng. Nếu source không render `<img>` → **mismatch Dạng B**.

---

#### Anti-pattern B-3: Combined display — Grep thấy 1 field → đánh ✅ cả dòng (US-8.7 IT-FE-015)

TC expects `PM · Đã phê duyệt · pm.nguyen` (3 fields: `reviewerRole + status + reviewer.accountName`). Grep thấy `approval.reviewerRole` → đánh ✅ toàn dòng. Bỏ sót `approval.status` và `approval.reviewer.accountName`. Source chỉ hiển thị `PM`.

**Fix**: Grep TỪNG field riêng lẻ:

```bash
grep -n "approval.reviewerRole" {source_file}   # ✅ hoặc ❌
grep -n "approval.status" {source_file}          # ✅ hoặc ❌
grep -n "approval.reviewer.accountName" {source_file}  # ✅ hoặc ❌
```

Tất cả fields phải có mặt trong cùng render block.

---

#### Anti-pattern B-4: Derive expected từ source formatter thay vì TC literal (US-8.7 IT-FE-014)

TC table row: `| Ngày | workDate | "2026-03-02" | T2 02/03/2026 |`. Skill đọc source `formatDate()` → `DD/MM/YYYY` → gen assertion `'02/03/2026'` thay vì raise mismatch cho literal `'T2 02/03/2026'`. Bug tồn tại và test pass sai.

**Fix**: Lấy literal string từ cột "Hiển thị" làm expected value. Trace qua formatter → nếu trả về khác literal → mismatch Dạng B, không phải "assertion đúng".

---

### Dạng C — Validation/error code anti-patterns

#### Anti-pattern C-1: Audit dừng ở HTTP status, bỏ sót error code (RCARD-003-TC-010/TC-011)

- TC Expected: `400 VAL_000_001`
- Source raises: `AppError(code=BIZ_RED_CARD_USER_REQUIRED, status_code=400)` → `"BIZ_014_009"`
- Phase 2.5 dừng ở status 400 → ✅ (sai)

**Fix**: Grep constant value để confirm string thực tế:

```bash
grep -n "BIZ_RED_CARD_USER_REQUIRED\s*=" backend/app/core/error_codes.py
# → Thấy = "BIZ_014_009" → mismatch với "VAL_000_001"
```

Cả HTTP status **và** error code string đều phải khớp.

---

### Mock Data Alignment anti-patterns

#### Anti-pattern M-1: Mock overclaims API — backend không populate field (US-8.7)

Mock có `checkoutViolation.excuseStatus: "pending"` đúng TC spec, nhưng backend JOIN query dùng `ExcuseRequest.id == Violation.excuse_request_id` với `excuse_request_id` chưa bao giờ được populate → API thật luôn trả `excuseStatus: null`. Test dùng mock pass, màn hình thực tế không show icon.

**Fix**: Khi mock có field non-null, trace thêm: field này được populate từ đâu trong backend?

```bash
grep -n "excuse_request_id\|excuseStatus" backend/app/services/{entity}_service.py
grep -n "excuse_request_id\|excuseStatus" backend/app/repositories/{entity}_repository.py
```

Nếu backend không populate field đó → blocker backend bug, dù mock đúng TC spec.

---

## Phase 3.5 — Existing Test Audit anti-patterns

### Anti-pattern 3.5-1: Untraced test assert sai error code (RCARD-003)

```python
# Test untraced, không có TC ID, đang pass:
async def test_get_detail_project_no_user_id_400(...):
    """400 when project card missing userId (BIZ_014_009)."""
    assert resp.json()["error"]["code"] == BIZ_RED_CARD_USER_REQUIRED  # "BIZ_014_009"
```

TC-010 Expected Results nói `VAL_000_001`. Test pass nhưng assert sai code. Phase 3.5 không bắt được vì test untraced → không compare với TC.

**Fix quy trình**: Với mỗi untraced test có keyword `error`/`400`/`403`/`422`/validation, grep TC file tìm TC có same scenario → nếu tìm được → so sánh assertion với TC Expected Results → nếu mismatch → blocker Dạng C + rewrite test.

```bash
grep -n "no_user_id\|missing.*user\|user.*required" test/testcase/IT/IT_API/{tc_file}.md
```

---

## IT_FE — Lỗi sinh test sai theo spec (Generation Errors)

Những lỗi này xảy ra khi **test không fail ngay** nhưng đang kiểm tra sai behavior. Phát hiện qua code review hoặc spec audit.

---

### G-FE-001: Dùng mock data ID có sẵn thay vì ID theo spec

**Triệu chứng**: TC spec yêu cầu chọn item cụ thể ("Backend" id=5, "Mobile Banking App" id=3) nhưng test dùng `option-1` (ID từ global mock handler).

**Ví dụ sai**:

```typescript
// TC spec: chọn team "Backend" (id=5)
await userEvent.click(screen.getByTestId("red-card-filter-team-option-1")); // SAI — dùng id=1 từ global mock
await waitFor(() => expect(lastUrl).toContain("teamId=")); // SAI — không verify id cụ thể
```

**Fix**:

```typescript
// 1. Override lookup mock với data đúng theo spec
server.use(
  http.get(`${env.API_BASE_URL}/lookups/teams`, () =>
    HttpResponse.json({
      data: { items: [{ id: 5, name: "Backend", code: "BE" }] },
      message: "Success",
    }),
  ),
);

// 2. Click đúng option ID theo spec
await userEvent.click(screen.getByTestId("red-card-filter-team-option-5"));

// 3. Assert ID cụ thể, không assert chỉ key tồn tại
await waitFor(() => expect(lastUrl).toContain("teamId=5"));
```

**Quy tắc**: Khi TC spec nêu item name + id cụ thể → **luôn override lookup mock** để trả về đúng item đó, **không reuse global handler**.

---

### G-FE-002: Implement precondition thay vì hành vi đầy đủ của TC

**Triệu chứng**: TC yêu cầu click action + assert API call, nhưng test chỉ assert component render (dừng ở precondition).

**Ví dụ sai**:

```typescript
// TC-021: "Click page 2 → API called with page=2"
it("IT-FE-6.7-021: pagination ...", async () => {
  renderPage();
  await waitFor(() => {
    expect(screen.getByTestId("data-table-pagination")).toBeInTheDocument(); // SAI — chỉ check render
  });
});
```

**Fix**: Implement đầy đủ tất cả bước trong TC Steps + Expected Results:

```typescript
it("IT-FE-6.7-021: clicking page 2 calls API with page=2", async () => {
  let lastUrl: string | null = null;
  server.use(
    http.get(`${env.API_BASE_URL}/red-cards`, ({ request }) => {
      lastUrl = request.url;
      return HttpResponse.json(mockWithTotalPages2);
    }),
  );

  renderPage();

  // Step: click page 2
  await waitFor(() =>
    expect(screen.getByTestId("pagination-page-2")).toBeInTheDocument(),
  );
  await userEvent.click(screen.getByTestId("pagination-page-2"));

  // Expected: API called with page=2
  await waitFor(() => expect(lastUrl).toContain("page=2"));
});
```

**Quy tắc**: Đọc hết **Steps** + **Expected Results** trong TC trước khi viết test. Mỗi step trong TC → ít nhất một action trong test. Mỗi expected result → ít nhất một assertion.

---

### G-FE-003: Check sai element (đúng testid, sai context)

**Triệu chứng**: TC nói về element A (ví dụ: tab badge trong navigation), nhưng test check element B (ví dụ: status badge trong list item) vì B có sẵn testid và màu khớp.

**Ví dụ sai**:

```typescript
// TC-037: "Tab 'Rejected' badge style — nền đỏ nhạt" (tab navigation)
// Test sai — check list item badge thay vì tab badge:
const rejectedBadge = screen.getByTestId("red-card-status-badge-rejected");
expect(rejectedBadge.className).toContain("#FFE4E6"); // SAI element
```

**Fix**:

1. Đọc kỹ TC context ("Tab navigation" hay "list item"?)
2. Tìm đúng element trong source code — nếu chưa có testid → **thêm testid vào source**
3. Nếu source code chưa có behavior → **sửa source code trước**, rồi viết test

```typescript
// ĐÚNG — check tab badge trong navigation
const tabBadge = screen.getByTestId("red-card-tab-badge-rejected");
expect(tabBadge.className).toContain("bg-[#FFE4E6]");
expect(tabBadge.className).toContain("text-[#EC003F]");
```

**Quy tắc**: Trước khi viết assertion về UI element, xác định rõ **element nào trong layout** TC đang nói đến. Nếu 2 element có cùng màu → đọc lại TC title/context để phân biệt.

---

## Khi test đúng, code sai — Decision Tree

> **Nguyên tắc**: Test đúng (match TC spec) nhưng fail nghĩa là **code có vấn đề**. Không sửa test để pass. Phân loại trước khi quyết định xử lý.

### Bước 1: Xác nhận test thực sự đúng

Đọc lại:

1. TC Expected Results trong markdown file
2. US spec (`docs/spec/US-spec/{US-id}_spec.md`) hoặc API spec
3. Test code đã viết

Nếu cả 3 nhất quán → test đúng, vấn đề ở code.

---

### Bước 2: Phân loại vấn đề ở code

#### Loại A — Bug nhỏ, khu trú trong 1-2 files

Ví dụ: service không trim whitespace, response thiếu một field, error code sai, validation rule sai.

→ **Hành động: Fix trực tiếp, không cần skill mới.**

1. Đọc failing test → xác định behavior bị thiếu/sai
2. Đọc source file liên quan
3. `Edit` trực tiếp dòng code sai
4. Chạy lại test ngay sau khi sửa

```python
# Ví dụ: service không trim reason → sửa service
async def create_red_card(self, payload: RedCardCreate) -> RedCard:
    payload.reason = payload.reason.strip()  # fix: trim whitespace
    ...
```

Sau khi sửa → chạy lại **toàn bộ** test suite (không chỉ test đang fix) để đảm bảo không regression.

---

## Loại A' — Feature chưa implement, cần implement mới để test pass

> **CHÚ Ý**: Loại A' chỉ áp dụng trong **post-source mode**. Trong pre-source mode (TDD RED state), test fail vì source chưa có là **EXPECTED** — không phải bug, không log bug, không skip TC. Đây là kết quả đúng của TDD: tests đã generate xong, source sẽ được implement sau.

Ví dụ: toàn bộ business logic một rule chưa có, endpoint chưa có, component chưa có.

→ **Hành động: Dùng skill implement có sẵn.**

| Fix ở đâu                       | Skill cần dùng                     |
| ------------------------------- | ---------------------------------- |
| Backend (service/router/entity) | `/api-layer {feature_name}`        |
| Frontend (component/hook/page)  | `/frontend-feature {feature_name}` |

Khi invoke skill, truyền context cụ thể:

```text
/api-layer red-card
Context: implement business rule BIZ_014_004 — reason must not be empty/whitespace-only.
Test đang fail: test_tc_017_empty_reason (RCARD-001-TC-017)
Expected: POST returns 400 BIZ_014_004 when reason is ""
```

Sau khi implement → quay lại `implement-it` workflow, bỏ SKIP (nếu có), chạy lại test.

---

### Loại B — Feature chưa được implement (out of scope / planned for later)

> **CHÚ Ý**: Loại B chỉ áp dụng trong **post-source mode** — khi source code ĐÃ TỒN TẠI nhưng thiếu logic cụ thể (ví dụ: service file có nhưng business rule chưa được implement). Trong **pre-source mode** (TDD RED state), toàn bộ tests FAIL vì source chưa tồn tại — đây là RED state đúng, KHÔNG log bug, KHÔNG skip TC.

Ví dụ (post-source): TC test một business rule nhưng service đã có mà chưa implement rule đó.

→ **Hành động: Log bug + SKIP TC.**

1. Log bug dùng skill `log-bug`:

```text
/log-bug
Title: [US-X.X] {feature}: {behavior} không được implement
Severity: Medium
Steps: {TC ID} — run test → fail
Expected: {TC Expected Results}
Actual: {what actually happens}
```

1. Comment SKIP trong test:

```python
@pytest.mark.skip(reason="BUG-XXX: service does not trim whitespace — logged as bug")
async def test_tc_021_reason_trimmed_in_db(self, ...) -> None:
    ...
```

Hoặc IT_FE:

```typescript
it.skip('IT-FE-US-6.1-021: ... (BUG-XXX: component does not reset after close)', () => {
  ...
});
```

1. Báo trong Phase 8 report với bug ID.

---

#### Loại C — Hành vi thay đổi so với spec (spec drift)

Source code đã implement nhưng khác với TC spec. Có thể spec đã outdated hoặc dev implement khác ý định.

→ **Hành động: Không tự quyết — STOP và báo cho reviewer.**

```text
⚠️ BLOCKER: TC {ID} fail nhưng source code đã implement behavior khác.
TC expects: {expected theo TC}
Code does: {actual behavior}
Spec file: {path}

Cần clarify: TC/spec có sai không, hay source code cần sửa?
Không tiếp tục implement TC này cho đến khi có confirmation.
```

---

### Tóm tắt decision

```text
Test fail & test đúng
    ├── Bug nhỏ, rõ nguyên nhân  → Sửa source code → chạy lại
    ├── Feature chưa implement   → Log bug → SKIP với bug ID
    └── Behavior khác spec       → STOP → báo reviewer
```

---

## Khi nào SKIP một TC?

Chỉ SKIP khi:

1. **Feature chưa implement** (Loại B trên): SKIP + log bug với ID
2. **TC không testable tự động**: browser OAuth flow, file system access thực, external service không mockable — ghi chú trong report

**KHÔNG SKIP** vì:

- Test khó viết → viết khó cũng phải viết
- Không hiểu component → đọc source code
- Assert chưa biết đúng không → đọc TC Expected Results
