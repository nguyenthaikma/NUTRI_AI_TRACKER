# General Backend Rules & Tech Stack

## 1. Core Technology

| Component           | Technology                                                                       |
| ------------------- | -------------------------------------------------------------------------------- |
| **Language**        | Python 3.13 (strictly use 3.13 features)                                         |
| **Framework**       | FastAPI                                                                          |
| **Package Manager** | `uv`                                                                             |
| **Database**        | PostgreSQL                                                                       |
| **ORM**             | SQLAlchemy 2.0 (Async) with `Mapped`/`mapped_column`                             |
| **Migrations**      | Alembic                                                                          |
| **Validation**      | Pydantic V2                                                                      |
| **Logging**         | structlog                                                                        |
| **Cache / Queue**   | Redis 7+ (session cache, Celery broker) + Celery 5 (async jobs, scheduled tasks) |
| **Task Scheduling** | Celery Beat (monthly cycle creation, eligibility batch, import session TTL)      |

## 2. Project Architecture (Layered)

See full directory layout: `.claude/skills/setup/references/backend-project-structure.md`

| Layer            | Directory                                                       | Responsibility                                                                                                                                                                                                                                                                                              |
| ---------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **API**          | `backend/app/api/endpoints/`                                    | HTTP routing, request validation, response serialization                                                                                                                                                                                                                                                    |
| **Service**      | `backend/app/services/`                                         | Business logic, orchestration                                                                                                                                                                                                                                                                               |
| **Repository**   | `backend/app/repositories/`                                     | Database CRUD operations                                                                                                                                                                                                                                                                                    |
| **Entity**       | `backend/app/models/entities/`                                  | SQLAlchemy ORM models (inherit `Base` from `base_entity.py`)                                                                                                                                                                                                                                                |
| **Schemas**      | `backend/app/models/requests/`, `backend/app/models/responses/` | Pydantic V2 models (inherit `AppBaseModel`)                                                                                                                                                                                                                                                                 |
| **Core**         | `backend/app/core/`                                             | Configuration (`config.py`), logging (`logging_config.py`), error codes (`error_codes.py`), error messages (`error_messages.py`), success messages (`success_messages.py`), shared constants (`constants.py`), enum re-exports (`enums.py`), Redis client (`redis_client.py`), Celery app (`celery_app.py`) |
| **Tasks**        | `backend/app/tasks/`                                            | Celery async jobs and scheduled tasks (Beat): cycle creation, eligibility batch, import session TTL                                                                                                                                                                                                         |
| **Exceptions**   | `backend/app/exceptions/`                                       | `AppError` base + global handlers                                                                                                                                                                                                                                                                           |
| **Dependencies** | `backend/app/dependencies/`                                     | FastAPI `Depends()` providers                                                                                                                                                                                                                                                                               |
| **Middleware**   | `backend/app/middleware/`                                       | Custom middleware                                                                                                                                                                                                                                                                                           |
| **Tests**        | `tests/`                                                        | `pytest` + `pytest-asyncio` test cases                                                                                                                                                                                                                                                                      |

## 3. Naming Conventions & Mapping (STRICT)

| Context                                | Convention      | Example                   |
| -------------------------------------- | --------------- | ------------------------- |
| **Database** (tables, columns)         | `snake_case`    | `users`, `created_at`     |
| **API Payloads** (JSON)                | `camelCase`     | `firstName`, `createdAt`  |
| **Python Code** (variables, functions) | `snake_case`    | `get_user_by_id`          |
| **Python Classes**                     | `PascalCase`    | `UserService`, `AppError` |
| **Python Files**                       | `snake_case.py` | `user_service.py`         |

> `AppBaseModel` handles `snake_case` -> `camelCase` conversion automatically. Do NOT define manual aliases.

### Enum Column Convention

- **Entity models**: Use `sa.Enum` (generic SQLAlchemy) — e.g., `Enum(MyEnum, name="my_type", values_callable=...)`
- **Alembic migrations**: Use `postgresql.ENUM(..., create_type=False)` + explicit `DO $$ CREATE TYPE ... END $$`
- **Reason**: `sa.Enum` does NOT support `create_type=False` (silently ignored). Only `postgresql.ENUM` supports it. Without it, asyncpg causes `DuplicateObjectError`.

### Transaction Pattern (STRICT)

- `get_db()` auto-commits on success and rolls back on exception — **never call `session.commit()` manually** in repository or service
- Repository uses `flush()` only (to populate auto-generated IDs within the current transaction)
- If request succeeds → `get_db()` commits. If exception → `get_db()` rolls back. This ensures atomicity per request

### CORS Middleware (STRICT)

- `main.py` MUST include `CORSMiddleware` with `settings.CORS_ORIGINS`
- Without CORS, browser blocks all cross-origin requests from SPA frontend (different port)
- `CORS_ORIGINS` is a comma-separated string in `config.py` (e.g., `http://localhost:5173,http://localhost:3000`)

### Trailing Slash Handling (STRICT)

- `main.py` MUST set `redirect_slashes=False` on the `FastAPI()` instance
- Without it, FastAPI returns 307 redirect for trailing-slash URLs (e.g., `/api/v1/users/` → `/api/v1/users`), which can cause unexpected behavior with SPA frontends and CORS
- Router collection routes use `""` (empty string), not `"/"` — e.g., `@router.get("")`
- Frontend API calls MUST NOT include trailing slashes in endpoint paths

## 4. RESTful API Standards

- Plural nouns for resources (e.g., `/api/v1/users`, not `/api/v1/user`)
- Proper HTTP methods: `GET` (read), `POST` (create), `PATCH` (partial update), `PUT` (full update), `DELETE` (remove)
- Proper status codes: `200` (OK), `201` (Created), `204` (No Content for DELETE)

## 5. Environment Variables

- All configuration settings live in `backend/app/core/config.py` (`Settings` class)
- When adding a new setting to `config.py`, **always** add a corresponding entry in `backend/.env.example` with a safe placeholder value (never real secrets)
- Keep `backend/.env.example` in sync with `config.py` — it serves as documentation for required env vars

## 6. Coding Standards & Documentation (STRICT)

- **Language**: All code comments, docstrings, and commit messages MUST be in **English**
- Vietnamese is ONLY allowed in external documentation (business docs) if explicitly requested
- Use `async def` for all DB operations and API endpoints
- 100% type hints on public functions and methods
- 4-space indentation, double quotes (Black/ruff formatter)

## 7. Pre-commit Compliance (MANDATORY)

> **Single source of truth**: `.claude/skills/api-layer/references/pre-commit-backend.md`
>
> All generated code — both `app/` and `tests/` — MUST pass 4 hooks: ruff lint, ruff format, mypy strict, pytest-cov.
> See the checklist for commands, key rules, and common failures.

## 8. Test Database (STRICT)

Tests run against **real PostgreSQL** via Docker Compose — never SQLite.

| Item                 | Value                                                   |
| -------------------- | ------------------------------------------------------- |
| **Config file**      | `docker-compose.test.yml` (project root)                |
| **Default URL**      | `postgresql+asyncpg://test:test@localhost:5433/test_db` |
| **Override env var** | `TEST_DATABASE_URL`                                     |

### Setup

```bash
docker-compose -f docker-compose.test.yml up -d
```

### Rules

- Entity models MUST use native PostgreSQL types (`ARRAY`, `JSONB`, `ENUM`, etc.) — no `with_variant()` or type swaps
- CHECK constraints belong in entity `__table_args__` (same as production)
- Tests MUST create parent records before inserting children (PostgreSQL enforces FK constraints)
- `conftest.py` creates tables once at session start, truncates per test for isolation
