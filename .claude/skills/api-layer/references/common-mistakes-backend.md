# Common Mistakes to Avoid — Backend

Single source of truth for backend mistake patterns. Frontend mistakes: `.claude/skills/frontend-feature/references/common-mistakes-frontend.md`

---

## Architecture & Patterns

- **Business logic in router** — belongs in service layer
- **HTTP concerns in service** — belongs in router layer
- **Direct DB access in service or router** — service and router MUST NOT use `db.execute()` or import entity models for queries. ALL database operations go through repository methods. If a query doesn't exist in the repository, add a new method there first. Router must NEVER inject `DatabaseDep` directly — use service + repository layers. If router contains `select()`, `db.execute()`, or `DatabaseDep` → refactor immediately
- **Schemas inline in router** — ALL Pydantic schemas MUST live in `models/requests/` or `models/responses/`
- **Raw `Depends()` in router** — use typed aliases (`DatabaseDep`, `XxxServiceDep`) from `dependencies/`
- **Calling `commit()` in repository/service** — `get_db()` auto-commits. Repository uses `flush()` only
- **Celery task DB sessions need explicit commit+rollback** — Celery tasks run outside FastAPI's request lifecycle and CANNOT use `get_db()`. They MUST use `async_session_factory()` directly with explicit `await session.commit()` on success AND `await session.rollback()` in except block. Pattern: `async with async_session_factory() as session: try: ... await session.commit() except Exception: await session.rollback(); raise`. Read-only tasks (no DB writes) do not need commit/rollback
- **Duplicated JWT extraction logic in each dependency file** — use shared `auth_guard.py` (`require_roles()` factory + `AuthenticatedUser` dataclass). NEVER copy-paste Bearer token extraction into feature-specific deps. Use `from app.dependencies.auth_guard import require_roles` and create `XxxAuthDep = require_roles({...})`
- **Vietnamese strings in API response enum/status fields** — status/enum values in API responses MUST be English (`upcoming`, `in_progress`, `done`). FE maps to localized display via i18n. Vietnamese in API = coupling between BE and FE locale
- **Vietnamese strings in service constants that become API response fields** — constants defined in service files (e.g., `_MILESTONE_DEFS`, `_STATUS_LABELS`) that are returned as `name`, `label`, or any string field in API responses MUST be in English. This includes tuple/list constants where one element becomes a response field value. Even if the constant "looks internal", if any field from it appears in the API response model → it must be English. Phase 9 grep check: `grep -rn $'[\'"][^\x00-\x7F]' app/services/ app/core/constants.py`
- **Hardcoded error codes or message strings** — ALL error codes MUST be imported from `app.core.error_codes`, error messages from `app.core.error_messages`, and success messages from `app.core.success_messages`. NEVER write `code="BIZ_009_003"` or `message="Some error text"` inline — applies to `AppError(code=..., message=...)` AND `PydanticCustomError("VAL_...", "...")` in request models. NEVER create local `_ERROR_MESSAGES` dicts or `_ERR_*` constants in service files. If a new code/message is needed, add it to the centralized file first, then import. This prevents duplication, inconsistent wording, and Vietnamese leaking into API responses
- **Duplicated constants across services** — shared constants (email domain, file extensions, regex patterns, thresholds, timezone, URLs) MUST be imported from `app.core.constants`. NEVER define `_ALLOWED_EMAIL_DOMAIN`, `_ALLOWED_EXTENSIONS`, `_MONTH_RE`, `_DATE_RE`, `VN_TZ`, or similar in service files. If a constant is used in 2+ files, it belongs in `constants.py`
- **Importing enums directly from entity files in services** — when a service needs only an enum (not the entity class), import from `app.core.enums` (re-export hub) instead of `app.models.entities.xxx`. This decouples services from entity modules. Exception: when a file imports BOTH the entity class AND enum from the same entity module, keep them together
- **Epoch date fallback (1970-01-01) for None values** — when a DB field is NULL, return `null` in API response (not a sentinel date). FE handles null display. Pydantic schema: `date: date | None`, not `date: date`
- **Missing `__init__.py`** in new directories
- **Forgetting to register router** in the app
- **Single error code for all auth failures** — distinguish token expired (`AUTH_001_002`, 401), token invalid/missing (`AUTH_001_003`, 401), and wrong role/permission (`AUTH_001_004`, 403). Shared `auth_guard.py` handles all three cases automatically via `require_roles()`
- **Optional dependency injection `| None = None` for backward compatibility** — do NOT make repository dependencies optional in service constructors (e.g., `team_repo: TeamRepository | None = None`). This leads to defensive `if self._repo is not None` checks everywhere. Instead, fix the caller (deps file) to always provide the dependency. If a service needs a repository, it MUST be required — not optional
- **Duplicated repository factory functions across deps files** — repository factories like `_get_user_repository(db) -> UserRepository` MUST NOT be copy-pasted into every `*_deps.py` file. Centralize shared factories in `dependencies/shared_deps.py` and import from there. Each factory should exist EXACTLY once. (FIXED 2026-03-19 — all factories centralized in `shared_deps.py`)
- **Not checking `shared_deps.py` before creating a new factory** — before defining a new factory in any `*_deps.py` file, read `shared_deps.py` first. If the factory already exists → import it; do NOT re-define. Only create a new factory when the repository is domain-specific and NOT present in `shared_deps`. Rule: factory for `UserRepository`, `ScheduleRepository`, `MonthlyCycleRepository`, `AnchorDayConfigRepository`, `RemoteWorkDateRepository`, `ProjectAssignmentRepository` etc. always come from `shared_deps`.
- **Optional constructor params for repositories that are always DI-injected** — do NOT declare `repo: XxxRepository | None = None` in service `__init__`. If the factory always injects the repository, declare it as required (`repo: XxxRepository`). Optional repo params lead to defensive `if self._repo is not None` guards throughout the service. Fix the deps file to always pass the repository; keep service constructors clean and required-only.

## Entity & Database

- **UniqueConstraint on enum column instead of FK column** — when a table has both `reviewer_role` (enum with few values like `pm`, `team_manager`) and `reviewer_id` (FK to users), a `UniqueConstraint("request_id", "reviewer_role")` blocks multiple users with the same role from acting on the same request. Ask the business question: "Can multiple people with the same role act on this record?" If yes → constrain on FK (`reviewer_id`), not enum. This applies to any junction/approval table where the constraint columns include a low-cardinality enum
- **Modifying already-executed migration files** — migration files that have been run on any environment (dev, staging, prod) are IMMUTABLE. Alembic tracks migrations by revision ID — editing an already-applied file has NO effect (the migration won't re-run). To change schema after migration has been applied, create a NEW migration with `op.drop_constraint()` + `op.create_unique_constraint()` (or equivalent ALTER operations). Only exception: migration hasn't been applied anywhere yet (brand new, not committed)
- **Missing Alembic migration for new entity models** — every new SQLAlchemy entity MUST have a corresponding Alembic migration file in `backend/alembic/versions/`. Entity models alone do NOT create tables — without a migration, the table does not exist in the database. Create the migration immediately after creating the entity, following the pattern in existing migration files (idempotent enum creation, explicit FK constraints, indexes, unique constraints)
- **Manually creating migration files with hardcoded revision ID** — NEVER write a migration file by hand with a self-invented revision ID (e.g. `e1f2a3b4c5d6`). These IDs must be globally unique across all migration files — a conflict causes `UserWarning: Revision X is present more than once` and breaks `alembic heads`. ALWAYS use `uv run alembic revision --autogenerate -m "description"` to let Alembic generate a unique random ID, then edit the `upgrade()`/`downgrade()` body if needed. Verify with `uv run alembic heads` — must return exactly 1 head after creating the migration
- **Application-level upsert (SELECT then INSERT/UPDATE)** — has race condition risk under concurrent requests. Use PostgreSQL `INSERT ... ON CONFLICT DO UPDATE` via `sqlalchemy.dialects.postgresql.insert` + `.on_conflict_do_update()` + `.returning()` instead. This is atomic at the database level
- **Enum: `postgresql.ENUM` in entity models** — use `sa.Enum` (generic) in entities. Reserve `postgresql.ENUM(create_type=False)` for Alembic migrations only
- **Timestamps: missing `DateTime(timezone=True)`** — `Mapped[datetime]` infers `TIMESTAMP WITHOUT TIME ZONE`. Always specify explicitly + `server_default=text("CURRENT_TIMESTAMP")`
- **Missing UNIQUE constraints from schema doc** — when `docs/database/schema.md` declares `UNIQUE (col_a, col_b)`, entity MUST have `UniqueConstraint(...)` in `__table_args__` AND migration must create it. `Index(...)` is NOT a substitute
- **Missing FK in entity** — every FK in schema doc must have `ForeignKey("table.id")` in entity. Without it, Alembic autogenerate skips FK constraints
- **Tests with hardcoded FK values** — PostgreSQL enforces FK constraints. Tests MUST create parent records (User, Team, etc.) before inserting child records that reference them. Never hardcode `actor_id=1` without first inserting that user
- **Entity nullable mismatch with schema doc** — every column's `nullable` in the SQLAlchemy entity MUST match `docs/database/schema.md`. If schema says `jsonb criteria_results` (no `NULL` marker) → entity must have `nullable=False`. If schema says `text reason NULL` → entity has `nullable=True`. Cross-check EVERY column, not just FKs. A mismatch creates silent data integrity bugs that only surface when NULL is inserted into a NOT NULL column (or vice versa)

## Code Quality

- **Submitting with uncovered lines and no pragma justification** — after writing tests, run `--cov-report=term-missing` and check EVERY line miss in new files. Testable lines → write test immediately. Defensive/unreachable lines → add `# pragma: no cover — <reason>` at time of writing, not after review. Do NOT treat passing the 80% threshold as "done" — target is 100% on new code. Only submit when new files show 0 uncovered lines (or all have pragma with reason)
- **Repository method in wrong repository** — methods MUST live in the repository that owns the entity they query. `is_user_pm_on_project` queries `project_assignments` → belongs in `ProjectAssignmentRepository`, NOT `AnchorDayConfigRepository`. When a service needs a cross-domain query, inject the correct repository as a dependency
- **Single-column SELECT using `[row[0] for row in result.all()]`** — when a query selects exactly ONE column, use `result.scalars().all()` instead of manually indexing `row[0]`. Rule: single-column SELECT → `list(result.scalars().all())` or `result.scalar_one_or_none()`. Only use `row[index]` / `row.col_name` when selecting MULTIPLE columns. The `scalars()` API is more idiomatic, avoids off-by-one errors, and signals single-column intent clearly. Exception for filter with None: `[v for v in result.scalars().all() if v is not None]`
- **Hardcoded empty lists in scope queries** — do NOT call scope-based repo methods with hardcoded `[]` for team or project IDs (e.g., `get_effective_by_scope_and_month(team_ids=[], project_ids=[], ...)`). Always derive the actor's actual scope first: look up their `team_id` via `user_repo.get_by_id()`, look up their active project IDs via `project_assignment_repo.get_active_project_ids()`, then pass those values. Hardcoded `[]` returns zero results and silently hides data — no error is raised.
- **Importing inside functions instead of at file top** — all imports MUST be at the top of the file (PEP 8). Never use `from foo import Bar` inside a method body. If there's a circular import, refactor the dependency instead
- **Type alias as backward-compatible shim** — do NOT create aliases like `UpdateAnchorDayNoteRequest = UpdateAnchorDayRequest`. Fix all usages to reference the canonical name directly. Aliases create confusion and hide the actual type being used
- **`assert` in production code** — Python `-O` (optimize) flag strips all `assert` statements. Use `if ... raise` instead. `assert` is ONLY for test files (`tests/`)
- **`Any` type as lazy shortcut** — do NOT use `Any` when the concrete type is known. `registration_month: Any` when it's always `date` defeats mypy's type checking. `Any` is only acceptable when the type is truly unknown (e.g., JSON parsing output before validation). When in doubt, use the concrete type — mypy will tell you if it's wrong
- **Manual dict construction from Pydantic models** — do NOT write helper functions that manually extract fields from Pydantic models into dicts. Use `.model_dump()` instead (e.g., `body.criteria_results.model_dump()`). Manual dict builders are verbose, error-prone, and violate DRY
- **Bare generic types** (`dict`, `list`, `tuple`) — mypy strict requires type params
- **`Optional[X]` syntax** — use `X | None` (Python 3.10+)
- **Untyped test helpers** — mypy checks `tests/` too
- **Unsorted imports** — ruff isort: stdlib → third-party → local
- **Manual camelCase aliases in Pydantic** — let `AppBaseModel` handle conversion
- **Sync DB operations** — always `async def` + `await`
- **Wrong AuditAction for deactivate/reactivate** — use `AuditAction.DEACTIVATE` / `AuditAction.REACTIVATE`, NOT `DELETE` / `UPDATE`. Audit log `changes.new.deleted_at` must be ISO timestamp string (not `"deactivated"`)
- **`hasattr(enum, "value")` workaround for enum comparison** — when an entity field is `Mapped[SomeEnum]` (a `str` enum like `ExcuseStatus(str, enum.Enum)`), compare directly: `entity.status != ExcuseStatus.PENDING`. Do NOT use `entity.status.value if hasattr(entity.status, "value") else str(entity.status)` — this is defensive boilerplate that obscures intent. Python `str` enums support `==` comparison with both enum members and string values. Similarly, use `UserRole.PM` instead of `"pm"` for role comparisons — enum constants prevent typos and enable IDE refactoring
- **Exporting private `_`-prefixed functions** — functions/methods with `_` prefix are internal to the module. NEVER import or expose them outside the module. If external code needs the functionality, create a public function (without `_` prefix) that wraps or replaces it
- **Dead code / no-op assignments** — watch for assignments that are immediately overwritten (e.g., `x = compute(); x = other_value()`) or no-op operations (e.g., `.replace("_", "_")`). These indicate leftover code from refactoring. Remove the dead assignment entirely
- **SQLAlchemy operator precedence with `|` and `==`** — bitwise `|` has HIGHER precedence than `==` in Python. `User.team_id == subquery | other_filter` evaluates as `User.team_id == (subquery | other_filter)` — WRONG. Always wrap comparisons in parentheses: `(User.team_id == subquery) | other_filter`. This applies to all SQLAlchemy boolean combinations using `|` (OR) and `&` (AND)

## Business Logic & Spec Compliance

- **List endpoint returning only one mode when entity has multiple modes** — when an entity has multiple modes (e.g., `specific_date` + `repeating`), the list service method MUST query and combine results from ALL modes. Never filter to one mode and forget the others. Check the spec for all valid modes and ensure each has a corresponding repo query in the list operation
- **Missing scope enforcement on list endpoints for all roles** — when spec says "PM can only configure projects they manage", the scope check MUST apply to ALL operations including GET (list). A list endpoint without scope enforcement = data leak. For every role mentioned in the spec, verify: add → check, update → check, delete → check, AND list → check
- **Temporal split only updating old record without creating new one** — when spec describes a temporal split (close old record + create new record), the code MUST do BOTH: (1) update old record's `end_month`, AND (2) create a new record with new start/end. Only doing step 1 = half the spec implemented. Always return the NEW record in the response
- **Skipping temporal validation for one mode but enforcing for another** — when spec says "note edit: reject if anchor is completely in the past", this applies to ALL anchor modes (specific AND repeating). For repeating mode, "completely past" means `end_month < first_of_current_month`. Never skip validation for one mode just because the check uses different fields

## Cross-Layer Consistency (Spec ↔ API ↔ BE ↔ FE)

- **Spec → API → BE → FE pipeline must be in sync** — when US spec (Section 10 UI Rules) describes data displayed on a screen, ALL downstream artifacts must match:
  1. **API spec** (`docs/api/`) response table + read mapping must list every field the UI needs
  2. **BE response schema** (`models/responses/`) must declare those fields
  3. **BE service** must return those fields in the result dict
  4. **BE router** must pass them through to the response
  5. **FE types** (`types.ts`) must match BE schema exactly (same fields, same nullability)
     Before completing any layer, cross-check against the layer above it. If upstream docs are incomplete, update them first
- **Screen data requirements not traced to API fields** — when spec says "summary card shows: tên + mã NV + email", verify: does the API response include `employeeName`, `employeeCode`, `email`? If not → update API spec → update BE → update FE types
- **FE types adding nullability when API never returns null** — if BE schema has `field: str` (non-optional), FE type MUST be `field: string` (not `string | null`). Only add `| null` when BE explicitly marks field as `Optional`

## Cross-Layer Completeness (Auth / API / FE)

- **Auth response missing fields that FE pages need** — when a page (e.g., Team Anchor Days) needs `teamId`/`teamName` from the logged-in user, the auth response (BE `UserData` schema + `AuthService.google_callback`) MUST include those fields. Check: does the FE `UserData` type declare fields that the BE auth response doesn't return? If yes → add them to BE schema + populate in service
- **FE calls an API endpoint that doesn't exist in BE** — when implementing FE that calls a new endpoint (e.g., `GET /projects?role=pm`), verify the BE endpoint exists and is registered in `main.py`. If the endpoint only exists in MSW mocks, the feature will break in real environments. Always check: `grep -r "router = APIRouter(prefix=" backend/app/api/endpoints/` for the expected prefix

## Security & Input Validation

- **File size check relying only on `file.size` (Content-Length header)** — `UploadFile.size` comes from the `Content-Length` header, which clients can omit or fake. When `file.size` is `None` or `0`, a check like `if file.size and file.size > limit` is bypassed entirely. Always add a secondary check on `len(file_bytes)` AFTER `await file.read()` as defense-in-depth
- **JWT not validating `alg` header** — custom JWT implementations MUST validate that the `alg` field in the JWT header matches the expected algorithm (e.g., `HS256`). Without this, algorithm confusion attacks are possible (e.g., switching to `none` or RS256→HS256)
- **Rate limiting missing on auth endpoints** — auth endpoints (`/auth/login`, `/auth/callback`) MUST have rate limiting (e.g., `slowapi` with `10/minute`). Without it, brute-force attacks are trivial
- **Redis client not properly closed** — `get_redis_client()` MUST be an async generator that yields the client and calls `await client.aclose()` in the `finally` block. Creating a new client per request without closing it leaks connections. Dependency files that consume this must use `async for client in get_redis_client(): yield client`

## Infrastructure

- **Missing CORS middleware** — `main.py` MUST include `CORSMiddleware`. Without it, browser blocks cross-origin requests
- **Missing `redirect_slashes=False`** — `FastAPI()` must set `redirect_slashes=False`. Without it, trailing-slash URLs get 307 redirected, causing CORS and method issues with SPA frontends
- **Router collection routes with `"/"`** — use `""` (empty string) for collection endpoints, not `"/"`. With `redirect_slashes=False`, `"/"` won't match requests without trailing slash
- **Config settings without `.env.example`** — every new `config.py` field needs a corresponding `.env.example` entry
- **DB pool unconfigured** — `create_async_engine()` MUST set `pool_size`, `max_overflow`, `pool_timeout`, and `pool_pre_ping=True`. Default pool_size=5 may be too low for production, and stale connections are not detected without `pool_pre_ping`
- **Test-only dependencies in production deps** — packages used only in tests (e.g., `fakeredis`, `pytest-*`) MUST be in `[dependency-groups] dev`, not in `[project] dependencies`. Production Docker images should not include test packages
- **Docker dev .venv overwritten by container** — `docker-compose.dev.yml` binds `./backend:/app`, so container's `uv sync` overwrites host `.venv` with Linux symlinks → host pre-commit hooks break (`pre-commit not found`). Fix: add anonymous volume `- /app/.venv` in docker-compose to isolate container's venv. Recovery: `unset VIRTUAL_ENV && cd backend && uv venv --clear && uv sync --frozen && uv run pre-commit install`

---

## Historical Bug Timeline (Backend)

> Context cho **tại sao** rules tồn tại. Không phải enforcement — chỉ là lịch sử.

| US             | Bugs Found                                                                             | Rules Added To                            |
| -------------- | -------------------------------------------------------------------------------------- | ----------------------------------------- |
| US-2.5         | Auth copy-paste, Vietnamese enums, epoch sentinel, error hiding                        | common-mistakes                           |
| US-3.1         | Missing migration, app-level upsert                                                    | common-mistakes                           |
| US-10.2/10.3   | Single-mode query, missing scope on GET, temporal split half-done                      | common-mistakes                           |
| US-2.2         | Phase 9 skipped, direct DB in service, error codes scattered                           | common-mistakes, execute.md               |
| Security audit | Redis leak, JWT alg, rate limit, file size, DB pool, fakeredis                         | common-mistakes                           |
| US-4.3         | UniqueConstraint on enum vs FK, edited applied migration                               | api-layer Phase 1+7+9                     |
| US-4.4         | hasattr enum workaround, hardcoded role strings                                        | api-layer Phase 9i+9j                     |
| US-12.x        | Duplicate factories in deps files, `row[0]` on single-col SELECT, hardcoded `[]` scope | common-mistakes Architecture+Code Quality |
