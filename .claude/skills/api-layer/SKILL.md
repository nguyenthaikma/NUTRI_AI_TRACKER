---
name: api-layer
description: Implement a complete layered API feature (Entity -> Schemas -> Repository -> Service -> Router) following FastAPI + SQLAlchemy async conventions. Use when building new API endpoints or features.
---

# api-layer

## Reference Files

Read these before executing the workflow:

- `.claude/skills/api-layer/references/backend-tech-stack.md`
- `.claude/rules/content-conventions.md`
- `.claude/rules/security.md` (auto-loaded)
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `.claude/skills/setup/references/backend-project-structure.md`

### Skill-Specific References (code patterns & examples)

- `.claude/skills/api-layer/references/layered-architecture-patterns.md` — Entity, Schema, Repository, Service, Router patterns
- `.claude/skills/api-layer/references/error-handling-patterns.md` — AppError, status codes, anti-patterns
- `.claude/skills/api-layer/references/pydantic-schema-patterns.md` — Pydantic V2, validation, enum handling

## 1. Overview

Implement a complete backend feature across all architectural layers in order: Entity → Schemas → Repository → Service → Router. Each layer has a clear responsibility.

## 2. Usage

**From `execute`** (task type API): Input = Feature description + API spec from `docs/api/`

**Standalone**: `/api-layer {feature_name}`

## 3. Tools

| Tool                                | Purpose                                                         |
| ----------------------------------- | --------------------------------------------------------------- |
| `Read`                              | Read API spec, US spec, DB schema, existing code                |
| `Write`                             | Create new layer files (entity, schemas, repo, service, router) |
| `Edit`                              | Update existing files (add imports, register routes)            |
| `Glob`                              | Check existing files to avoid duplication                       |
| `Bash`                              | Run migrations, tests                                           |
| `mcp__context7__resolve-library-id` | Resolve library name → context7 ID                              |
| `mcp__context7__query-docs`         | Fetch up-to-date library docs before coding                     |

## 4. Workflow

Execute these layers **strictly in this order** — each layer depends on the previous one.

### Phase 0 — Fetch Library Docs (Context7)

Before coding, fetch docs for libraries/topics directly used in this feature. Only fetch for libraries directly used — skip if the feature uses no special APIs.

- **FastAPI**: routing, dependencies, status codes, file upload, form data
- **SQLAlchemy async**: session, relationships, query patterns, async select
- **Pydantic v2**: field_validator, model_validator, computed_field

### Phase 1 — Read Specs + DB Entity

Read: API spec (`docs/api/`), US spec (`docs/spec/`), DB schema (`docs/database/schema.md`), existing code in `backend/app/`.

Create SQLAlchemy model in `backend/app/models/entities/{entity}.py`:

Create SQLAlchemy model in `backend/app/models/entities/{entity}.py`:

- Inherit from `Base` in `base_entity.py`; set `__tablename__` to **plural** `snake_case`
- Use `Mapped` and `mapped_column` with `snake_case` attribute names; define relationships with `relationship()` where needed
- **Foreign keys**: Every FK in `docs/database/schema.md` must have `mapped_column(ForeignKey("referenced_table.id"))` — Alembic autogenerate picks these up
- **Timestamps**: Always specify `DateTime(timezone=True)` explicitly, plus `server_default=text("CURRENT_TIMESTAMP")` and `default=lambda: datetime.now(UTC)`. Without the explicit type, `Mapped[datetime]` infers `TIMESTAMP WITHOUT TIME ZONE`, which rejects timezone-aware values on PostgreSQL
- **Enum columns**: Use `sa.Enum` (generic) in entity models — do NOT use `postgresql.ENUM` in entities. Reserve `postgresql.ENUM(create_type=False)` for Alembic migration files only
- **`nullable` matches schema.md**: Cross-check every column — no `NULL` marker = `nullable=False`

> Full entity checklist: see `9i. Mandatory Gate — common-mistakes.md Cross-Reference` (entity subsection).

### Phase 2 — Pydantic Schemas

Create request/response models:

**Request schemas** in `backend/app/models/requests/{entity}_requests.py`:

- Inherit from `AppBaseModel`; add field validators where needed
- Do NOT define manual aliases — `AppBaseModel` handles camelCase conversion
- **Validation with spec error codes**: Use `PydanticCustomError` from `pydantic_core` with constants from `app.core.error_codes` and `app.core.error_messages`. NEVER hardcode error code or message strings — always use constants.

**Response schemas** in `backend/app/models/responses/{entity}_responses.py`:

- Inherit from `AppBaseModel`
- Response schema field names MUST match the API spec exactly (after snake_case → camelCase conversion)
- If the spec uses nested objects, use nested Pydantic models — do NOT flatten
- Internal data (resolved IDs for DB ops) in **separate internal models** — NEVER expose internal IDs unless spec includes them

> Full schema patterns: see `pydantic-schema-patterns.md`.

### Phase 3 — Repository

Create `backend/app/repositories/{entity}_repository.py`:

- Async CRUD methods using `AsyncSession`
- Use SQLAlchemy `select()`, `insert()`, `update()`, `delete()` statements
- Return entity objects, not raw rows
- Handle `None` cases (not found)

### Phase 4 — Service

Create `backend/app/services/{entity}_service.py`:

- Business logic lives here — NOT in router, NOT in repository
- Inject Repository; raise `AppError` (not `HTTPException`); add `structlog` logging
- Orchestrate multiple repositories if needed
- Import enums from `app.core.enums` (NOT entity files); constants from `app.core.constants`; success messages from `app.core.success_messages` (MSG\_\*); error messages from `app.core.error_messages` (ERR\_\*)
- For async background jobs, create Celery tasks in `app/tasks/`

### Phase 5 — Dependency

Create typed dependency aliases in `backend/app/dependencies/{entity}_deps.py`:

Use `Annotated` + `TypeAlias` pattern — **NEVER use raw `Depends()` in router function signatures**. Wire the full chain: `DatabaseDep` → `XxxRepository` → `XxxService` → `XxxServiceDep: TypeAlias = Annotated[XxxService, Depends(get_xxx_service)]`.

**Pre-built**: `DatabaseDep` already exists in `backend/app/dependencies/db_deps.py`.

> Example: see `layered-architecture-patterns.md` § Dependency Injection.

### Phase 6 — Router

Create RESTful endpoints in `backend/app/api/endpoints/{entity}.py`:

- Use proper HTTP methods and status codes:
  - `GET` → 200
  - `POST` → 201
  - `PATCH/PUT` → 200
  - `DELETE` → 204
- Use typed dependency aliases from `dependencies/` — e.g., `DatabaseDep`, `UserServiceDep`
- **Router calls Service only** — never call Repository directly from router
- Validate input via Pydantic schemas (automatic)
- Return response schemas, not raw entities
- Register router in `backend/app/api/endpoints/__init__.py` or `backend/app/main.py`

### Phase 7 — Migration

> **⛔ MANDATORY SELF-CHECK — answer before continuing:**
>
> Did this feature create or modify any file in `backend/app/models/entities/`?
>
> - **YES** → You MUST create a migration file. No exceptions. Tests passing does NOT mean the DB is correct — tests use `Base.metadata.create_all()` which bypasses Alembic entirely. Without a migration, the new tables/columns do not exist in any real environment.
> - **NO** → Write in your output: `Phase 7: No entity changes — migration not required` and continue to Phase 8.

If YES: follow `.claude/skills/database/SKILL.md`, run `uv run alembic revision --autogenerate -m "add_{entity}_table"`, apply with `uv run alembic upgrade head`. **NEVER modify already-executed migrations** — create NEW migration for post-merge schema changes.

Verify: `ls -t backend/alembic/versions/ | head -3` — if no new file → go back and create it.

### Phase 8 — Read Tests & Verify GREEN (TDD)

> **TDD workflow**: IT test code được `implement-it` generate TRƯỚC khi BE implementation. Phase này đọc tests đó như specification và chạy chúng để verify source code đúng.

#### Bước 1 — Kiểm tra IT test code tồn tại

```bash
# Glob: backend/tests/api/test_{entity}_api.py
# Glob: backend/tests/services/test_{entity}_svc.py  (nếu có)
```

- Nếu test files chưa tồn tại → **STOP**: IT task (implement-it) phải chạy trước. Báo blocker.
- Nếu đã tồn tại → tiếp tục Bước 2

#### Bước 2 — Đọc tests như specification

Đọc test files để hiểu: HTTP status codes, response field names/values, error codes, business rule boundaries, fixtures cần có trong `tests/conftest.py`.

#### Bước 3 — Chạy tests

```bash
cd backend && uv run pytest tests/api/test_{entity}_api.py -v --tb=short
```

- Tests **PASS** → tiếp tục Bước 3.5 rồi Bước 4 trước khi sang Phase 9
- Tests **FAIL** → đọc error, xác định layer sai, fix source → chạy lại. **KHÔNG sửa test** — tests là ground truth

#### Bước 3.5 — TDD State Update (MANDATORY sau khi IT tests GREEN)

> **BẮT BUỘC.** Không được bỏ qua. Đây là bước close the TDD loop — đảm bảo trạng thái RED/GREEN luôn chính xác trong cả test file lẫn IT-impl output.

**3.5.1 — Cập nhật TDD State comment trong test file:**

Tìm dòng `TDD State: 🔴 RED — source not yet implemented` trong mỗi test file đã GREEN, thay bằng:

```text
TDD State: ✅ GREEN — {N} tests passed ({date})
```

**3.5.2 — Cập nhật IT-impl output file:**

Tìm file `docs/tasks/sprint-{N}/reviews/{US-X.X}-IT-impl-output.md`:

- Thay thế `### TDD Red State` bằng:

  ```text
  ### TDD GREEN State ✅
  ✅ {N} tests — ALL PASSED (validated by BE task {task-id} on {date})
  - Validated date: {date}
  - Source-Spec audit: passed
  ```

- Cập nhật TC Coverage table: tất cả `🔴 pending` → `✅ pass`
- Cập nhật Run result: `PRE-SOURCE: ...` → `POST-SOURCE: All {N} tests passed.`

> Nếu chỉ pass 1 phần (IT_API GREEN nhưng IT_FE chưa chạy): chỉ update phần đã GREEN, giữ nguyên 🔴 cho phần chưa validate.

**3.5.3 (OPTIONAL) — Source vs Spec Audit nếu nghi ngờ test có lỗi:**

`/implement-it {API-ID}` — tự detect post-source mode, chạy source vs spec audit và existing test audit.

#### Bước 4 — Repository gap-fill (sau khi IT tests GREEN)

Invoke `backend-quality` (Repository layer ONLY — `tests/unit/repositories/`):

```text
Read `.claude/skills/backend-quality/SKILL.md` and follow the workflow.
Input: feature name (e.g., "Red Cards")
```

Coverage check:

```bash
cd backend && uv run pytest --cov=app --cov-report=term-missing -q
```

Target ≥ 80%, goal 100%. Uncoverable lines: `# pragma: no cover` với justification.

> **⛔ PHASE 8 EXIT GATE — Do NOT proceed to Phase 9 until:**
>
> 1. All IT tests are GREEN. Paste the final test run output as evidence:
>
>    ```text
>    PASSED tests/api/test_{entity}_api.py::TestXxx::test_yyy — X passed in Y.Zs
>    ```
>
> 2. Coverage ≥ 80% (goal 100%). Paste the coverage summary line:
>
>    ```text
>    TOTAL   NNN   M   XX%
>    ```
>
> 3. TDD State updated (Bước 3.5):
>    - Test file docstring: `TDD State: ✅ GREEN — N tests passed (date)` ✅
>    - IT-impl output file: `### TDD RED State` → `### TDD GREEN State ✅` ✅
>
> Writing "tests pass" WITHOUT the pasted terminal output = insufficient evidence. Re-run.

### Phase 9 — Spec Compliance Check (MANDATORY — STOP GATE)

> **BẮT BUỘC trước khi Write bất kỳ `.md` output file nào**: Đọc `.claude/rules/markdownlint-output.md` và apply toàn bộ rules. Đặc biệt: KHÔNG dùng `**bold**` standalone paragraph làm tiêu đề — phải dùng `###`/`####` heading (MD036). Mọi file `.md` do skill sinh phải pass `markdownlint-cli2` trước khi kết thúc.
>
> **⛔ STOP GATE**: Do NOT proceed to Phase 10 until EVERY checklist item below is answered Yes/No with evidence.
> This phase catches the most common bugs: code that compiles and tests pass but doesn't match the spec.
> **History**: US-2.2 skipped this phase entirely → `self._db.execute()` 23 times in services, caught only during human review.
> **History**: US-3.4-BE skipped sections 9d–9i entirely → no migration created, `m_teams.manager_id` added without DB column, login broke in production. Tests were green because they bypass Alembic.
> **Output requirement**: When called from `execute` command, the results of Phase 9 MUST be written to the review output file under `## Compliance Gate Results`. Missing this section = submit blocked.

**⛔ SECTION COMPLETENESS CHECK — count before writing output:**

All 10 sections below MUST appear in your `## Compliance Gate Results` output. Sections that do not apply must still be present with "N/A — {reason}". Output with fewer than 10 sections = **submit blocked**.

```text
Required sections (copy this checklist and tick each before writing output):
[ ] 9a. Business Rules
[ ] 9b. Sequence Diagrams
[ ] 9c. Scope/Permission Completeness
[ ] 9d. Multi-Mode Validation Parity
[ ] 9e. Repository Method Placement
[ ] 9f. Code Quality
[ ] 9g. Actor Coverage Completeness
[ ] 9h. Dependency Injection Quality
[ ] 9i. Mandatory Gate — common-mistakes.md Cross-Reference
[ ] 9j. Automated Architecture Violation Scan
```

Re-open the US spec (`docs/spec/US-spec/US-X.X_spec.md`) and verify:

#### 9a. Business Rules (Section 2)

For **each BR-** rule:

- [ ] Identify the code path that implements it
- [ ] If the rule mentions multiple modes (e.g., "specific" AND "repeating") or multiple roles (e.g., "PM" AND "TM"), verify EACH mode/role has code
- [ ] If no code implements this BR → implement it now

#### 9b. Sequence Diagrams (Section 5)

For each flow diagram:

- [ ] Count arrows between Service ↔ Repository. Each arrow = 1 repo call in service code
- [ ] If diagram shows INSERT after UPDATE (e.g., temporal split, close + create), verify BOTH operations exist — not just one

#### 9c. Scope/Permission Completeness

For each role in Section 3 (Actors):

- [ ] Role has scope enforcement on ALL operations: **list**, add, update, delete
- [ ] GET (list) has the same scope check as write operations — missing = data leak

#### 9d. Multi-Mode Validation Parity

When entity has multiple modes:

- [ ] Every temporal/past-month validation applies to ALL modes (using mode-appropriate fields)
- [ ] Example: if `specific_date < current_month` rejects for specific mode, then `end_month < current_month` must reject for repeating mode

#### 9e. Repository Method Placement

- [ ] Each repo method queries the entity it belongs to. Cross-domain queries → move to correct repository

#### 9f. Code Quality

- [ ] All imports at file top (no function-level imports)
- [ ] No type aliases as backward-compat shims
- [ ] Service list methods query ALL entity modes (not just one)

#### 9g. Actor Coverage Completeness (NEW)

Re-open spec §3 Actors. Count the number of roles listed.

- [ ] **Count roles in spec**: How many roles? (e.g., HR Admin, PM, TM = 3 roles)
- [ ] **Count role branches in code**: Run the grep below and count distinct role checks:

  ```bash
  grep -n "hr_admin\|pm\|team_manager\|team_lead\|employee\|bod" backend/app/services/{feature}_service.py | grep -v "^#"
  ```

- [ ] **Match?** If spec says 3 roles but code only handles 1 or 2 → **implement the missing role branches NOW.** Each role with different scope/behavior in the spec MUST have its own code path.

#### 9h. Dependency Injection Quality

- [ ] Does the router inject `DatabaseDep` directly? → **Must be No.** Router uses service; service uses repository. No `db` in router signature.
- [ ] Does any service constructor have `repository: XxxRepository | None = None`? → **Must be No.** Fix the caller (deps file) to always provide the repository. Optional repos lead to defensive null checks.
- [ ] Is any repository factory function (e.g., `_get_user_repository`) duplicated in a new deps file when it already exists elsewhere? → **Must be No.** Import from the existing location or centralize in `shared_deps.py`.

#### 9i. Mandatory Gate — common-mistakes.md Cross-Reference

**STOP and answer every subsection below.** This section is NEVER optional. For each subsection:

- If you wrote code in that area → answer Yes/No with evidence (file + line or grep output)
- If you did NOT write code in that area → write `N/A — {reason}` for that subsection

**Do NOT omit any subsection header.** An output with missing subsection headers fails the section completeness check.

Re-open `.claude/skills/api-layer/references/common-mistakes-backend.md` before answering.

##### Service / Router code

- [ ] Does any code use `hasattr(entity.field, "value")` workaround for enum comparison? → **Must be No.** Compare directly: `entity.status != ExcuseStatus.PENDING`. Python str enums support `==` with both enum members and strings.
- [ ] Does any code compare roles/status with hardcoded strings (`"pm"`, `"pending"`) instead of enum constants (`UserRole.PM`, `ExcuseStatus.PENDING`)? → **Must be No.** Use enum imports from `app.core.enums`.
- [ ] Does any service method call `self._db.execute()` or does any router call `db.execute()` directly? → **Must be No.** All DB ops go through repository methods.
- [ ] Does the router contain business logic (object construction, data transformation, conditional logic beyond simple null checks)? → **Must be No.** Move to service.
- [ ] Does any function/method prefixed with `_` get imported or used outside its own module? → **Must be No.** Rename to public or keep internal.
- [ ] Is there any variable assigned a value that is immediately overwritten on the next line(s) without being read? → **Must be No.** Remove the dead assignment.
- [ ] Are success messages (MSG\_\*) imported from `app.core.success_messages`? (not from `error_messages`) → **Must be Yes.**
- [ ] Are shared constants (email domain, regex, thresholds, timezone, file extensions) imported from `app.core.constants`? (not defined locally in service) → **Must be Yes.**
- [ ] Does any function parameter use `Any` when the concrete type is known? (e.g., `registration_month: Any` when it's always `date`) → **Must be No.** Use concrete types; `Any` defeats mypy.
- [ ] Does any helper manually build a dict from a Pydantic model instead of using `.model_dump()`? → **Must be No.** Use `.model_dump()` for Pydantic → dict conversion.
- [ ] When service imports only enums (not entity classes), are they imported from `app.core.enums`? (not from `app.models.entities.*`) → **Must be Yes.**

###### If you wrote SQLAlchemy filter expressions

- [ ] Does any expression combine `==` with `|` or `&` WITHOUT parentheses around each comparison? (e.g., `X == a | b`) → **Must be No.** Always: `(X == a) | b`. Python operator precedence: `|` > `==`.

###### If you wrote entity models

- [ ] Entity uses `sa.Enum` (not `postgresql.ENUM`)? → **Must be Yes.**
- [ ] All timestamps have `DateTime(timezone=True)` explicitly? → **Must be Yes.**
- [ ] Every FK in schema doc has `ForeignKey("table.id")` in entity? → **Must be Yes.**
- [ ] Alembic migration created for new entity? → **Must be Yes.**
- [ ] Every column's `nullable` matches `docs/database/schema.md`? (no `NULL` marker = `nullable=False`) → **Must be Yes.** Cross-check EVERY column, not just FKs.
- [ ] Every `UniqueConstraint` validated against business context? → **Must be Yes.** For each constraint: "Can multiple rows share this column combo in real usage?" If a column is a low-cardinality enum (e.g., `reviewer_role` with 2-3 values), and the table references users via FK (`reviewer_id`), prefer constraining on FK over enum to allow multiple users with the same role.
- [ ] No already-executed migrations modified? → **Must be Yes.** Schema changes post-merge require NEW migration files.

###### If you wrote schemas

- [ ] All Pydantic schemas live in `models/requests/` or `models/responses/`? (not inline in router) → **Must be Yes.**
- [ ] Status/enum fields in API responses are English strings? (not Vietnamese) → **Must be Yes.**
- [ ] Enum/status field VALUES match spec and DB schema exactly? (e.g., `approved`/`reject`, NOT `pass`/`fail` if schema says otherwise) → **Must be Yes.**
- [ ] Do any `PydanticCustomError` calls in request models use hardcoded string literals for error codes or messages? → **Must be No.** Import constants from `app.core.error_codes` (code) and `app.core.error_messages` (message).

###### If the feature will be consumed by FE

- [ ] Every field the UI needs (per spec §10 UI Rules) exists in the BE response schema? → **Must be Yes.**
- [ ] Response field nullability matches spec? (`X | None` only when spec says nullable) → **Must be Yes.**

#### 9j. Automated Architecture Violation Scan

Run these commands. ANY output = violation. Fix before proceeding.

```bash
# Migration exists for every new entity (list most recent files — must include your new migration)
ls -t backend/alembic/versions/ | head -5

# Service must NOT import SQLAlchemy or use db directly
grep -rn "from sqlalchemy\|self\._db" app/services/ | grep -v __pycache__
# Router must NOT inject DatabaseDep or call db.execute
grep -rn "DatabaseDep\|db\.execute\|\.flush()" app/api/endpoints/ | grep -v __pycache__
# Error codes/messages must come from centralized files
grep -rn 'code="[A-Z]' app/services/ app/api/endpoints/ app/dependencies/ | grep -v __pycache__ | grep -v error_codes.py
# PydanticCustomError must use constants, not hardcoded strings
grep -Prn 'PydanticCustomError\(\s*"' app/models/requests/ | grep -v __pycache__
# No Vietnamese in API messages or service constants (milestone names, labels, type defs)
grep -Prn '[\x{0080}-\x{FFFF}]' app/services/ app/api/endpoints/ app/core/constants.py | grep -v __pycache__ | grep -v error_messages.py
# No hasattr workaround for enum comparison (compare directly)
grep -rn 'hasattr.*"value"' app/services/ | grep -v __pycache__
# No hardcoded role/status strings in service comparisons (use enum constants)
grep -Prn '== "(pm|team_manager|employee|hr_admin|bod|pending|approved|rejected|expired)"' app/services/ | grep -v __pycache__
# Success messages must come from success_messages.py (not error_messages.py)
grep -rn 'from app\.core\.error_messages import.*MSG_' app/services/ app/api/endpoints/ | grep -v __pycache__
# No inline constants that belong in app/core/constants.py
grep -rn '_ALLOWED_EMAIL_DOMAIN\|_ALLOWED_EXTENSIONS\|_MONTH_RE\|_DATE_RE\|_EMAIL_PATTERN\|_ACCESS_TOKEN_EXPIRE' app/services/ | grep -v __pycache__
# Enums imported from core.enums (not entity files) when no entity class is needed
grep -rn 'from app\.models\.entities\.\(audit_log\|notification\|violation\|user\) import.*\(AuditAction\|NotificationType\|ViolationType\|ViolationSource\|UserRole\)' app/services/ | grep -v __pycache__ | grep -v 'import.*\(User\|Violation\|AuditLog\|Notification\),'
```

> **Note**: The last grep may produce false positives when a file imports both an entity class AND its enum from the same module (e.g., `from app.models.entities.user import User, UserRole`). That pattern is acceptable — only flag files importing ONLY enums from entity modules.

**Evidence format**: Paste the ACTUAL terminal output for each grep command into the `## Compliance Gate Results` section of the review output file. Format:

```text
### 9j Scan Results
$ grep -rn "from sqlalchemy\|self\._db" app/services/xxx_service.py
(no output — clean ✓)

$ grep -rn "DatabaseDep\|db\.execute" app/api/endpoints/xxx.py
(no output — clean ✓)

$ grep -Prn '[\x{0080}-\x{FFFF}]' app/services/xxx_service.py
(no output — clean ✓)
```

Writing "No violations found" WITHOUT pasted terminal output = insufficient evidence. Re-run the scans.

### Phase 10 — Verification (Pre-commit Compliance)

Follow `.claude/skills/api-layer/references/pre-commit-backend.md`. Run all 4 hooks and fix failures.

Also check:

- **Import check**: `cd backend && uv run python -c "from app.main import app; print('OK')"`
- **Env sync**: new settings in `config.py` must be in `backend/.env.example`

> All generated code MUST pass these checks. Do NOT commit code that fails pre-commit hooks.

## 5. Output Specifications

**Language**: Code and comments in English

**File naming**: `snake_case.py` for all Python files

**Response format** (API):

```json
// Success
{ "data": { ... }, "message": "..." }

// Error
{ "error": { "code": "ERROR_CODE", "message": "..." } }
```

## 6. Success Criteria

- All pre-commit checks pass (backend: ruff, mypy, pytest-cov)
- **100% test coverage** for all new feature code (uncoverable lines must have `# pragma: no cover` with justification)
- **Spec Compliance Check (Phase 9) completed** — every BR verified, every sequence diagram arrow has matching code, every role has scope enforcement on all CRUD+list operations
- All layers created in correct directories under `backend/`
- Entity uses `Mapped`/`mapped_column` with `snake_case`
- Schemas inherit from `AppBaseModel` (no manual aliases)
- API returns `camelCase` JSON automatically
- Repository uses async operations only
- Service contains business logic with structlog logging
- Router has correct HTTP status codes
- No hardcoded config (uses `settings`)
- No raw SQL with string concatenation
- All inputs validated at API boundary

## 7. Common Mistakes to Avoid

See `.claude/skills/api-layer/references/common-mistakes-backend.md` for shared rules.

**Architecture-specific gotchas** (not in the shared file):

- Putting business logic in the router (belongs in service)
- Putting HTTP concerns in the service (belongs in router)
- **Defining Pydantic schemas inside router files** — ALL schemas MUST live in `models/requests/` or `models/responses/`
- **Using raw `Depends()` in router function signatures** — use typed aliases (`DatabaseDep`, `XxxServiceDep`) from `dependencies/`
- Missing `__init__.py` files in new directories
- Forgetting to register the router in the app
