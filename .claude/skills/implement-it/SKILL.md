---
name: implement-it
description: Sinh automated test code từ IT test case markdown files. Hỗ trợ IT_FE (Vitest) và IT_API (Pytest). Use when: (1) user nói "implement IT", "sinh test code", "generate test"; (2) user cung cấp US ID hoặc API ID có IT test case; (3) sau khi design-it-fe hoặc design-it-api hoàn thành và cần automated code. Trigger: /implement-it {US-X.X | API-ID} — e.g., /implement-it US-6.1 hoặc /implement-it RCARD-001
---

# implement-it

## Reference Files

Read these before executing the workflow:

- `.claude/skills/implement-it/references/tc-to-code-mapping.md` — Quy tắc map TC structure → test function
- `.claude/skills/implement-it/references/it-fe-code-patterns.md` — Vitest patterns cho IT_FE
- `.claude/skills/implement-it/references/it-api-code-patterns.md` — Pytest patterns cho IT_API
- `.claude/rules/content-conventions.md` — Coding conventions
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint

### Skill-Specific References (khi cần chi tiết)

- `.claude/skills/implement-it/references/common-failures.md` — Diagnostic table khi tests fail (tra cứu trước khi debug)
- `.claude/skills/frontend-quality/references/vitest-msw-patterns.md` — MSW handler patterns, test utilities
- `.claude/skills/backend-quality/references/pytest-async-patterns.md` — Async pytest patterns, fixtures

## 1. Overview

Đọc manual IT test case markdown files → sinh automated test code trực tiếp map từng TC → test function. Mỗi TC ID trong Coverage Summary phải có **ít nhất một** test function tương ứng trong output code.

**Quan trọng — skill có 2 trách nhiệm, KHÔNG chỉ sinh test**:

1. **Audit**: Đối chiếu TC Expected Results ↔ source code ↔ existing tests. Phát hiện (a) source code SAI business rule, (b) existing tests đang verify logic SAI.
2. **Implement**: Sinh test code mới cho TC chưa cover, fix test cũ verify sai, fix source code SAI.

Không bao giờ được SKIP một TC chỉ vì source code sai — phải BÁO CÁO blocker hoặc FIX (với confirm của user nếu scope thay đổi source).

### Input formats

- `US-6.1` → tìm `test/testcase/IT/IT_FE/IT-US-6.1.md` → sinh Vitest tests
- `RCARD-001` → tìm `test/testcase/IT/IT_API/IT-api-{keyword}*.md` → sinh Pytest tests
- Đường dẫn file trực tiếp: `test/testcase/IT/IT_FE/IT-US-6.1.md`

#### Auto-detect logic

- File nằm trong `IT_FE/` → **IT_FE mode** → Vitest
- File nằm trong `IT_API/` → **IT_API mode** → Pytest

## 2. Usage

### Standalone

```text
/implement-it US-6.1
/implement-it RCARD-001
/implement-it test/testcase/IT/IT_API/IT-api-red-card-create.md
/implement-it RCARD-002 --fix-source   # cho phép skill fix source code khi Phase 2.5 phát hiện bug
```

#### Flags

- `--fix-source`: Khi Phase 2.5 phát hiện source-spec mismatch, skill được phép tự fix source code (vẫn phải báo cáo trong output). Không có flag → chỉ báo blocker, chờ user confirm.
- `--audit-only`: Chỉ chạy Phase 1, 2, 2.5, 3.5 — không sinh test, không fix. Dùng để kiểm tra sơ bộ trước khi implement.

**From `execute` command** (task type IT-FE hoặc IT-API):

```text
Read `.claude/skills/implement-it/SKILL.md` and follow the workflow.
Input: US ID hoặc API ID
```

## 3. Tools

| Tool                                | Purpose                                              |
| ----------------------------------- | ---------------------------------------------------- |
| `Glob`                              | Tìm test case file theo US ID hoặc API ID            |
| `Read`                              | Đọc test case markdown và source code files          |
| `Write`                             | Tạo test files mới                                   |
| `Edit`                              | Append vào test files hiện có hoặc update MSW barrel |
| `Bash`                              | Chạy tests để verify                                 |
| `Grep`                              | Tìm existing test functions, fixtures, imports       |
| `mcp__context7__resolve-library-id` | Resolve library name → context7 ID                   |
| `mcp__context7__query-docs`         | Fetch up-to-date library docs                        |

## 4. Workflow

### Phase 0 — Fetch Library Docs (Context7)

Fetch docs nếu cần:

#### IT_FE mode

```text
mcp__context7__resolve-library-id: "vitest"
mcp__context7__query-docs: "vi.fn mocking userEvent waitFor"

mcp__context7__resolve-library-id: "msw"
mcp__context7__query-docs: "http handler server.use override"
```

##### IT_API mode

```text
mcp__context7__resolve-library-id: "pytest-asyncio"
mcp__context7__query-docs: "asyncio_mode fixtures async"
```

> Skip nếu patterns đã có trong reference files và không có gì mới.

---

### Phase 0.5 — Detect Mode (TDD vs Post-Source)

Kiểm tra source code đã tồn tại chưa để chọn execution mode:

**IT_API mode** — kiểm tra endpoint cụ thể trong source:

```bash
# Bước 1: Glob service file
# Glob: backend/app/services/{entity}_service.py
# Bước 2: Nếu file tồn tại → Grep tìm method/route cụ thể
# Grep: "async def create|async def get|async def update|async def delete" trong service file
# Bước 3: Nếu service file KHÔNG tồn tại HOẶC method cụ thể cho TC chưa có → pre-source
```

**IT_FE mode** — kiểm tra component file cụ thể (không chỉ directory):

```bash
# Bước 1: Xác định component name từ TC header (e.g., "RedCardDetailPanel")
# Bước 2: Glob tìm file cụ thể: frontend/src/features/{feature}/components/{Component}.tsx
#          HOẶC page cụ thể: frontend/src/features/{feature}/pages/{Page}.tsx
# Bước 3: Nếu file component/page cụ thể KHÔNG tồn tại → pre-source
#          Nếu file tồn tại → post-source
```

> **Anti-pattern**: Chỉ check `frontend/src/features/{feature}/components/*.tsx` (directory level) → trả về true vì có component KHÁC trong cùng feature → detect sai post-source cho component chưa tồn tại.

## Kết quả

### --audit-only mode

Phase 1, 2, 2.5, 3.5 → Skip Phase 4-7 → Phase 8 audit-only report. Dùng để kiểm tra source-spec alignment trước khi generate code.

#### Pre-source mode (source CHƯA tồn tại — TDD)

- **Phase 2 chỉ đọc spec files**: API spec (`docs/api/`), US spec (`docs/spec/`), DB schema — enrichment context, không đọc source chưa tồn tại
- **Skip** Phase 2 source reading, Phase 2.5, Phase 3.5, Phase 7 (tests sẽ FAIL = RED state đúng TDD)
- Generate tests từ TC markdown + spec files
- IT_FE: dùng naming convention `{feature}-{element}-{purpose}` (xem `it-fe-code-patterns.md` § Pre-source Mode) + ghi `// TODO: component must implement this data-testid`
- Phase 8 report: `🔴 TDD Red State — {N} tests generated, all expected to FAIL until source is implemented`

#### Post-source mode (source ĐÃ tồn tại)

Chạy đầy đủ Phase 2, 2.5, 3.5. Đây là validation run: kiểm tra source có match spec không.

---

### Phase 1 — Locate & Parse Test Case File

1. **Locate file:**
   - Input là US ID (e.g., `US-6.1`): `Glob("test/testcase/IT/IT_FE/IT-US-6.1.md")`
   - Input là API ID (e.g., `RCARD-001`): `Glob("test/testcase/IT/IT_API/IT-api-*.md")` → filter file có chứa `RCARD-001`
   - Nếu tìm thấy cả IT_FE và IT_API: **sinh cả hai** (chạy IT_API trước vì API tests không phụ thuộc FE, sau đó IT_FE). Nếu IT_API fail/blocker, vẫn tiếp tục IT_FE (chúng independent).

2. **Parse file — extract các sections:**
   - **Header metadata**: Story ID, Screen/Component, Spec, API Specs
   - **Mock Data Reference** (IT_FE only): Tất cả mock endpoints với request/response JSON
   - **Coverage Summary table**: Tất cả TC IDs, mô tả, loại (Happy Path/Auth/Validation/Business/Data Consistency/UI Render/API Mock→UI/State→UI)
   - **Chi tiết từng TC**: Preconditions, Steps, Expected Results, API Configuration

3. **Đếm tổng số TCs** từ Coverage Summary → dùng để verify cuối

---

### Phase 2 — Read Source Code

**IT_FE mode** — đọc để hiểu component structure và data-testid:

- Spec file: `docs/spec/US-spec/{US-id}_spec.md` (nếu có)
- Component: `frontend/src/features/{feature}/components/*.tsx`
- Hook: `frontend/src/features/{feature}/hooks/*.ts`
- Service: `frontend/src/features/{feature}/services/*.ts`
- Types: `frontend/src/features/{feature}/types.ts`
- Existing MSW handlers: `frontend/src/mocks/handlers/{feature}.ts` (nếu có)

**IT_API mode** — đọc để hiểu entity và service:

- API spec: `docs/api/api-{entity}-*.md`
- Entity: `backend/app/models/entities/{entity}.py`
- Service: `backend/app/services/{entity}_service.py`
- Repository: `backend/app/repositories/{entity}_repository.py`
- Router: `backend/app/api/endpoints/{entity}.py`
- Existing test fixtures: `backend/tests/conftest.py`
- Existing test file: `backend/tests/api/test_{entity}_api.py` (nếu có — để append, không overwrite)

> **Goal**: Nắm được data-testid (IT_FE), fixture names, entity fields, **và implementation của business rules** để audit ở Phase 2.5.

---

### Phase 2.5 — Source vs Spec Audit (BẮT BUỘC)

Trước khi sinh test, phải audit source code thực tế có match TC Expected Results không. Đây là phase phân biệt skill này với "code generator thuần túy".

TC Expected Results có 3 dạng — phải audit cả 3, không bỏ qua dạng nào:

#### Dạng A — Business rule (logic-level)

Vd: "Filter projectId phải JOIN project_assignments", "teamId ưu tiên projectId", "displayStatus derive theo …".

1. **Extract rule**: ghi 1 câu ngắn "Source PHẢI làm X".
2. **Grep/Read** function/file liên quan, đọc đúng đoạn code.
3. **So khớp** code vs rule.

#### Dạng B — Field-level UI mapping (rendering / table-heavy specs)

TC có bảng Expected Results với các cột: Screen item / API field / Mock value / Hiển thị.

→ **PHẢI audit từng dòng**, không skim "rule chính". Mỗi dòng = 1 mapping rule riêng.

**Positional spec rows** (cột "Hiển thị" có từ "cạnh", "kèm", "inline"): Grep nơi render cả hai elements → kiểm tra DOM structure: hai elements phải share cùng parent container. Nếu nằm trong container riêng biệt → **mismatch Dạng B**.

**Visual element rows** (cột "Hiển thị" = ảnh, selfie, photo, thumbnail, avatar với URL): Không có text content. Phải kiểm tra source có render `<img src={apiField}>` không. Cũng kiểm tra trường hợp null (placeholder).

**Testability rows** (mọi row trong bảng Dạng B): Trước khi viết assertion, kiểm tra source element có `data-testid` không. Nếu không có → **BLOCKER "element not testable"**:

```text
⚠️ Source-Spec Mismatch — TC-{ID} (Dạng B — Not Testable)
- Row: "{Screen item}" → source element at {file:line} has no data-testid
- Fix: thêm data-testid="{naming-convention}" vào source element
```

**Combined display rows** (cột "API field" chứa `+` HOẶC cột "Hiển thị" chứa `·`/`—`/`/` nối nhiều giá trị): Tách field list → grep TỪNG field riêng lẻ trong source → tất cả fields phải có mặt trong cùng render block. Nếu bất kỳ field nào thiếu:

```text
⚠️ Source-Spec Mismatch — TC-{ID} (Dạng B — Combined Display)
- Row: "Reviewer info" → TC expects "PM · Đã phê duyệt · pm.nguyen"
- Fields missing in source: approval.status (→ "Đã phê duyệt"), approval.reviewer.accountName (→ "pm.nguyen")
- Source only renders: approval.reviewerRole.toUpperCase() ({file:line})
- Fix: combine all 3 fields into display string
```

**Formatted value rows** (cột "Hiển thị" là formatted string: ngày, giờ, số, currency): Lấy literal string từ cột "Hiển thị" làm expected → trace qua format function trong source → nếu formatter trả về khác literal:

```text
⚠️ Source-Spec Mismatch — TC-{ID} (Dạng B — Format Mismatch)
- Row: "{Screen item}" → TC expects "{literal from Hiển thị}"
- Source formatter ({function} at {file:line}): returns "{actual output}"
- Fix: cập nhật formatter để trả về đúng format theo spec
```

**Anti-pattern cần tránh**: "TC có 10 dòng, source render được 8/10 → bỏ qua 2 dòng còn lại". KHÔNG. Phải báo cáo cả 2 mismatch.

> Anti-pattern examples and field-by-field audit procedures: see `common-failures.md` § Dạng B

#### Dạng C — Validation / error code / status code

Vd: "Trả 400 VAL_000_001 khi teamId không tồn tại". Phải audit **cả 3 chiều**, không chỉ check status:

1. **Extract** exact error code string từ TC Expected Results JSON: `"code": "VAL_000_001"`
2. **Grep** source file tìm constant đó:

   ```bash
   grep -n "VAL_000_001\|VAL_INVALID_INPUT" backend/app/services/{entity}_service.py
   ```

3. **So khớp** từng case: HTTP status ✓ **và** error code string ✓ — cả hai phải khớp.

**Nếu mismatch** → blocker Dạng C:

```text
⚠️ Source-Spec Mismatch — TC-{ID} (Dạng C)
- TC Expected: HTTP {status}, code "{expected_code}"
- Source raises: HTTP {status}, code "{actual_code}" (file:line)
- Fix: đổi code= từ {actual_constant} → {correct_constant}
```

**Scope**: Mọi TC có `"error"` object trong Expected Results đều phải qua audit này.

> Anti-pattern examples: see `common-failures.md` § Dạng C

---

#### Bước chung sau audit (cả 3 dạng)

1. **Báo cáo blocker** (nếu có mismatch) — format:

   ```text
   ⚠️ Source-Spec Mismatch — TC-{ID}
   - Loại: A (business rule) | B (UI field mapping, dòng N của bảng) | C (validation)
   - Spec yêu cầu: {câu rule hoặc dòng table}
   - Source hiện tại (file:line): {code snippet}
   - Sai ở: {giải thích}
   - Đề xuất fix: {mô tả thay đổi source}
   ```

2. **Mock data alignment audit** (IT_FE only, BẮT BUỘC):
   - Khi TC reference cụ thể `data.items[N].field = value`, kiểm tra mock data file có khớp **ID, field name, value, vị trí items[N]** không.
   - Nếu mock thiếu field → blocker, đề xuất bổ sung mock.
   - Nếu mock dùng ID/account khác TC → đề xuất sync.
   - **Mock overclaims API (BẮT BUỘC kiểm tra)**: Nếu mock có field value khác (đặc biệt non-null thay vì null) so với TC Mock Data Reference JSON → flag "mock không đồng bộ với TC spec". Xử lý: sửa mock về đúng giá trị trong TC Mock Data Reference.
   - Khi mock có field non-null, trace thêm: field này được populate từ đâu trong backend? Nếu backend không populate → blocker backend bug.

   > Anti-patterns: see `common-failures.md` § Mock Data Alignment

3. **Cross-reference Business Rules** (BR-X.Y-N):
   - Nếu TC tham chiếu `BR-X.Y-N`, đọc BR đó trong spec và verify source implement đúng.

4. **Hành động tiếp theo**:
   - `--fix-source` mode: FIX source → verify → tiếp tục.
   - Default: dừng, yêu cầu user confirm trước khi sửa source.

> **NGHIÊM CẤM — "Tests verify what source actually renders"**
>
> Khi Phase 2.5 phát hiện mismatch, CHỈ có 2 lựa chọn hợp lệ:
>
> 1. Raise blocker → dừng → chờ user confirm (default)
> 2. Fix source → tiếp tục (chỉ với `--fix-source`)
>
> **KHÔNG được phép**: document mismatch thành comment (`// ⚠️ ...`) rồi viết test theo source behavior (sai). Comment dạng "Tests verify what source actually renders" = đang hợp thức hóa bug. Đây là failure mode đã xảy ra ở US-6.6 TC-008: Phase 2.5 phát hiện `accountName` vs `fullName` mismatch, nhưng skill ghi ⚠️ note và tiếp tục implement test verify `fullName` (sai spec) — bug tồn tại qua implement-it mà không bị chặn.
>
> Nếu tự thấy đang viết "Tests verify what source actually renders" → DỪNG NGAY, raise blocker thay thế.

**Scope audit** — chỉ audit những đoạn TC Expected Results đề cập trực tiếp.

---

### Phase 3 — Determine Output Location & Strategy

#### IT_FE mode

Với mỗi component trong test case:

- Xác định component file: `frontend/src/features/{feature}/components/{Component}.tsx`
- Output: `frontend/src/features/{feature}/components/{Component}.test.tsx` (colocated)
- Nếu test case cover toàn page: `frontend/src/features/{feature}/pages/{Page}.test.tsx`
- **Strategy**: Nếu file test đã tồn tại → chạy **TC Coverage Check** bên dưới trước khi append

##### IT_API mode

- Output: `backend/tests/api/test_{entity}_api.py`
- **Strategy**: Nếu file đã tồn tại → chạy **TC Coverage Check** bên dưới trước khi append
- **Append location khi file có nhiều class**:
  - Nếu class cho API-ID đã tồn tại (e.g., `TestRcard001`) → append methods vào class đó
  - Nếu class cho API-ID mới (e.g., `TestRcard002`) → tạo class mới ở CUỐI file, sau class cuối cùng, cách 2 dòng trống
  - `Grep("class Test", test_file)` để xác định classes hiện có và vị trí
- Fixtures cần: kiểm tra `backend/tests/conftest.py` → list fixture đã có → chỉ tạo fixture mới nếu thiếu

---

#### TC Coverage Check (BẮT BUỘC khi file test đã tồn tại)

Với mỗi TC trong Coverage Summary, xác định trạng thái thực tế theo thứ tự ưu tiên:

##### Bước 1 — Grep TC ID label

```bash
# IT_API
grep -n "RCARD-002-TC-019b\|tc019b" backend/tests/api/test_red_cards_api.py

# IT_FE
grep -n "IT-FE-6.1-004" frontend/src/features/{feature}/components/{Component}.test.tsx
```

- Nếu tìm thấy → TC đã có test có TC ID → đưa vào Phase 3.5 audit (kiểm tra chất lượng)
- Nếu không tìm thấy → sang Bước 2

## Bước 2 — Tìm untraced test cùng scenario

Grep file test theo keyword từ TC title/scenario:

```bash
# Ví dụ TC-019b "teamId takes precedence over projectId"
grep -n "teamId.*projectId\|projectId.*teamId\|precedence\|team_id.*project_id" test_file.py

# Ví dụ TC-015 "invalid status filter"
grep -n "invalid_status\|status.*invalid\|400.*status" test_file.py
```

- Nếu tìm thấy untraced test → **PHẢI đánh giá thêm 2 điều kiện** trước khi quyết định:
  1. **Mock data ID check**: TC có chỉ định entity ID cụ thể (vd: `id=12`, `redCardId=30`)? Nếu có → kiểm tra test có dùng đúng ID đó không. Nếu test dùng ID khác → **KHÔNG tính là coverage** → đưa vào "to-implement" list
  2. **Assertion density check** (IT_FE only): Đếm tổng số rows trong TẤT CẢ bảng Expected Results của TC (Header + Body + Approval + Status Summary = N rows). Nếu assertion count trong test < N / 3 → **KHÔNG tính là coverage** → đưa vào "to-implement" list
  - Nếu qua cả 2 điều kiện → tạm classify "untraced coverage" → đưa vào Phase 3.5 Dạng 3 để rename + verify completeness
- Nếu không tìm thấy → TC thực sự chưa có test → đưa vào **"to-implement" list** cho Phase 4

> **Anti-pattern đã xảy ra (IT-FE-6.7-028c)**: Test `renders expired status banner` tại RedCardDetailPanel.test.tsx:355 match keyword "expired" của TC-028c. Skill classify là "untraced coverage" → không viết test mới → nhưng test này dùng id=21/hoang.ha (TC yêu cầu id=12/do.lan) và chỉ có 2 assertions trong khi TC-028c có 20 rows. Kết quả: TC-028c không được cover đúng mà skill không phát hiện.

## Bước 3 — Build bảng trạng thái

```text
| TC ID     | Labeled? | Untraced coverage? | Action           |
|-----------|----------|--------------------|------------------|
| TC-001    | ✅ yes   | —                  | Phase 3.5 audit  |
| TC-015    | ❌ no    | ✅ test line 761   | Phase 3.5 rename |
| TC-019b   | ❌ no    | ❌ not found       | Phase 4 implement|
```

### Chỉ những TC ở cột Action = "Phase 4 implement" mới được viết test mới

> **Lý do rule này tồn tại**: RCARD-002-TC-015 và TC-030 đã có test (lines 761, 704) nhưng không có TC ID label. Nếu Phase 3 chỉ grep TC ID → không thấy → viết test mới → kết quả 2 tests cover cùng 1 TC, test cũ vẫn assert sai mà không ai biết.

---

### Phase 3.5 — Existing Test Audit (BẮT BUỘC nếu file test đã tồn tại)

Tests đã merge trước đây có thể (a) verify **logic SAI**, (b) **incomplete coverage** (chỉ check existence, không assert content), hoặc (c) **không gắn TC ID** → dù pass nhưng hợp thức hóa bug / che gap. Bắt được trước khi append.

**Quy trình audit**:

1. **Với mỗi TC mới**, grep test file hiện có theo: TC ID, function name keyword, business rule keyword, field name từ Expected Results.

2. **Phân loại test cũ** theo 4 dạng vấn đề:

#### Dạng 1 — Test verify logic SAI (contradiction)

Heuristic: test docstring/assertion nói ngược spec; `== 0` / `not in` / `excludes X` khi spec nói `include`; function name mô tả behavior trái ngược TC mới.

→ **Xử lý**: kết hợp với Phase 2.5 blocker. Fix source + rewrite test theo TC.

#### Dạng 2 — Test loose / incomplete coverage (existence-only)

Heuristic (phải bắt — chính xác là case TC-002 lọt lưới):

- Test chỉ assert `.toBeInTheDocument()` / `.exists()` / `assert response.status_code == 200` nhưng **KHÔNG** assert content.
- Test mock chỉ check "card render ra" nhưng TC liệt kê 5+ field cần verify.
- Test name generic (`loads and displays X`, `renders Y`) trong khi TC có TC ID + bảng Expected Results 5+ dòng.
- Số assertion trong test < tổng số dòng trong **TẤT CẢ bảng** Expected Results / 2. **Phải cộng tất cả bảng** — TC có multi-table spec (vd: 028c = 1+9+8+2 = 20 rows, ngưỡng = 10).

→ **Xử lý**: KHÔNG xóa test cũ, nhưng phải viết test mới có TC ID label + assert đầy đủ field. Hoặc refactor test cũ thành test có TC ID + assertions đầy đủ.

#### Dạng 3 — Test không gắn TC ID

Heuristic: Function/`it()` description không chứa `TC-NNN` / `IT-FE-X.Y-NNN` / `RCARD-XXX-TC-NNN`.

→ **Xử lý**: Nếu cover đủ 1 TC → rename description thêm TC ID. Nếu cover lửng → coi là "untraced", thêm vào báo cáo.

**BẮT BUỘC — với untraced test có vẻ cover TC error/validation case**: Phải audit assertions của nó ngược lại TC Expected Results (Dạng C). Không được bỏ qua vì "test đang pass".

#### Dạng 4 — Test dùng data-testid sai hoặc còn TODO (IT_FE only, post-source mode)

Xảy ra khi test được sinh ở pre-source mode với convention-based testid nhưng source thực tế dùng testid khác.

**Quy trình audit** (BẮT BUỘC khi post-source + test file IT_FE đã tồn tại):

1. **Grep tất cả `getByTestId` / `queryByTestId`** trong test file → collect danh sách testid đang dùng
2. **Grep tất cả `data-testid`** trong source component file → collect danh sách testid thực tế
3. **So khớp**: Test testid KHÔNG tồn tại trong source → sửa selector; Test còn `// TODO` → xóa comment hoặc sửa selector
4. **Xóa data-testid contracts comment block** ở header file test
5. **Cập nhật TDD State**: `🔴 RED` → `✅ GREEN — validated {ngày}`

> Anti-patterns and detailed heuristics: see `common-failures.md` § Phase 3.5

---

#### TC-Test mapping enforcement (BẮT BUỘC trước Phase 8)

Sau Phase 3.5, build bảng kiểm tra:

```text
| TC ID | Test có TC ID label? | Test verify đủ Expected Results? |
|---|---|---|
| TC-001 | ✅ | ✅ |
| TC-002 | ❌ chỉ có "loads and displays" loose test | ❌ |
```

Nếu cột nào ❌ → **bắt buộc xử lý ở Phase 4** (viết test mới hoặc refactor test cũ).

---

### Phase 4 — Generate Test Code

Đọc `tc-to-code-mapping.md` trước khi generate. Áp dụng rules map TC → test function.

#### IT_FE — generate Vitest tests

Template cấu trúc (xem `it-fe-code-patterns.md` và `it-api-code-patterns.md` cho header đầy đủ theo mode):

- **Pre-source**: header chứa `TDD State: 🔴 RED` + data-testid contracts block
- **Post-source**: header chứa `TDD State: ✅ GREEN — validated {ngày}`, không có contracts block

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import i18n from '@/i18n';
import { ComponentName } from './ComponentName';

// IMPORTANT: createWrapper always defined LOCALLY — no shared @/test/utils export exists
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </I18nextProvider>
  );
}

// --- Mock Data (from test case Mock Data Reference) ---
const mockSuccessResponse = { /* exact JSON from test case */ };
const mockErrorResponse   = { /* exact JSON from test case */ };

describe('ComponentName', () => {
  afterEach(() => {
    server.resetHandlers(); // Prevent handler leaks between tests
  });

  beforeEach(() => {
    // Default happy path handler
    server.use(http.post(`${env.API_BASE_URL}/endpoint`, () =>
      HttpResponse.json(mockSuccessResponse, { status: 201 })
    ));
  });

  it('TC-ID: description from coverage summary', async () => {
    // Preconditions → render + MSW override nếu cần
    // Steps → userEvent actions
    // Expected Results → assertions
  });
});
```

##### Rules

- TC ID **BẮT BUỘC** trong `it()` description: `it('IT-FE-US-6.1-001: renders ...')`. Không có TC ID = test không count vào coverage.
- Mỗi TC = 1 `it()` block, không gộp nhiều TC vào 1 test.
- Preconditions → `beforeEach` setup hoặc inline `server.use()` override.
- Steps → `await userEvent.click/type/selectOptions(...)`.
- Expected Results → `expect(screen.getByTestId(...))`.
- **Post-source mode**: Dùng `data-testid` từ source code đã đọc ở Phase 2 (không đoán mò).
- **Pre-source mode**: Dùng naming convention `{feature}-{element}-{purpose}` (theo Phase 0.5) + ghi chú `// TODO: component must implement this data-testid`. KHÔNG đoán tự do — áp dụng convention nhất quán.
- Nếu post-source và component chưa có `data-testid`, dùng `getByRole` / `getByText` và ghi chú `// TODO: add data-testid`.

###### Component type preservation rules (BẮT BUỘC — IT_FE pre-source mode)

Khi TC Coverage Summary table hoặc TC detail table có cột chứa loại input component (VD: "DatePicker (date only)", "DateTimePicker (date + time)", "Select", "Checkbox", "RadioGroup"), **PHẢI** ghi lại thông tin đó.

**Quy trình**:

1. Parse component type từ TC table → ghi mapping (field → component type).
2. Ghi vào data-testid contracts comment block (thêm loại component sau tên testid).
3. Thêm `// ⚠️ Component type note` block ngay sau contracts block.
4. Trong test code, với DatePicker/DateTimePicker: dùng `userEvent.type()` kèm comment `// TC spec: DatePicker — replace with picker interaction when component is implemented`.
5. Với Select/Checkbox/RadioGroup: dùng `userEvent.selectOptions()` / `userEvent.click()` phù hợp.

> Code examples: see `it-fe-code-patterns.md` § Component Type Preservation

###### Assertion completeness rules (BẮT BUỘC, để chống loose tests)

- **CẤM** test chỉ assert `.toBeInTheDocument()` cho 1 element rồi kết thúc khi TC Expected Results có nhiều dòng.
- Nếu TC Expected Results là **bảng N dòng**, test phải có **ÍT NHẤT N assertions tương ứng**:
  - Avatar → assert `<img>` rendered hoặc `src` attribute
  - Account name → `.toHaveTextContent('nguyen.an')`
  - Format date → use TC literal string, KHÔNG derive từ source formatter
  - Visibility rule → `expect(queryByTestId('...')).not.toBeInTheDocument()`
  - Image/selfie/photo → assert `<img>` presence + `src`, không bỏ qua vì "không có text"
  - Placeholder → assert container rendered + `querySelector('img') === null`
  - Positional ("cạnh/kèm/inline") → verify element A nằm inside container của element B
  - Combined display (`+` in API field / `·` in Hiển thị) → assert FULL combined string, không verify fragment
  - Default state params → capture URL lần gọi đầu tiên, assert từng param
- Nếu TC nhắc business rule code (`BR-X.Y-N`), thêm comment trong test reference BR đó.

> Code examples for each assertion type: see `it-fe-code-patterns.md` § Assertion Patterns

###### IT_API — generate Pytest tests

Template cấu trúc:

```python
"""IT Test Code — {API-ID}: {Endpoint description}

Test case source: test/testcase/IT/IT_API/{filename}.md
"""
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities.{entity} import {Entity}


class Test{ApiId}{EntityName}:
    """Test suite for {API-ID} — {Endpoint}"""

    async def test_tc_001_pm_create_success(
        self, client: AsyncClient, db_session: AsyncSession,
        pm_token: str, employee_in_scope: {Entity}
    ) -> None:
        """{API-ID}-TC-001: {title from coverage summary}"""
        # Arrange
        payload = {/* exact request body from TC */}

        # Act
        response = await client.post(
            "/api/v1/{endpoint}",
            json=payload,
            headers={"Authorization": f"Bearer {pm_token}"},
        )

        # Assert
        assert response.status_code == {expected_status}
        data = response.json()["data"]
        assert data["{field}"] == {expected_value}
```

###### Rules

- **KHÔNG dùng `@pytest.mark.asyncio`** — project đã cấu hình `asyncio_mode = "auto"` trong `pyproject.toml`, decorator này redundant. Chỉ cần khai báo `async def`.
- TC ID trong docstring: `"""{API-ID}-TC-001: {title}"""`
- Function name = `test_tc_{seq}_{action}_{scenario}` (snake_case, no TC ID in name)
- Group theo class: `class Test{ApiId}{Feature}` (một file một class)
- Request body từ API Configuration trong TC → `json={...}` dict literal với camelCase keys
- Assertions từ Expected Results trong TC → `assert response.status_code`, `assert data["field"]`
- Mỗi TC cần verify DB state nếu TC yêu cầu ("Verify DB record") → `await db_session.refresh(obj)`
- Auth TC: test cả 401 (no token) và 403 (wrong role) theo TC detail

---

### Phase 5 — Generate/Update MSW Handlers (IT_FE only)

1. Đọc **Mock Data Reference** section từ test case
2. Kiểm tra `frontend/src/mocks/handlers/` có file cho feature chưa
3. **Nếu chưa có**: Tạo `frontend/src/mocks/handlers/{feature}.ts` với tất cả endpoints
4. **Nếu đã có**: Kiểm tra endpoints còn thiếu → append vào file hiện tại
5. Update barrel file `frontend/src/mocks/handlers/index.ts` hoặc `handlers.ts` nếu feature chưa được register

**Handler format** (phải dùng `env.API_BASE_URL`):

```typescript
import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';

const BASE = `${env.API_BASE_URL}/api/v1`;

export const {feature}Handlers = [
  http.get(`${BASE}/{endpoint}`, () =>
    HttpResponse.json(defaultSuccessResponse)
  ),
  http.post(`${BASE}/{endpoint}`, () =>
    HttpResponse.json(defaultCreateResponse, { status: 201 })
  ),
];
```

---

### Phase 6 — Write/Append Files

#### Pre-source mode (tạo mới)

##### IT_FE

- `Write` toàn bộ file — header chứa `TDD State: 🔴 RED` + data-testid contracts block
- Tạo/update MSW handler file

###### IT_API

- `Write` toàn bộ file với class structure — header chứa `TDD State: 🔴 RED`
- Update `conftest.py` nếu cần fixtures mới (append only, không xóa existing)

###### Post-source mode (update existing)

###### IT_FE_post

- Nếu file đã tồn tại: `Edit` để append test cases mới vào `describe` block cuối
- **Update header**: `TDD State: 🔴 RED` → `TDD State: ✅ GREEN — validated {ngày}`
- **Xóa data-testid contracts block** trong header (phần `* data-testid contracts for FE developer:`)
- **Sửa data-testid selectors** theo Dạng 4 audit (Phase 3.5): thay convention-based testid → actual testid từ source
- **Xóa `// TODO: component must implement this data-testid`** comments
- Tạo/update MSW handler file nếu cần

###### IT_API_post

- Nếu file đã tồn tại: `Edit` để append method vào class tương ứng
- **Update header**: `TDD State: 🔴 RED` → `TDD State: ✅ GREEN — validated {ngày}`
- Update `conftest.py` nếu cần fixtures mới (append only, không xóa existing)

---

### Phase 7 — Run Tests & Fix

#### IT_FE

```bash
cd frontend && pnpm vitest run --reporter=verbose {path/to/test.tsx}
```

##### IT_API

```bash
cd backend && uv run pytest {tests/api/test_entity_api.py} -v --tb=short
```

#### Khi tests fail — Diagnostic Tree

##### Bước 1: Đọc toàn bộ error message trước khi sửa

Không sửa mù. Error message thường chỉ ra đúng nguyên nhân.

**Bước 2: Tra bảng common failures** → `.claude/skills/implement-it/references/common-failures.md`

###### Bước 3: Nếu không tìm thấy trong bảng — diagnose theo loại lỗi

###### IT_FE — Vitest failures

| Error pattern                                       | Root cause                                  | Fix                                                                                                                                               |
| --------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Unable to find an element by: [data-testid="xxx"]` | testid sai hoặc chưa có trong component     | Grep source: `Grep("data-testid", "frontend/src/features/")` → dùng đúng testid hoặc thêm `// TODO: add data-testid` và dùng `getByRole` thay thế |
| `No handlers found for request: POST http://...`    | MSW handler không match URL                 | Kiểm tra URL trong handler có dùng `env.API_BASE_URL` không, check barrel file đã register handler chưa                                           |
| `waitFor` timeout                                   | Async state không update                    | Thêm `await waitFor(...)` wrap assertion, hoặc component chưa re-render sau action                                                                |
| `Cannot read properties of undefined`               | Component thiếu required props hoặc context | Đọc component source, truyền đủ props, dùng local `createWrapper()`                                                                               |
| Type error on import                                | Import path sai                             | `Glob("**/ComponentName.tsx")` để tìm đúng path                                                                                                   |

###### IT_API — Pytest failures

| Error pattern                                     | Root cause                                          | Fix                                                                                        |
| ------------------------------------------------- | --------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `fixture 'xxx_token' not found`                   | Fixture chưa có trong conftest.py                   | Thêm fixture vào `backend/tests/conftest.py` — xem pattern trong `it-api-code-patterns.md` |
| `IntegrityError: violates foreign key constraint` | Fixture tạo entity nhưng thiếu FK parent            | Tạo parent entity trước trong fixture, FK phải tồn tại                                     |
| `AssertionError: assert 422 == 201`               | Request body sai (validation fail)                  | In `response.json()` để xem error, kiểm tra camelCase trong payload                        |
| `AssertionError: assert 400 == 201`               | Business rule fail, không phải validation           | Kiểm tra precondition fixture — entity state có đúng không (is_hybrid, suspension, etc.)   |
| `KeyError: 'employee_id'` trong assertion         | Dùng snake_case thay camelCase trong JSON assertion | Sửa thành `data["employeeId"]`                                                             |
| `NoResultFound` / `scalar_one() found 0`          | DB record không được tạo — POST thực ra failed      | Check `response.status_code` trước khi query DB                                            |
| `assert 401 == 403`                               | Token fixture dùng sai role                         | Kiểm tra fixture trả về đúng role token                                                    |

###### Bước 4: Sau mỗi fix → chạy lại ngay, không batch nhiều fixes cùng lúc

**Bước 5: Nếu sau 3 lần sửa vẫn fail** → escalation path cụ thể:

1. **Re-verify test vs TC**: Đọc lại TC Expected Results trong test case file — confirm test assertion khớp spec (không phải test sai).
2. **Re-verify source code**: Grep/Read implementation — confirm source code thực sự sai (không phải fixture setup thiếu).
3. **Phân loại và hành động**:

   | Nguyên nhân                        | Hành động                                                                                                                                             |
   | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
   | **Source code sai business rule**  | Báo blocker (format Phase 2.5) → nếu `--fix-source`: fix ngay → verify → tiếp. Nếu không: **DỪNG skill**, output partial report, yêu cầu user confirm |
   | **Fixture/test setup sai**         | Fix fixture → retry (không tính vào 3 lần)                                                                                                            |
   | **Source chưa implement feature**  | Báo blocker Loại A'/B (xem `common-failures.md`) → nếu post-source: log bug + skip TC. Nếu pre-source: impossible (Phase 7 bị skip)                   |
   | **Không xác định được root cause** | **DỪNG skill**, output partial report với full error log, yêu cầu user investigate                                                                    |

   > **TUYỆT ĐỐI KHÔNG** chọn option thứ 5 (implicit): sửa test để match source sai → pass. Đây là "Tests verify what source actually renders" — prohibited pattern.

Chỉ được phép `# SKIP` TC trong các trường hợp **không phải bug source**:

- TC yêu cầu behavior cần browser/E2E (vd: route guard, page navigation) — không test được ở component/API layer.
- TC cần dependency môi trường không có sẵn (vd: S3, SES real service) — skip với `# SKIP: requires {env}`.

---

### Phase 8 — Verification & Report

> **BẮT BUỘC trước khi Write bất kỳ `.md` output file nào**: Đọc `.claude/rules/markdownlint-output.md` và apply toàn bộ rules. Đặc biệt: KHÔNG dùng `**bold**` standalone paragraph làm tiêu đề — phải dùng `###`/`####` heading (MD036). Mọi file `.md` do skill sinh phải pass `markdownlint-cli2` trước khi kết thúc.

#### Pre-source mode (TDD)

- KHÔNG chạy tests (source chưa tồn tại — sẽ fail toàn bộ)
- **Verify test files structure** (BẮT BUỘC checklist):
  1. File được tạo đúng vị trí (colocated cho IT_FE, `tests/api/` cho IT_API)
  2. Imports không có syntax errors (kiểm tra bằng đọc lại file)
  3. Mỗi TC ID trong Coverage Summary có đúng 1 `it()` block hoặc 1 test method
  4. `describe` / `class` structure đúng convention
  5. data-testid dùng đúng naming convention (IT_FE) — không có testid đoán mò
  6. `afterEach(() => server.resetHandlers())` có trong describe block (IT_FE)
- Output report phải ghi rõ RED state
- **Persistent artifact** (IT_FE only): Ghi danh sách data-testid contracts vào comment block đầu test file:

  ```typescript
  /**
   * data-testid contracts for FE developer:
   * - red-card-detail-header
   * - red-card-detail-reason
   * - red-card-approval-step-1
   * ... (list all)
   */
  ```

  FE developer đọc file test để biết data-testid nào cần implement.

##### Post-source mode

- Chạy toàn bộ test file một lần cuối — phải pass 100%
- **Update IT-impl output file** (nếu tồn tại — khi chạy từ execute.md Step 3.6):
  - Tìm `docs/tasks/sprint-{N}/reviews/US-X.X-IT-impl-output.md`
  - Thay `### TDD Red State` → `### TDD GREEN State ✅` với nội dung:

    ```text
    ### TDD GREEN State ✅
    ✅ {N} tests — ALL PASSED (validated by {BE/FE task-id})
    - Validated date: {ngày hôm nay}
    - Source-Spec audit: passed
    ```

  - Cập nhật TC Coverage table: `🔴 pending` → `✅ pass`
  - Cập nhật Run result: `PRE-SOURCE: ...` → `POST-SOURCE: All {N} tests passed.`

**TC Coverage check** (cả 2 mode): Map mỗi TC ID trong Coverage Summary → function tương ứng

###### Output report

```text
## implement-it: {US-ID / API-ID} — Done

Mode: IT_FE | IT_API
Execution: PRE-SOURCE (TDD) | POST-SOURCE (validation)
Test file: {path/to/test file}
MSW handler: {path} (IT_FE only)

### TDD Red State (chỉ khi pre-source mode)
🔴 {N} tests generated — ALL EXPECTED TO FAIL
   Source not yet implemented. Run BE/FE task to make tests GREEN.
   Expected data-testid contracts (IT_FE): {list data-testid names}

### Audit Results (Phase 2.5 + 3.5 — chỉ khi post-source mode)
- Source-Spec mismatches found: {n}  → {liệt kê TC IDs}
- Legacy tests verifying wrong logic: {n} → {liệt kê function names}
- Source code fixes applied: {liệt kê file:line + 1-line mô tả}
- Legacy tests rewritten/removed: {liệt kê}

### TC Coverage ({n}/{total} TCs implemented)

Status icons: `✅ pass` — test green | `🔴 pending` — TDD red state | `⏭️ skipped` — non-bug skip (scope/env)

| TC ID          | Test Function                        | Status              |
|----------------|--------------------------------------|---------------------|
| TC-001         | test_tc_001_pm_create_success        | ✅ pass / 🔴 pending |
| TC-002         | test_tc_002_tm_create_success_team   | ✅ pass / 🔴 pending |
| TC-003         | (skipped — {reason})                 | ⏭️ skipped          |
| ...

### Skipped TCs (chỉ dành cho non-bug reasons)
- TC-XXX: {lý do — e.g., "requires route guard integration, E2E scope only"}

### Blockers (nếu có — post-source mode only)
- TC-XXX: {mô tả bug, đề xuất fix} — chờ user confirm

### Run result
PRE-SOURCE: {N} test functions generated. Run implement-it again after BE/FE implementation to validate GREEN state.
POST-SOURCE: All {n} tests passed.
```

## 5. Output Specifications

**Language**: Test code và comments bằng English

**IT_FE file structure** (colocated):

```text
frontend/src/features/{feature}/
├── components/
│   ├── {Component}.tsx
│   └── {Component}.test.tsx          ← output
└── pages/
    ├── {Page}.tsx
    └── {Page}.test.tsx               ← output (nếu page-level TC)

frontend/src/mocks/handlers/
└── {feature}.ts                      ← MSW handlers
```

### IT_API file structure

```text
backend/tests/api/
└── test_{entity}_api.py              ← output
```

#### Naming

- IT_FE: `it('TC-ID: description')` — TC ID phải có trong it() label
- IT*API: `test_tc*{seq}_{action}_{scenario}` + docstring với TC ID

## 6. Success Criteria

### Chung (cả 2 mode)

- Mỗi TC trong Coverage Summary có ít nhất 1 test function tương ứng
- TC ID xuất hiện trong test description (IT_FE) hoặc docstring (IT_API)
- MSW handlers dùng `env.API_BASE_URL` (không hardcode URL)
- IT_FE: test files colocated với component/page
- IT_API: test code dùng camelCase trong JSON payloads, assertions dùng Python attribute access
- Không có `TODO` fixtures chưa implement
- **Không test nào được viết để "cho pass" theo source code sai**. Assertion phải khớp với Expected Results trong TC spec.

#### Post-source mode (source đã tồn tại)

- Tất cả tests PASS khi chạy
- **Phase 2.5 + 3.5 đã chạy**: không có source-spec mismatch nào bị bỏ qua âm thầm; không có legacy test nào còn verify logic sai.

##### Pre-source mode (source chưa tồn tại — Phase 0.5 detected)

- Tất cả tests được generate và ở trạng thái RED (FAIL) — đây là kết quả ĐÚNG của TDD
- Phase 7 đã bị SKIP — không chạy tests vì source chưa tồn tại
- data-testid dùng naming convention `{feature}-{element}-{purpose}` + có comment `// TODO: component must implement this data-testid`
- Test code đủ để làm specification cho backend/frontend developer implement source

## 7. Common Mistakes to Avoid

- **Hardcode API URL** trong MSW: phải dùng `env.API_BASE_URL`, không dùng `'http://localhost:8000'`
- **Đoán data-testid**:
  - **Post-source mode**: luôn đọc component source code trước (Phase 2), dùng đúng testid đã có trong source
  - **Pre-source mode**: dùng naming convention `{feature}-{element}-{purpose}`, thêm comment `// TODO: component must implement this data-testid` — KHÔNG cố đọc source chưa tồn tại
- **Gộp nhiều TC vào 1 test**: mỗi TC ID = 1 test function riêng
- **Bỏ qua TC ID trong test name**: TC ID phải xuất hiện trong `it()` label hoặc docstring
- **Không verify DB state** cho IT_API TC yêu cầu kiểm tra DB
- **snake_case trong JSON payload** của IT_API: API nhận camelCase, không phải snake_case
- **Không register MSW handler** vào barrel file sau khi tạo handler mới
- **Overwrite existing test file** thay vì append — luôn check file đã tồn tại trước
- **Skip Phase 2.5/3.5 khi "có vẻ đơn giản"**: Audit là BẮT BUỘC, không phải optional — bug tìm thấy sớm rẻ hơn bug lọt qua review.
- **Viết assertion theo source code thay vì theo spec**: Nếu source khác spec, assertion khớp source sẽ biến test thành "guard bug". Luôn viết assertion theo Expected Results của TC.
- **Auto-skip TC khi test fail**: Skip TC vì test fail = che bug. Phải diagnose root cause: test sai? source sai? Nếu source sai → blocker hoặc fix, không skip.
- **Giữ legacy test SAI bên cạnh test mới đúng**: Hai test verify hai logic trái ngược sẽ break lẫn nhau. Phải xóa/sửa test cũ.
- **Skim qua bảng Expected Results dạng bảng**: TC dạng B có bảng N dòng — audit từng dòng, không tổng hợp. Một dòng bỏ = một bug lọt.
- **Verify fragment thay vì full combined string**: Cột "API field" có `+` hoặc cột "Hiển thị" có `·`/`—` → grep TỪNG field riêng trong source, assert FULL string trong test.
- **Test loose existence-only**: Chỉ `.toBeInTheDocument()` khi TC có Expected Results chi tiết. Phase 3.5 reject — viết lại với assertion đầy đủ.
- **Không audit mock data**: TC reference `data.items[N].field = value` → verify mock khớp ID/field/value/vị trí.
- **Không cross-reference BR codes**: TC nói "BR-X.Y-N" → đọc BR đó trong spec, verify source implement đúng.
- **Test name generic không có TC ID**: `it('loads X')` không TC ID = không count vào coverage. Phase 3.5 đánh dấu "untraced".
- **Skip row vì source element thiếu data-testid**: Raise blocker "element not testable" — KHÔNG bỏ qua row.
- **Derive expected value từ source formatter**: Lấy literal từ cột "Hiển thị" của TC — không chạy mock qua source formatter. Formatter trả về khác literal → mismatch Dạng B.
