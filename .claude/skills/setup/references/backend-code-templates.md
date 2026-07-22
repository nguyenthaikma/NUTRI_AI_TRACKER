# Base Code Templates

Code templates for the init-project skill. Copy these exactly when scaffolding a new project.

---

## 1. Base Entity (`backend/app/models/entities/base_entity.py`)

```python
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import MetaData

POSTGRES_INDEXES_NAMING_CONVENTION = {
    "ix": "ix_%(column_0_label)s",
    "uq": "uq_%(table_name)s_%(column_0_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=POSTGRES_INDEXES_NAMING_CONVENTION)
```

---

## 2. Base Pydantic Model (`backend/app/models/app_base_model.py`)

```python
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class AppBaseModel(BaseModel):
    """
    Base model for all Pydantic requests and responses.
    Automatically converts snake_case in Python to camelCase in JSON.
    """

    model_config = ConfigDict(
        alias_generator=to_camel,
        populate_by_name=True,
        from_attributes=True,
    )
```

---

## 3. Configuration (`backend/app/core/config.py`)

```python
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings managed by pydantic-settings."""

    ENVIRONMENT: str = "development"
    LOG_LEVEL: str = "INFO"
    DATABASE_URL: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/app_db",
        description="PostgreSQL database connection URL",
    )

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
        env_ignore_empty=True,
    )


settings = Settings()
```

---

## 4. Database Configuration (`backend/app/core/database.py`)

```python
from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import settings

engine = create_async_engine(settings.DATABASE_URL, echo=False)

async_session_factory = async_sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False
)


async def get_db() -> AsyncIterator[AsyncSession]:
    """Yield an async database session for FastAPI dependency injection.

    Auto-commits on success; rolls back on exception.
    """
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
```

---

## 5. Database Dependency (`backend/app/dependencies/db_deps.py`)

```python
from typing import Annotated, TypeAlias

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

DatabaseDep: TypeAlias = Annotated[AsyncSession, Depends(get_db)]
```

---

## 6. Logging Configuration (`backend/app/core/logging_config.py`)

```python
import logging
import structlog
from app.core.config import settings


def setup_logging() -> None:
    """Configure structlog: JSON in production, console in development."""
    shared_processors: list[structlog.types.Processor] = [
        structlog.contextvars.merge_contextvars,
        structlog.stdlib.add_log_level,
        structlog.stdlib.add_logger_name,
        structlog.processors.TimeStamper(fmt="iso"),
        structlog.processors.StackInfoRenderer(),
        structlog.processors.UnicodeDecoder(),
    ]

    renderer: structlog.types.Processor
    if settings.ENVIRONMENT == "production":
        renderer = structlog.processors.JSONRenderer()
    else:
        renderer = structlog.dev.ConsoleRenderer()

    structlog.configure(
        processors=[
            *shared_processors,
            structlog.stdlib.ProcessorFormatter.wrap_for_formatter,
        ],
        logger_factory=structlog.stdlib.LoggerFactory(),
        wrapper_class=structlog.stdlib.BoundLogger,
        cache_logger_on_first_use=True,
    )

    formatter = structlog.stdlib.ProcessorFormatter(
        processors=[
            structlog.stdlib.ProcessorFormatter.remove_processors_meta,
            renderer,
        ],
    )

    handler = logging.StreamHandler()
    handler.setFormatter(formatter)

    root_logger = logging.getLogger()
    root_logger.handlers.clear()
    root_logger.addHandler(handler)
    root_logger.setLevel(settings.LOG_LEVEL)


def get_logger(name: str) -> structlog.stdlib.BoundLogger:
    """Get a named structlog logger."""
    return structlog.get_logger(name)  # type: ignore[no-any-return]
```

---

## 7. Base Exception (`backend/app/exceptions/base.py`)

```python
class AppError(Exception):
    """
    Base class for all custom application exceptions.
    Use this to raise business logic errors.
    """

    def __init__(
        self,
        code: str,
        message: str,
        status_code: int = 400,
    ) -> None:
        self.code = code
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)
```

---

## 8. Global Exception Handlers (`backend/app/exceptions/handlers.py`)

> **Error response format** follows `content-conventions.md`: `{ "error": { "code": "ERROR_CODE", "message": "..." } }`

```python
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import SQLAlchemyError

from app.exceptions.base import AppError
from app.core.logging_config import get_logger

logger = get_logger(__name__)


def _error_response(status_code: int, code: str, message: str) -> JSONResponse:
    """Build a standardized error response."""
    return JSONResponse(
        status_code=status_code,
        content={"error": {"code": code, "message": message}},
    )


def setup_exception_handlers(app: FastAPI) -> None:
    """Register all global exception handlers for the FastAPI application."""

    @app.exception_handler(AppError)
    async def app_exception_handler(
        request: Request, exc: AppError
    ) -> JSONResponse:
        """Handle custom business logic exceptions."""
        logger.warning(
            "Application error",
            path=request.url.path,
            status_code=exc.status_code,
            code=exc.code,
            message=exc.message,
        )
        return _error_response(exc.status_code, exc.code, exc.message)

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        """Handle Pydantic validation errors."""
        logger.warning(
            "Validation error", path=request.url.path, errors=exc.errors()
        )
        return _error_response(
            status.HTTP_422_UNPROCESSABLE_ENTITY,
            "VALIDATION_ERROR",
            "Validation Error",
        )

    @app.exception_handler(SQLAlchemyError)
    async def sqlalchemy_exception_handler(
        request: Request, exc: SQLAlchemyError
    ) -> JSONResponse:
        """Handle database-related errors securely."""
        logger.error("Database error", path=request.url.path, exc_info=exc)
        return _error_response(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "DATABASE_ERROR",
            "Internal Database Error",
        )

    @app.exception_handler(Exception)
    async def generic_exception_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        """Fallback handler for any unhandled exceptions."""
        logger.error(
            "Unhandled server error", path=request.url.path, exc_info=exc
        )
        return _error_response(
            status.HTTP_500_INTERNAL_SERVER_ERROR,
            "INTERNAL_ERROR",
            "Internal Server Error",
        )
```

---

## 9. Health Response Schema (`backend/app/models/responses/health_responses.py`)

```python
from app.models.app_base_model import AppBaseModel


class HealthResponse(AppBaseModel):
    status: str
    database: str
```

---

## 10. Health Endpoint (`backend/app/api/endpoints/health.py`)

```python
from fastapi import APIRouter, status
from sqlalchemy import text

from app.dependencies.db_deps import DatabaseDep
from app.models.responses.health_responses import HealthResponse

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    status_code=status.HTTP_200_OK,
)
async def health_check(db: DatabaseDep) -> HealthResponse:
    """Check application and database health."""
    try:
        await db.execute(text("SELECT 1"))
        db_status = "healthy"
    except Exception:
        db_status = "unhealthy"

    return HealthResponse(status="ok", database=db_status)
```

---

## 11. Main Application (`backend/app/main.py`)

```python
from contextlib import asynccontextmanager
from collections.abc import AsyncIterator

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from app.api.endpoints.health import router as health_router
from app.core.config import settings
from app.core.logging_config import setup_logging
from app.exceptions.handlers import setup_exception_handlers


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Application lifespan events."""
    setup_logging()
    yield


app = FastAPI(
    title="App API",
    version="0.1.0",
    lifespan=lifespan,
    redirect_slashes=False,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

setup_exception_handlers(app)

app.include_router(health_router, prefix="/api/v1")
```

---

## 12. Test Fixtures (`tests/conftest.py`)

**Prerequisites**: Start test PostgreSQL via Docker Compose before running tests:

```bash
docker compose -f docker-compose.test.yml up -d --wait
```

```python
import asyncio
import os
from collections.abc import AsyncIterator, Iterator

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

TEST_DATABASE_URL = "postgresql+asyncpg://test:test@localhost:5433/test_db"

os.environ["DATABASE_URL"] = TEST_DATABASE_URL
os.environ["ENVIRONMENT"] = "testing"
os.environ.setdefault("JWT_SECRET_KEY", "test-secret-key-for-unit-tests")

# Import app AFTER env vars are set
from app.main import app  # noqa: E402
from app.models.entities.base_entity import Base  # noqa: E402

_TABLE_NAMES = list(Base.metadata.tables.keys())


def _run_ddl(*, create: bool) -> None:
    """Run DDL (create/drop) via a throwaway event loop (module-level safe)."""

    async def _do() -> None:
        engine = create_async_engine(TEST_DATABASE_URL, echo=False)
        async with engine.begin() as conn:
            if create:
                await conn.run_sync(Base.metadata.create_all)
            else:
                await conn.run_sync(Base.metadata.drop_all)
        await engine.dispose()

    asyncio.run(_do())


# Create tables once at module load time
_run_ddl(create=True)


@pytest.fixture(scope="session")
def anyio_backend() -> str:
    return "asyncio"


@pytest.fixture(scope="session", autouse=True)
def _teardown_tables() -> Iterator[None]:
    """Drop all tables after the entire test session."""
    yield
    _run_ddl(create=False)


@pytest.fixture
async def db_engine() -> AsyncIterator[AsyncEngine]:
    """Function-scoped engine — each test gets its own event-loop-bound engine."""
    engine = create_async_engine(TEST_DATABASE_URL, echo=False, pool_size=5)
    yield engine
    # TRUNCATE all tables for test isolation
    async with engine.begin() as conn:
        if _TABLE_NAMES:
            tables_csv = ", ".join(f'"{t}"' for t in _TABLE_NAMES)
            await conn.execute(text(f"TRUNCATE {tables_csv} CASCADE"))
    await engine.dispose()


@pytest.fixture
async def db_session(db_engine: AsyncEngine) -> AsyncIterator[AsyncSession]:
    """Create a test database session."""
    session_factory = async_sessionmaker(
        db_engine, class_=AsyncSession, expire_on_commit=False
    )
    async with session_factory() as session:
        yield session


@pytest.fixture
async def client(db_session: AsyncSession) -> AsyncIterator[AsyncClient]:
    """Create a test HTTP client with DB session override."""

    async def override_get_db() -> AsyncIterator[AsyncSession]:
        yield db_session

    from app.core.database import get_db

    app.dependency_overrides[get_db] = override_get_db

    transport = ASGITransport(app=app, raise_app_exceptions=False)
    async with AsyncClient(transport=transport, base_url="http://test") as c:
        yield c

    app.dependency_overrides.clear()
```

---

## 13. Pre-commit Configuration (`.pre-commit-config.yaml`)

```yaml
repos:
  - repo: local
    hooks:
      # === Backend (Python) ===
      - id: ruff
        name: ruff lint
        entry: bash -c 'cd backend && uv run ruff check --fix "$@"' --
        language: system
        types: [python]

      - id: ruff-format
        name: ruff format
        entry: bash -c 'cd backend && uv run ruff format "$@"' --
        language: system
        types: [python]

      - id: mypy
        name: mypy type check
        entry: bash -c 'cd backend && uv run mypy "$@"' --
        language: system
        types: [python]
        exclude: "^backend/alembic/"

      - id: pytest-cov
        name: pytest coverage check
        entry: bash -c 'cd backend && uv run pytest --cov=app --cov-fail-under=80 -q'
        language: system
        pass_filenames: false
        always_run: true

      # === Frontend (TypeScript) ===
      - id: eslint
        name: eslint
        entry: bash -c 'cd frontend && pnpm eslint "$@"' --
        language: system
        types_or: [ts, tsx]

      - id: prettier
        name: prettier format check
        entry: bash -c 'cd frontend && pnpm prettier --check "$@"' --
        language: system
        types_or: [ts, tsx]

      - id: tsc
        name: typescript check
        entry: bash -c 'cd frontend && pnpm tsc -b --noEmit'
        language: system
        types_or: [ts, tsx]
        pass_filenames: false
        always_run: true

      - id: vitest
        name: vitest coverage check
        entry: bash -c 'cd frontend && pnpm vitest run --coverage --coverage.thresholds.lines=80'
        language: system
        pass_filenames: false
        always_run: true
```

---

## 14. Test — Health API (`tests/api/test_health.py`)

> Tests the health endpoint created in template #10. Covers both healthy and unhealthy DB branches.

```python
from collections.abc import AsyncIterator
from unittest.mock import AsyncMock

import pytest
from httpx import AsyncClient
async def test_health_check_returns_ok(client: AsyncClient) -> None:
    """Health endpoint returns 200 with healthy status."""
    response = await client.get("/api/v1/health")

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["database"] == "healthy"
async def test_health_check_returns_unhealthy_when_db_fails(
    client: AsyncClient,
) -> None:
    """Health endpoint returns unhealthy when DB query fails."""
    from app.core.database import get_db
    from app.main import app

    async def broken_db() -> AsyncIterator[AsyncMock]:
        session = AsyncMock()
        session.execute.side_effect = Exception("connection refused")
        yield session

    app.dependency_overrides[get_db] = broken_db

    response = await client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json()["database"] == "unhealthy"
```

---

## 15. Test — AppBaseModel camelCase (`tests/models/test_app_base_model.py`)

> Tests that `AppBaseModel` converts snake_case Python fields to camelCase JSON.

```python
from app.models.app_base_model import AppBaseModel


class SampleModel(AppBaseModel):
    first_name: str
    last_name: str


def test_serialization_uses_camel_case() -> None:
    """AppBaseModel serializes snake_case fields to camelCase JSON keys."""
    model = SampleModel(first_name="John", last_name="Doe")
    data = model.model_dump(by_alias=True)

    assert "firstName" in data
    assert "lastName" in data
    assert "first_name" not in data


def test_deserialization_accepts_camel_case() -> None:
    """AppBaseModel deserializes camelCase JSON keys to snake_case fields."""
    model = SampleModel.model_validate({"firstName": "Jane", "lastName": "Doe"})

    assert model.first_name == "Jane"
    assert model.last_name == "Doe"


def test_deserialization_accepts_snake_case() -> None:
    """AppBaseModel also accepts snake_case input (populate_by_name=True)."""
    model = SampleModel.model_validate({"first_name": "Bob", "last_name": "Smith"})

    assert model.first_name == "Bob"


def test_from_attributes_mode() -> None:
    """AppBaseModel can be created from ORM-like objects with attributes."""

    class FakeORM:
        first_name = "Alice"
        last_name = "Wonder"

    model = SampleModel.model_validate(FakeORM(), from_attributes=True)

    assert model.first_name == "Alice"
```

---

## 16. Test — Exception Handlers (`tests/exceptions/test_exception_handlers.py`)

> Tests `AppError` attributes and all global exception handlers (AppError, validation, SQLAlchemy, unhandled).

```python
import pytest
from httpx import AsyncClient
from sqlalchemy.exc import SQLAlchemyError

from app.exceptions.base import AppError


def test_app_error_attributes() -> None:
    """AppError stores code, message, and status_code."""
    err = AppError(code="NOT_FOUND", message="Item not found", status_code=404)

    assert err.code == "NOT_FOUND"
    assert err.message == "Item not found"
    assert err.status_code == 404
    assert str(err) == "Item not found"


def test_app_error_default_status_code() -> None:
    """AppError defaults to status_code 400."""
    err = AppError(code="BAD_REQUEST", message="Invalid input")

    assert err.status_code == 400
async def test_app_error_handler(client: AsyncClient) -> None:
    """AppError returns standardized error response."""
    from app.main import app

    @app.get("/test-app-error")
    async def raise_app_error() -> None:
        raise AppError(code="TEST_ERROR", message="Test error message", status_code=400)

    response = await client.get("/test-app-error")

    assert response.status_code == 400
    data = response.json()
    assert data["error"]["code"] == "TEST_ERROR"
    assert data["error"]["message"] == "Test error message"
async def test_validation_error_handler(client: AsyncClient) -> None:
    """Validation error returns 422 with VALIDATION_ERROR code."""
    from pydantic import BaseModel

    from app.main import app

    class StrictBody(BaseModel):
        name: str

    @app.post("/test-validation")
    async def endpoint_with_body(body: StrictBody) -> StrictBody:
        return body

    response = await client.post(
        "/test-validation",
        content="not valid json",
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 422
    assert response.json()["error"]["code"] == "VALIDATION_ERROR"
async def test_sqlalchemy_error_handler(client: AsyncClient) -> None:
    """SQLAlchemy error returns 500 with DATABASE_ERROR code."""
    from app.main import app

    @app.get("/test-db-error")
    async def raise_db_error() -> None:
        raise SQLAlchemyError("connection lost")

    response = await client.get("/test-db-error")

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "DATABASE_ERROR"
async def test_unhandled_exception_handler(client: AsyncClient) -> None:
    """Unhandled exception returns 500 with INTERNAL_ERROR code."""
    from app.main import app

    @app.get("/test-unhandled")
    async def raise_unhandled() -> None:
        raise RuntimeError("Unexpected failure")

    response = await client.get("/test-unhandled")

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "INTERNAL_ERROR"
```

---

## 17. Test — Logging Configuration (`tests/core/test_logging_config.py`)

> Tests `setup_logging()` in both development and production modes, and `get_logger()`.

```python
import logging

import pytest

from app.core.logging_config import get_logger, setup_logging


def test_setup_logging_development() -> None:
    """setup_logging configures console renderer in development."""
    setup_logging()

    root = logging.getLogger()
    assert len(root.handlers) > 0


def test_setup_logging_production(monkeypatch: pytest.MonkeyPatch) -> None:
    """setup_logging configures JSON renderer in production."""
    monkeypatch.setattr("app.core.logging_config.settings.ENVIRONMENT", "production")
    setup_logging()

    root = logging.getLogger()
    assert len(root.handlers) > 0


def test_get_logger_returns_bound_logger() -> None:
    """get_logger returns a structlog BoundLogger instance."""
    logger = get_logger("test_module")
    assert logger is not None
```

---

## 18. Test — Main Lifespan (`tests/test_main.py`)

> Tests that the application lifespan context manager triggers `setup_logging()`.

```python
import pytest

from app.main import app, lifespan
async def test_lifespan_initializes_logging() -> None:
    """App lifespan triggers setup_logging on startup."""
    async with lifespan(app):
        pass
```

---

## 19. Test — Database Session (`tests/core/test_database.py`)

> Tests that `get_db` yields a real `AsyncSession` instance.

```python
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
async def test_get_db_yields_session() -> None:
    """get_db yields an AsyncSession instance."""
    async for session in get_db():
        assert isinstance(session, AsyncSession)
        break
```

---

## 20. README (`backend/README.md`)

`````markdown
# Backend — {{PROJECT_NAME}}

FastAPI backend for {{PROJECT_NAME}}.

## Tech Stack

| Component       | Technology             |
| --------------- | ---------------------- |
| Language        | Python 3.13            |
| Framework       | FastAPI                |
| ORM             | SQLAlchemy 2.0 (Async) |
| Database        | PostgreSQL             |
| Migrations      | Alembic                |
| Validation      | Pydantic V2            |
| Logging         | structlog              |
| Package Manager | uv                     |

## Getting Started

### Prerequisites

- Python 3.13+
- [uv](https://docs.astral.sh/uv/) package manager
- PostgreSQL 16+

### Installation

```bash
cd backend
uv sync
```

### Environment

```bash
cp .env.example .env
# Edit .env with your database credentials
```

### Run Development Server

```bash
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs available at: http://localhost:8000/docs

### Database Migrations

```bash
# Create a new migration
uv run alembic revision --autogenerate -m "description"

# Apply migrations
uv run alembic upgrade head
```

## Code Quality

```bash
# Lint & format
uv run ruff check app/ tests/ --fix
uv run ruff format app/ tests/

# Type check
uv run mypy app/ tests/ --show-error-codes

# Run tests with coverage
uv run pytest --cov=app --cov-fail-under=80 -v --tb=short
```

## Project Structure

```text
backend/
├── app/
│   ├── api/endpoints/      # HTTP routing
│   ├── core/               # Config, database, logging
│   ├── dependencies/       # FastAPI Depends() providers
│   ├── exceptions/         # AppError + global handlers
│   ├── middleware/          # Custom middleware
│   ├── models/
│   │   ├── entities/       # SQLAlchemy ORM models
│   │   ├── requests/       # Pydantic request schemas
│   │   └── responses/      # Pydantic response schemas
│   ├── repositories/       # Database CRUD operations
│   ├── services/           # Business logic
│   └── main.py             # FastAPI app entry point
├── alembic/                # Database migrations
├── tests/                  # pytest test suite
├── pyproject.toml          # Dependencies & tool config
└── Dockerfile              # Multi-stage production build
```

## Docker

```bash
# Run with docker-compose (from project root)
docker-compose up app db
```

````text

---

## 21. Environment Template (`backend/.env.example`)

> **IMPORTANT**: `.env.example` and `.env` are created inside `backend/`, NOT at project root.

```env
# Application Settings
ENVIRONMENT=development
LOG_LEVEL=INFO

# Database Configuration
# For Docker Compose, "db" should be the database service host.
# For local (non-Docker) runs, change "db" to "localhost" if needed.
DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/app_db
```
````
`````
