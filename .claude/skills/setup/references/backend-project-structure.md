# Project Structure Reference

Standard directory layout for the project. Backend code lives under `backend/`, frontend under `frontend/`.

```text
project-root/
├── .pre-commit-config.yaml       # Pre-commit hooks (backend: ruff, mypy, pytest-cov; frontend: eslint, prettier, tsc, vitest)
├── docker-compose.yml            # Docker services (app + db)
│
├── backend/                      # Backend source code
│   ├── README.md                 # Getting started, tech stack, project structure
│   ├── .env.example              # Environment template (NO real secrets)
│   ├── .gitignore                # Git ignore rules (Python-specific)
│   ├── pyproject.toml            # Package config (uv)
│   ├── uv.lock                   # Lock file (auto-generated)
│   ├── Dockerfile                # Multi-stage Docker build
│   │
│   ├── alembic/                  # Alembic migrations
│   │   ├── env.py                # Migration environment (async)
│   │   ├── script.py.mako        # Migration template
│   │   └── versions/             # Migration files
│   │
│   ├── app/                      # Application package
│   │   ├── __init__.py
│   │   ├── main.py               # FastAPI entry point
│   │   │
│   │   ├── api/                  # API layer (routers)
│   │   │   ├── __init__.py
│   │   │   └── endpoints/        # Route handlers
│   │   │       └── __init__.py
│   │   │
│   │   ├── core/                 # Core configuration & shared definitions
│   │   │   ├── __init__.py
│   │   │   ├── config.py         # Settings (pydantic-settings)
│   │   │   ├── constants.py      # Shared constants (thresholds, regex, URLs)
│   │   │   ├── enums.py          # Re-export hub for domain enums
│   │   │   ├── error_codes.py    # Centralized error code constants
│   │   │   ├── error_messages.py # Centralized error message strings
│   │   │   ├── logging_config.py # structlog setup
│   │   │   └── success_messages.py # Centralized success message strings
│   │   │
│   │   ├── dependencies/         # FastAPI Depends() providers
│   │   │   └── __init__.py
│   │   │
│   │   ├── exceptions/           # Exception hierarchy
│   │   │   ├── __init__.py
│   │   │   ├── base.py           # AppError base class
│   │   │   └── handlers.py       # Global exception handlers
│   │   │
│   │   ├── middleware/            # Custom middleware
│   │   │   └── __init__.py
│   │   │
│   │   ├── models/               # Data models
│   │   │   ├── __init__.py
│   │   │   ├── app_base_model.py # Base Pydantic model (camelCase)
│   │   │   ├── entities/         # SQLAlchemy ORM models
│   │   │   │   ├── __init__.py
│   │   │   │   └── base_entity.py # DeclarativeBase + naming conventions
│   │   │   ├── requests/         # Pydantic request schemas
│   │   │   │   └── __init__.py
│   │   │   └── responses/        # Pydantic response schemas
│   │   │       └── __init__.py
│   │   │
│   │   ├── repositories/         # Data access layer
│   │   │   └── __init__.py
│   │   │
│   │   ├── services/             # Business logic layer
│   │   │   └── __init__.py
│   │   │
│   │   └── tasks/                # Celery async jobs & scheduled tasks
│   │       └── __init__.py
│   │
│   └── tests/                    # Test suite
│       ├── __init__.py
│       ├── conftest.py           # Shared fixtures (db, client)
│       ├── test_exception_handlers.py  # Exception handler tests
│       ├── test_main.py               # Lifespan tests
│       ├── api/                  # API integration tests
│       │   └── __init__.py
│       ├── core/                 # Core module tests
│       │   └── __init__.py
│       ├── dependencies/         # Dependency provider tests
│       │   └── __init__.py
│       ├── e2e/                  # End-to-end integration tests
│       │   └── __init__.py
│       ├── models/               # Model unit tests
│       │   └── __init__.py
│       ├── repositories/         # Repository tests (added per feature)
│       │   └── __init__.py
│       ├── services/             # Service tests (added per feature)
│       │   └── __init__.py
│       └── tasks/                # Celery task tests
│           └── __init__.py
│
├── frontend/                     # Frontend source code (React + Vite SPA)
│
└── docs/                         # Project documentation
```

## Layer Responsibilities

| Layer          | Directory                    | Responsibility                                                                                            |
| -------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| **API**        | `backend/app/api/endpoints/` | HTTP routing, request validation, response serialization                                                  |
| **Service**    | `backend/app/services/`      | Business logic, orchestration                                                                             |
| **Repository** | `backend/app/repositories/`  | Database CRUD operations                                                                                  |
| **Models**     | `backend/app/models/`        | Data structures (entities, schemas)                                                                       |
| **Core**       | `backend/app/core/`          | Configuration, logging, error codes/messages, shared constants, enum re-exports, Redis client, Celery app |
| **Tasks**      | `backend/app/tasks/`         | Celery async jobs and scheduled tasks (Beat)                                                              |
| **Exceptions** | `backend/app/exceptions/`    | Error hierarchy and handlers                                                                              |

## Naming Conventions

| Item             | Convention                             | Example                                 |
| ---------------- | -------------------------------------- | --------------------------------------- |
| Directory        | `snake_case`                           | `backend/app/models/entities/`          |
| Python file      | `snake_case.py`                        | `user_service.py`                       |
| SQLAlchemy model | `PascalCase` class, `snake_case` table | `class User`, `__tablename__ = "users"` |
| Pydantic schema  | `PascalCase` + suffix                  | `UserCreateRequest`, `UserResponse`     |
| API route file   | `snake_case.py` (plural noun)          | `users.py`, `teams.py`                  |
| Test file        | `test_*.py`                            | `test_user_service.py`                  |
