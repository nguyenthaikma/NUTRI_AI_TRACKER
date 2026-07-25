---
name: api-layer
description: Implement a complete layered API feature (Prisma Model -> Zod Schemas -> Service -> Controller -> Route) following ExpressJS + Prisma conventions. Use when building new API endpoints or features.
---

# api-layer

> Backend ExpressJS là Phase 4 (post-MVP, deferred) — xem `docs/requirements/PRD.md` §7.2/§7.4, `docs/infra/system-architecture.md` ADR-002. Skill này chuẩn bị convention TRƯỚC cho Phase 4.

## Reference Files

Read these before executing the workflow:

- `.claude/skills/api-layer/references/backend-tech-stack.md`
- `.claude/rules/content-conventions.md`
- `.claude/rules/security.md` (auto-loaded)
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint

### Skill-Specific References (code patterns & examples)

- `.claude/skills/api-layer/references/layered-architecture-patterns.md` — Prisma Model, Zod Schema, Service, Controller, Route patterns
- `.claude/skills/api-layer/references/error-handling-patterns.md` — AppError, status codes, anti-patterns
- `.claude/skills/api-layer/references/zod-schema-patterns.md` — Zod validation, enum handling, nullable/optional

## 1. Overview

Implement một feature backend hoàn chỉnh qua tất cả layer, theo thứ tự: Prisma Model → Zod Schemas → Service → Controller → Route. Mỗi layer có trách nhiệm rõ ràng. KHÔNG có Repository layer riêng — Service gọi Prisma Client trực tiếp (xem `backend-tech-stack.md` §2 cho lý do).

## 2. Usage

**From `execute`** (task type API): Input = Feature description + API spec từ `docs/api/`

**Standalone**: `/api-layer {feature_name}`

## 3. Tools

| Tool | Purpose |
| --- | --- |
| `Read` | Read API spec, US spec, DB schema, existing code |
| `Write` | Create new layer files (schema, service, controller, route) |
| `Edit` | Update existing files (register route, update `schema.prisma`) |
| `Glob` | Check existing files to avoid duplication |
| `Bash` | Run migrations, lint, type-check |
| `mcp__context7__resolve-library-id` | Resolve library name → context7 ID |
| `mcp__context7__query-docs` | Fetch up-to-date library docs before coding |

## 4. Workflow

Execute các layer **strictly theo thứ tự này** — mỗi layer phụ thuộc layer trước đó.

### Phase 0 — Fetch Library Docs (Context7)

Trước khi code, fetch docs cho library/topic dùng trực tiếp trong feature này. Chỉ fetch cho library thực sự dùng — bỏ qua nếu feature không dùng API đặc biệt nào.

- **Express 5**: routing, middleware, async error handling
- **Prisma**: schema model, relation, `$transaction`, migration
- **Zod**: `.refine()`, `.superRefine()`, `z.coerce`, `z.nativeEnum()`

### Phase 1 — Read Specs + Prisma Model

Read: API spec (`docs/api/`), US spec (`docs/spec/`), DB schema (`docs/database/schema.md`), existing code trong `backend/src/`.

Create/update model trong `backend/prisma/schema.prisma`:

- Model `PascalCase`, field `camelCase`, map về DB `snake_case` bằng `@map`/`@@map` — `@@map` PHẢI khớp đúng tên bảng plural `snake_case` trong schema doc
- **Foreign keys**: Mọi FK trong `docs/database/schema.md` phải có `@relation(fields: [...], references: [...])` VÀ khai báo rõ `onDelete`
- **Timestamps**: Luôn dùng `@db.Timestamptz` cho cột thời gian cần lưu UTC (không dùng `@db.Timestamp` mặc định)
- **Enum columns**: Khai báo `enum` block trong `schema.prisma`, dùng trực tiếp làm field type — Prisma tự sinh PostgreSQL native ENUM qua migration
- **Nullable khớp schema.md**: Cross-check từng cột — không có marker `NULL` trong schema doc = field KHÔNG có `?` (not-null)

> Full checklist: xem `8g. Mandatory Gate — common-mistakes.md Cross-Reference` (mục Prisma & Database).

### Phase 2 — Zod Schemas

Create request/response schema trong `backend/src/schemas/{entity}.schema.ts`:

- Field `camelCase` khớp trực tiếp với Prisma model — KHÔNG cần lớp chuyển đổi alias
- **Create schema**: chỉ field client gửi lên
- **Update schema**: `.partial()` từ create schema (PATCH semantics) trừ field không cho phép update
- **Filter/query schema**: dùng `z.coerce.number()`/`z.coerce.boolean()` cho param số/boolean (query string luôn là string)
- **Validation với spec error case**: dùng `.refine()`/`.superRefine()` cho business rule (date range, cross-field); message trỏ tới i18n/error key nếu spec yêu cầu

> Full schema patterns: xem `zod-schema-patterns.md`.

### Phase 3 — Service

Create `backend/src/services/{entity}.service.ts`:

- Business logic sống ở đây — KHÔNG ở controller
- Gọi `prisma` singleton (từ `lib/prisma.ts`) trực tiếp — không qua lớp trung gian nào
- Throw `AppError` (không phải `Error` thường); log bằng `pino` logger khi cần context debug
- Multi-step write dùng `prisma.$transaction(async (tx) => {...})`
- Import enum từ `@prisma/client`; constants từ `src/config/constants.ts`; error code/message từ `src/errors/error-codes.ts`/`error-messages.ts`

### Phase 4 — Controller

Create `backend/src/controllers/{entity}.controller.ts`:

- Parse `req` (đã qua middleware `validate()`), gọi Service, gửi `res` — KHÔNG business logic, KHÔNG gọi Prisma trực tiếp
- KHÔNG try/catch thủ công — Express 5 tự propagate lỗi throw async ra `errorHandler`
- Trả response theo format chuẩn: `{ data, message }` (success) / `{ error: { code, message } }` (error, do `errorHandler` xử lý)

### Phase 5 — Route

Create RESTful endpoint trong `backend/src/routes/{entity}.routes.ts`:

- HTTP method + status code đúng:
  - `GET` → 200
  - `POST` → 201
  - `PATCH/PUT` → 200
  - `DELETE` → 204
- Middleware `validate({ body/query/params: schema })` TRƯỚC controller
- **Route chỉ gọi Controller** — không import Service hay Prisma trực tiếp trong file route
- Đăng ký router trong `backend/src/app.ts`: `app.use('/api/v1/{resource}', xxxRouter)`

### Phase 6 — Migration

> **⛔ MANDATORY SELF-CHECK — trả lời trước khi tiếp tục:**
>
> Feature này có tạo/sửa model nào trong `schema.prisma` không?
>
> - **CÓ** → PHẢI tạo migration. Không ngoại lệ. `prisma generate` KHÔNG tạo bảng/cột trong DB — thiếu migration, bảng/cột mới không tồn tại ở bất kỳ môi trường thật nào.
> - **KHÔNG** → Ghi trong output: `Phase 6: Không đổi model — không cần migration` và tiếp tục Phase 7.

Nếu CÓ: theo `.claude/skills/database/SKILL.md`, chạy `pnpm prisma migrate dev --name add_{entity}_table`. **KHÔNG BAO GIỜ sửa migration đã chạy** — tạo migration MỚI cho thay đổi schema sau khi đã merge.

Verify: `ls -t backend/prisma/migrations/ | head -3` — nếu không có thư mục migration mới → quay lại tạo.

### Phase 7 — Manual/Integration Verification

> Chưa có automated test infra được quyết định cho backend Phase 4 (PRD §7.3 — "sẽ được xem xét lại", chưa xảy ra). Verification = gọi API thật qua Postman/curl/Prisma Studio để xác nhận hành vi đúng theo AC + API spec.

1. Start server (`pnpm dev`), gọi từng endpoint theo API spec — xác nhận request/response shape, status code, error case đúng như spec
2. Verify DB state qua `prisma studio` hoặc query trực tiếp — đặc biệt sau create/update/delete
3. Ghi lại kết quả verify vào output file — liệt kê từng endpoint/case đã kiểm tra + kết quả Pass/Fail

> **⛔ PHASE 7 EXIT GATE — Do NOT proceed to Phase 8 until:**
>
> Toàn bộ endpoint + case chính trong API spec đã được verify. Paste checklist kết quả vào output file:
>
> ```text
> ## Manual/Integration Verification
> - [x] POST /api/v1/teams — 201, response khớp spec — Pass
> - [x] GET /api/v1/teams/:id — 404 khi không tồn tại — Pass
> ```
>
> Ghi "đã verify" mà KHÔNG có checklist chi tiết = chưa đủ evidence.

### Phase 8 — Spec Compliance Check (MANDATORY — STOP GATE)

> **BẮT BUỘC trước khi Write bất kỳ `.md` output file nào**: Đọc `.claude/rules/markdownlint-output.md` và apply toàn bộ rules.
>
> **⛔ STOP GATE**: Do NOT proceed to Phase 9 until EVERY checklist item below is answered Yes/No with evidence.
> Phase này bắt các bug phổ biến nhất: code chạy được nhưng không khớp spec.
> **Output requirement**: Khi được gọi từ `execute` command, kết quả Phase 8 PHẢI được ghi vào output file dưới `## Compliance Gate Results`. Thiếu section này = submit blocked.

**⛔ SECTION COMPLETENESS CHECK — đếm trước khi ghi output:**

Cả 8 section dưới đây PHẢI xuất hiện trong `## Compliance Gate Results`. Section không áp dụng vẫn phải có mặt với "N/A — {lý do}". Output thiếu section = **submit blocked**.

```text
[ ] 8a. Business Rules
[ ] 8b. Sequence Diagrams
[ ] 8c. Scope/Permission Completeness
[ ] 8d. Multi-Mode Validation Parity
[ ] 8e. Layer Boundary Quality
[ ] 8f. Code Quality
[ ] 8g. Mandatory Gate — common-mistakes.md Cross-Reference
[ ] 8h. Automated Architecture Violation Scan
```

Re-open US spec (`docs/spec/US-spec/US-X.X_spec.md`) và verify:

#### 8a. Business Rules (Section 2)

Với mỗi rule **BR-**:

- [ ] Xác định code path implement rule đó
- [ ] Nếu rule đề cập nhiều mode (vd. "specific" VÀ "repeating") hoặc nhiều role → verify MỖI mode/role có code
- [ ] Nếu không có code implement BR này → implement ngay

#### 8b. Sequence Diagrams (Section 5)

Với mỗi flow diagram:

- [ ] Đếm arrow giữa Service ↔ Prisma. Mỗi arrow = 1 Prisma call trong service code
- [ ] Nếu diagram thể hiện INSERT sau UPDATE (vd. temporal split, đóng + tạo mới), verify CẢ HAI operation tồn tại — không chỉ 1

#### 8c. Scope/Permission Completeness

> N/A nếu feature này không có phân quyền/role (auth cho Phase 4 chưa được quyết định — xem `docs/requirements/PRD.md` §7.4).

Với mỗi role trong Section 3 (Actors) — nếu có:

- [ ] Role có scope enforcement trên TẤT CẢ operation: **list**, add, update, delete
- [ ] GET (list) có cùng scope check như write operation — thiếu = data leak

#### 8d. Multi-Mode Validation Parity

Khi entity có nhiều mode:

- [ ] Mọi validation temporal/past-date áp dụng cho TẤT CẢ mode (dùng field phù hợp từng mode)

#### 8e. Layer Boundary Quality

- [ ] Controller có gọi `prisma` trực tiếp không? → **Phải là No.** Controller chỉ gọi Service.
- [ ] Route có import Service/Prisma trực tiếp thay vì qua Controller không? → **Phải là No.**
- [ ] Service có chứa HTTP concern nào không (đọc `req`, set status code)? → **Phải là No.** HTTP thuộc về Controller.

#### 8f. Code Quality

- [ ] Toàn bộ import ở đầu file (không import trong function)
- [ ] Không có type alias làm backward-compat shim
- [ ] Service method list query TẤT CẢ mode của entity (không chỉ 1)

#### 8g. Mandatory Gate — common-mistakes.md Cross-Reference

**STOP and answer every subsection below.** Section này KHÔNG BAO GIỜ optional. Với mỗi subsection:

- Nếu đã viết code ở khu vực đó → trả lời Yes/No kèm evidence (file + dòng hoặc grep output)
- Nếu KHÔNG viết code ở khu vực đó → ghi `N/A — {lý do}`

**KHÔNG bỏ qua bất kỳ subsection header nào.**

Re-open `.claude/skills/api-layer/references/common-mistakes-backend.md` trước khi trả lời.

##### Service / Controller code

- [ ] Có code nào so sánh role/status bằng hardcoded string thay vì Prisma enum constant không? → **Phải là No.**
- [ ] Controller có chứa business logic (dựng object, transform data, conditional logic ngoài null-check đơn giản) không? → **Phải là No.** Chuyển vào service.
- [ ] Error code/message có import từ `error-codes.ts`/`error-messages.ts` không (thay vì hardcode)? → **Phải là Yes.**
- [ ] Hằng số dùng chung có import từ `config/constants.ts` không (thay vì định nghĩa cục bộ trong service)? → **Phải là Yes.**

##### Nếu viết Prisma model

- [ ] Field/model map đúng `@map`/`@@map` theo `docs/database/schema.md`? → **Phải là Yes.**
- [ ] Mọi timestamp dùng `@db.Timestamptz`? → **Phải là Yes.**
- [ ] Mọi FK trong schema doc có `@relation` + `onDelete` tường minh? → **Phải là Yes.**
- [ ] Migration đã tạo cho model mới? → **Phải là Yes.**
- [ ] Nullable từng field khớp `docs/database/schema.md`? → **Phải là Yes.**
- [ ] Không có migration đã apply bị sửa? → **Phải là Yes.**

##### Nếu viết Zod schema

- [ ] Mọi Zod schema sống trong `schemas/` (không inline trong route/controller)? → **Phải là Yes.**
- [ ] Enum field dùng `z.nativeEnum()` import từ `@prisma/client`? → **Phải là Yes.**
- [ ] Query param số/boolean dùng `z.coerce`? → **Phải là Yes.**

##### Nếu feature này được FE dùng

- [ ] Mọi field FE cần (theo spec §10 UI Rules) có tồn tại trong BE response không? → **Phải là Yes.**
- [ ] Response field nullability khớp spec? → **Phải là Yes.**

#### 8h. Automated Architecture Violation Scan

Run các lệnh sau. BẤT KỲ output nào = violation. Sửa trước khi tiếp tục.

```bash
# Migration tồn tại cho model mới (liệt kê thư mục migration mới nhất — phải bao gồm migration mới của bạn)
ls -t backend/prisma/migrations/ | head -5

# Controller KHÔNG được import prisma trực tiếp
grep -rn "from '../lib/prisma'\|from '@prisma/client'" backend/src/controllers/ | grep -v ".test."

# Route KHÔNG được import service/prisma trực tiếp
grep -rn "services/\|lib/prisma" backend/src/routes/

# Error code/message phải từ file trung tâm
grep -rn "new AppError(['\"]" backend/src/services/ backend/src/controllers/

# Không hardcode role/status string trong so sánh (dùng Prisma enum)
grep -Prn "=== ['\"](pending|approved|rejected|admin|member)['\"]" backend/src/services/
```

**Evidence format**: Paste output THẬT của từng lệnh vào `## Compliance Gate Results`:

```text
### 8h Scan Results
$ grep -rn "from '../lib/prisma'" backend/src/controllers/xxx.controller.ts
(no output — clean ✓)
```

Ghi "No violations found" mà KHÔNG paste output = chưa đủ evidence. Chạy lại scan.

### Phase 9 — Verification (Pre-commit Compliance)

Follow `.claude/skills/api-layer/references/pre-commit-backend.md`. Chạy đủ hook và fix failure.

Also check:

- **Import check**: `cd backend && pnpm tsc --noEmit` chạy sạch (không lỗi type)
- **Env sync**: setting mới trong `config/env.ts` phải có trong `backend/.env.example`
- **Prisma Client sync**: `pnpm prisma generate` đã chạy lại nếu `schema.prisma` đổi

> All generated code MUST pass these checks. Do NOT commit code that fails pre-commit hooks.

## 5. Output Specifications

**Language**: Code và comment bằng tiếng Anh

**File naming**: `kebab-case.ts` với suffix theo layer (`{entity}.service.ts`, `{entity}.controller.ts`, `{entity}.routes.ts`, `{entity}.schema.ts`)

**Response format** (API):

```json
// Success
{ "data": { ... }, "message": "..." }

// Error
{ "error": { "code": "ERROR_CODE", "message": "..." } }
```

## 6. Success Criteria

- Toàn bộ pre-commit check pass (eslint, prettier, tsc strict)
- **Manual/Integration Verification hoàn tất** — mọi endpoint/case chính đã gọi thử và ghi kết quả (Phase 7) — KHÔNG có automated test coverage requirement (chưa quyết định cho Phase 4)
- **Spec Compliance Check (Phase 8) hoàn tất** — mọi BR verified, mọi sequence diagram arrow có code tương ứng, mọi role có scope enforcement trên tất cả CRUD+list operation (nếu có role)
- Toàn bộ layer đặt đúng thư mục dưới `backend/src/`
- Prisma model map đúng `@map`/`@@map`, migration tồn tại cho mọi thay đổi schema
- Zod schema field khớp `camelCase` với Prisma model
- Controller không gọi Prisma trực tiếp; Route không gọi Service/Prisma trực tiếp
- Service chứa business logic, gọi Prisma trực tiếp, throw `AppError`
- Không hardcode config (dùng `env`)
- Mọi input validate tại Zod middleware trước khi vào controller

## 7. Common Mistakes to Avoid

Xem `.claude/skills/api-layer/references/common-mistakes-backend.md` cho danh sách đầy đủ.

**Architecture-specific gotchas** (không có trong file chung):

- Đặt business logic ở controller (thuộc về service)
- Đặt HTTP concern ở service (thuộc về controller)
- **Định nghĩa Zod schema inline trong file route/controller** — MỌI schema PHẢI sống trong `schemas/`
- Thêm lớp Repository không cần thiết — Prisma Client đã là data-access layer, gọi trực tiếp từ Service
- Quên đăng ký router trong `app.ts`
