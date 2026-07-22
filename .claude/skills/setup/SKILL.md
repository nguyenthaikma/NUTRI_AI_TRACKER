---
name: setup
description: Scaffold the initial fullstack project — FastAPI backend + React/Vite frontend — with Docker, base models, configuration, logging, exception handling, test setup, and frontend foundation. Use when starting a new project or need to bootstrap the foundational code structure.
---

# init-project

## Reference Files

Read these before executing the workflow:

- `.claude/skills/api-layer/references/backend-tech-stack.md` — backend architecture & naming conventions
- `.claude/skills/frontend-feature/references/frontend-tech-stack.md` — frontend architecture & naming conventions
- `.claude/rules/content-conventions.md` — language & code style
- `.claude/rules/security.md` — security rules (auto-loaded)
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `.claude/skills/setup/references/backend-project-structure.md` — backend project layout
- `.claude/skills/setup/references/backend-code-templates.md` — backend code templates
- `.claude/skills/setup/references/frontend-project-structure.md` — frontend project layout
- `.claude/skills/setup/references/frontend-code-templates.md` — frontend code templates
- `.claude/skills/setup/references/docker-code-templates.md` — Docker & docker-compose templates

## 1. Overview

Scaffold a production-ready fullstack project from scratch. This skill generates both **backend** and **frontend** foundations:

> **Placeholder:** Các template dùng `{{PROJECT_NAME}}`. Khi scaffold, thay `{{PROJECT_NAME}}` bằng tên project thật (README, `pyproject.toml`, i18n `appName`…).

**Backend (FastAPI)**:

- Package management (`uv` + `pyproject.toml`)
- Docker setup (multi-stage build + docker-compose with PostgreSQL)
- Code quality tooling (ruff, mypy, pre-commit)
- Base SQLAlchemy entities with naming conventions
- Base Pydantic models with camelCase auto-conversion
- Application configuration via `pydantic-settings`
- Structured logging with `structlog`
- Custom exception hierarchy + global exception handlers
- FastAPI application entry point
- Test setup with `pytest-asyncio` + `httpx`

**Frontend (React + Vite)**:

- Package management (`pnpm` + `package.json`)
- Build tooling (Vite + React Compiler)
- Code quality (ESLint + Prettier + TypeScript strict)
- Tailwind CSS + shadcn/ui configuration
- API client (fetch wrapper + TanStack Query)
- Routing (React Router v7 + ProtectedRoute)
- State management (Zustand)
- i18n (react-i18next — vi/en)
- MSW mock service workers (dev + test)
- Error Boundary
- Orval API codegen configuration

## 2. Usage

**Standalone** (when initializing a new project):

```text
/setup
```

**From sprint execute** (task type Setup):

```text
Read `.claude/skills/setup/SKILL.md` and follow the workflow.
```

## 3. Tools

| Tool    | Purpose                                                                        |
| ------- | ------------------------------------------------------------------------------ |
| `Read`  | Read reference files (tech-stack rules, security rules, templates)             |
| `Glob`  | Check if files/folders already exist to avoid overwriting                      |
| `Write` | Create new files (config, source code, etc.)                                   |
| `Edit`  | Update existing files (add dependency, register route, etc.)                   |
| `Bash`  | Run `uv sync`, `pnpm install`, `uv run alembic init`, and other setup commands |

## 4. Workflow

Execute these phases in strict order. **Phases 0–8** are for **Backend**, **Phases 9–12** are for **Frontend**.

---

### Phase 0 — Pre-flight Check

1. Read all Reference Files listed above
2. Check if project already has `pyproject.toml` or `backend/app/` folder
   - If exists: **STOP** and ask user whether to overwrite or skip existing parts
3. Check if project already has `frontend/package.json` or `frontend/src/` folder
   - If exists: **STOP** and ask user whether to overwrite or skip existing parts
   - If not exists: proceed

### Phase 1 — Backend Package Management

1. Generate `pyproject.toml` using `uv` with:
   - **Dependencies**: `fastapi`, `uvicorn[standard]`, `sqlalchemy[asyncio]`, `asyncpg`, `alembic`, `pydantic-settings`, `structlog`
   - **Dev dependencies**: `ruff`, `mypy`, `pytest`, `pytest-asyncio`, `pytest-cov`, `pre-commit`, `httpx`
   - **Tool config**: `[tool.coverage.run] concurrency = ["greenlet", "thread"]` (required for async coverage tracking)
   - **Mypy exclude**: `exclude = ["alembic/"]` in `[tool.mypy]` (alembic/env.py is auto-generated boilerplate, skip type checking)
2. Run `uv sync` to install dependencies

### Phase 2 — Docker Setup

Create all Docker files following `references/docker-code-templates.md`:

| #   | File                                     | Description                                                                             |
| --- | ---------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | `backend/Dockerfile`                     | Multi-stage: `python:3.13-slim` + uv → minimal runtime                                  |
| 2   | `frontend/Dockerfile`                    | Multi-stage: `node:22-alpine` + pnpm → `nginx:alpine`                                   |
| 3   | `frontend/nginx.conf`                    | SPA fallback + API proxy (`/api/` → backend) + static caching                           |
| 4   | `docker-compose.yml` (project root)      | Production: `app` (backend:8000) + `web` (frontend:3000/nginx) + `db` (PostgreSQL:5432) |
| 5   | `backend/Dockerfile.dev`                 | Dev: single stage with all deps, no multi-stage                                         |
| 6   | `frontend/Dockerfile.dev`                | Dev: Vite dev server with HMR                                                           |
| 7   | `docker-compose.dev.yml` (project root)  | Dev overrides: volume mounts, `--reload`, auto migration, Vite HMR on :5173             |
| 8   | `docker-compose.test.yml` (project root) | Test DB: PostgreSQL 16-alpine on port 5433, tmpfs for speed, healthcheck                |

### Phase 3 — Code Quality

1. Create `.pre-commit-config.yaml` with all hooks using `repo: local` + `language: system`:
   - **Backend** (run via `uv run` from `backend/`): `ruff` (lint + format), `mypy` (with `exclude: "^backend/alembic/"`), `pytest-cov` (min 80% coverage)
   - **Frontend** (run via `pnpm` from `frontend/`): `eslint`, `prettier` (format check), `tsc` (TypeScript check), `vitest` (min 80% coverage)
2. Create `backend/.gitignore` with standard Python ignores (`.env`, `__pycache__`, `.pytest_cache`, `.venv`, `.mypy_cache`)

### Phase 4 — Backend Environment Configuration

1. Create `backend/.env.example` (NO real credentials):

   ```env
   # Application Settings
   ENVIRONMENT=development
   LOG_LEVEL=INFO

   # Database Configuration
   DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/app_db
   ```

2. Create `backend/.env` by copying from `.env.example` (for local development)
3. Verify `.env` is in `backend/.gitignore`
4. **IMPORTANT**: Do NOT create `.env` or `.env.example` at project root. All env files live inside `backend/`

### Phase 5 — Backend Base Code (follow templates exactly)

Create files following the code templates in `references/backend-code-templates.md`:

| #   | File                                               | Description                                            |
| --- | -------------------------------------------------- | ------------------------------------------------------ |
| 1   | `backend/app/__init__.py`                          | Empty init                                             |
| 2   | `backend/app/models/__init__.py`                   | Empty init                                             |
| 3   | `backend/app/models/entities/__init__.py`          | Empty init                                             |
| 4   | `backend/app/models/entities/base_entity.py`       | SQLAlchemy `Base` with PostgreSQL naming conventions   |
| 5   | `backend/app/models/app_base_model.py`             | Pydantic `AppBaseModel` with camelCase alias           |
| 6   | `backend/app/core/__init__.py`                     | Empty init                                             |
| 7   | `backend/app/core/config.py`                       | `Settings` class via `pydantic-settings`               |
| 8   | `backend/app/core/database.py`                     | Async engine, session factory, `get_db` dependency     |
| 9   | `backend/app/core/logging_config.py`               | `structlog` setup (JSON in production, Console in dev) |
| 10  | `backend/app/dependencies/db_deps.py`              | `DatabaseDep` typed alias for DB session injection     |
| 11  | `backend/app/exceptions/__init__.py`               | Empty init                                             |
| 12  | `backend/app/exceptions/base.py`                   | `AppError` base class                                  |
| 13  | `backend/app/exceptions/handlers.py`               | Global exception handlers                              |
| 14  | `backend/app/models/responses/health_responses.py` | Health response schema                                 |
| 15  | `backend/app/api/endpoints/health.py`              | Health check endpoint                                  |
| 16  | `backend/app/main.py`                              | FastAPI app entry point (includes health router)       |
| 17  | `backend/README.md`                                | Getting started, tech stack, project structure         |

### Phase 6 — Backend Test Setup & Initial Tests

Create test infrastructure and tests for all base code generated in Phase 5:

| #   | File                                  | Tests for                                                                            |
| --- | ------------------------------------- | ------------------------------------------------------------------------------------ |
| 1   | `tests/__init__.py`                   | Empty init                                                                           |
| 2   | `tests/conftest.py`                   | Shared fixtures (db engine, session, HTTP client)                                    |
| 3   | `tests/api/__init__.py`               | Empty init                                                                           |
| 4   | `tests/api/test_health.py`            | Health endpoint: healthy + unhealthy DB branches                                     |
| 5   | `tests/models/__init__.py`            | Empty init                                                                           |
| 6   | `tests/models/test_app_base_model.py` | camelCase serialization/deserialization, `from_attributes`                           |
| 7   | `tests/test_exception_handlers.py`    | `AppError` attributes + all 4 handlers (AppError, validation, SQLAlchemy, unhandled) |
| 8   | `tests/core/__init__.py`              | Empty init                                                                           |
| 9   | `tests/core/test_logging_config.py`   | `setup_logging()` dev + production modes, `get_logger()`                             |
| 10  | `tests/core/test_database.py`         | `get_db` yields `AsyncSession`                                                       |
| 11  | `tests/test_main.py`                  | Lifespan triggers `setup_logging()`                                                  |

Key requirements:

- `conftest.py`: Docker Compose PostgreSQL test engine (`postgresql+asyncpg://test:test@localhost:5433/test_db`), `AsyncSession` injection, `httpx.AsyncClient` with `get_db` override and `raise_app_exceptions=False`, TRUNCATE CASCADE isolation between tests
- Every generated base code file with behavior must have a corresponding test
- Configure `asyncio_mode = "auto"` in `pyproject.toml` `[tool.pytest.ini_options]` so async tests need only `async def` (no `@pytest.mark.asyncio` decorator)
- All comments in English

### Phase 7 — Alembic Init

1. Run `uv run alembic init alembic`
2. Update `alembic/env.py`:
   - Import `Base.metadata` as `target_metadata`
   - Configure async engine from `settings.DATABASE_URL`
   - Import `Connection` from `sqlalchemy` and type `do_run_migrations(connection: Connection)` for mypy compliance

### Phase 8 — Backend Verification

1. Check all files created successfully via `Glob`
2. **Lint & format**: `cd backend && uv run ruff check app/ tests/ --fix && uv run ruff format app/ tests/`
3. **Type check**: `cd backend && uv run mypy app/ tests/ --show-error-codes`
4. **Import check**: `cd backend && uv run python -c "from app.main import app; print('OK')"`
5. **Tests + coverage**: `cd backend && uv run pytest --cov=app --cov-fail-under=80 -v --tb=short`
6. **Docker validate**: `docker-compose config -q` (if docker-compose.yml created)

> All generated code (app + tests) MUST pass ruff lint/format, mypy type check, and all tests must pass. Fix any issues before proceeding to frontend.

---

### Phase 9 — Frontend Package Management

1. Create `frontend/package.json` with exact versions (no `^` prefix) using template from `references/frontend-code-templates.md`
   - **Dependencies**: `react`, `react-dom`, `react-router-dom`, `@tanstack/react-query`, `@tanstack/react-table`, `zustand`, `react-hook-form`, `zod`, `@hookform/resolvers`, `i18next`, `react-i18next`, `dayjs`, `clsx`, `tailwind-merge`, `class-variance-authority`
   - **Dev dependencies**: `typescript`, `vite`, `@vitejs/plugin-react`, `babel-plugin-react-compiler`, `eslint`, `prettier`, `tailwindcss`, `postcss`, `autoprefixer`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `msw`, `@playwright/test`, `orval`, `eslint-config-prettier`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `typescript-eslint`, `globals`, `@types/react`, `@types/react-dom`, `@types/node`
2. Run `cd frontend && pnpm install` to install dependencies
3. Initialize MSW service worker: `cd frontend && pnpm dlx msw init public/ --save`

### Phase 10 — Frontend Configuration Files

Create all configuration files following `references/frontend-code-templates.md`:

| #   | File                               | Description                                            |
| --- | ---------------------------------- | ------------------------------------------------------ |
| 1   | `frontend/vite.config.ts`          | Vite + React Compiler + path alias                     |
| 2   | `frontend/tsconfig.json`           | Base TS config with path aliases                       |
| 3   | `frontend/tsconfig.app.json`       | App TS config (strict, ES2022, DOM)                    |
| 4   | `frontend/tsconfig.node.json`      | Build tools TS config (ES2023)                         |
| 5   | `frontend/eslint.config.js`        | ESLint flat config (TS + React Hooks + Prettier)       |
| 6   | `frontend/tailwind.config.js`      | Tailwind CSS content paths                             |
| 7   | `frontend/postcss.config.js`       | PostCSS (tailwindcss + autoprefixer)                   |
| 8   | `frontend/.prettierrc`             | Prettier (2-space, semi, single quotes, 100 width)     |
| 9   | `frontend/.prettierignore`         | Prettier ignore (dist, node_modules)                   |
| 10  | `frontend/components.json`         | shadcn/ui config (new-york style)                      |
| 11  | `frontend/orval.config.ts`         | Orval API codegen (react-query, tags-split)            |
| 12  | `frontend/index.html`              | Vite entry HTML                                        |
| 13  | `frontend/.gitignore`              | Git ignore (.env, dist, node_modules, src/generated/)  |
| 14  | `frontend/.env.example`            | Environment template (NO real credentials)             |
| 15  | `frontend/.env`                    | Copy from `.env.example` for local development         |
| 16  | `frontend/.vscode/settings.json`   | Format on save, ESLint auto fix, Tailwind IntelliSense |
| 17  | `frontend/.vscode/extensions.json` | Recommended extensions (ESLint, Prettier, Tailwind)    |

### Phase 11 — Frontend Source Code

Create all source files following `references/frontend-code-templates.md`:

| #   | File                                        | Description                                    |
| --- | ------------------------------------------- | ---------------------------------------------- |
| 1   | `frontend/src/main.tsx`                     | Bootstrap (MSW in dev, createRoot)             |
| 2   | `frontend/src/App.tsx`                      | Root (ErrorBoundary + QueryClient + Router)    |
| 3   | `frontend/src/index.css`                    | Tailwind directives                            |
| 4   | `frontend/src/config/env.ts`                | Environment variables                          |
| 5   | `frontend/src/config/apiClient.ts`          | fetch wrapper (JWT, error handling)            |
| 6   | `frontend/src/config/queryClient.ts`        | TanStack Query defaults + global error handler |
| 7   | `frontend/src/routes/index.tsx`             | createBrowserRouter skeleton                   |
| 8   | `frontend/src/routes/ProtectedRoute.tsx`    | Auth guard (Outlet wrapper)                    |
| 9   | `frontend/src/store/index.ts`               | Zustand useAppStore                            |
| 10  | `frontend/src/components/ErrorBoundary.tsx` | React Error Boundary                           |
| 11  | `frontend/src/lib/utils.ts`                 | cn() — clsx + tailwind-merge                   |
| 12  | `frontend/src/utils/uploadWithProgress.ts`  | XHR upload with progress                       |
| 13  | `frontend/src/mocks/browser.ts`             | MSW setupWorker()                              |
| 14  | `frontend/src/mocks/handlers.ts`            | MSW handlers barrel export                     |
| 15  | `frontend/src/mocks/server.ts`              | MSW setupServer() for testing                  |
| 16  | `frontend/src/i18n/index.ts`                | i18next configuration                          |
| 17  | `frontend/src/i18n/locales/vi.json`         | Vietnamese translations                        |
| 18  | `frontend/src/i18n/locales/en.json`         | English translations                           |
| 19  | `frontend/README.md`                        | Getting started, tech stack, project structure |

Create `.gitkeep` placeholder files in empty directories:

| #   | Directory                     |
| --- | ----------------------------- |
| 1   | `frontend/src/types/`         |
| 2   | `frontend/src/hooks/`         |
| 3   | `frontend/src/layouts/`       |
| 4   | `frontend/src/pages/`         |
| 5   | `frontend/src/assets/`        |
| 6   | `frontend/src/components/ui/` |

### Phase 12 — Frontend Verification

1. Check all files created successfully via `Glob`
2. **TypeScript check**: `cd frontend && pnpm tsc -b --noEmit`
3. **Lint**: `cd frontend && pnpm eslint .`
4. **Format check**: `cd frontend && pnpm prettier --check "src/**/*.{ts,tsx,css}"`
5. **Dev server smoke test**: `cd frontend && timeout 10 pnpm vite --host 2>&1 | head -20` (verify it starts without errors)

> All generated code MUST pass TypeScript, ESLint, and Prettier checks. Fix any issues before marking setup as done.

---

## 5. Output Specifications

**Language**: Code and comments in English (per `content-conventions.md`)

**Backend Structure**: See `references/backend-project-structure.md` for the complete directory layout

**Backend Templates**: See `references/backend-code-templates.md` for exact implementations

**Frontend Structure**: See `references/frontend-project-structure.md` for the complete directory layout

**Frontend Templates**: See `references/frontend-code-templates.md` for exact implementations

## 6. Success Criteria

**BACKEND SUCCESS**:

- All files from Phase 5 and Phase 6 tables are created
- `uv sync` completes without errors
- `docker-compose config` validates successfully
- FastAPI app imports without errors
- All tests pass with `pytest --cov=app --cov-fail-under=80`
- `.env` is in `backend/.gitignore`
- No hardcoded credentials anywhere

**FRONTEND SUCCESS**:

- All files from Phase 10, Phase 11 tables are created
- `pnpm install` completes without errors
- `tsc -b --noEmit` passes (no TypeScript errors)
- `eslint .` passes (no lint errors)
- `prettier --check` passes (all files formatted)
- Vite dev server starts without errors
- `src/generated/` is in `frontend/.gitignore`

**FAILURE**:

- Missing `__init__.py` files in backend (import errors)
- Hardcoded database URL (not from env)
- `.env` committed or not in `backend/.gitignore`
- Tests cannot be collected
- Synchronous database operations (must be async)
- TypeScript errors in frontend
- Missing path alias `@/` configuration
- Hardcoded user-facing strings (should use i18n)
