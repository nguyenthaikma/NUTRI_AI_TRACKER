# Pytest Async Patterns

Quick-reference patterns for backend testing in this project.

## Test File Structure

```python
# tests/test_teams/test_team_repository.py
import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities.team import Team
from app.repositories.team_repository import TeamRepository
async def test_create_team(db_session: AsyncSession) -> None:
    repo = TeamRepository(db_session)
    team = Team(name="Engineering", department_id=1)

    result = await repo.create(team)

    assert result.id is not None
    assert result.name == "Engineering"
async def test_get_team_not_found(db_session: AsyncSession) -> None:
    repo = TeamRepository(db_session)

    result = await repo.get_by_id(99999)

    assert result is None
```

## Service Layer Testing

```python
# tests/test_teams/test_team_service.py
import pytest
from unittest.mock import AsyncMock, MagicMock

from app.services.team_service import TeamService
from app.exceptions.app_error import AppError
from app.models.entities.team import Team
from app.models.requests.team_requests import TeamCreate
async def test_create_team_success() -> None:
    mock_repo: MagicMock = MagicMock()
    mock_repo.create = AsyncMock(return_value=Team(id=1, name="Eng", department_id=1))
    service = TeamService(mock_repo)

    result = await service.create_team(TeamCreate(name="Eng", department_id=1))

    assert result.id == 1
    mock_repo.create.assert_awaited_once()
async def test_get_team_not_found_raises() -> None:
    mock_repo: MagicMock = MagicMock()
    mock_repo.get_by_id = AsyncMock(return_value=None)
    service = TeamService(mock_repo)

    with pytest.raises(AppError) as exc_info:
        await service.get_team(99999)

    assert exc_info.value.status_code == 404
```

## API Integration Testing

```python
# tests/test_teams/test_team_api.py
import pytest
from httpx import AsyncClient
async def test_create_team_api(client: AsyncClient) -> None:
    response = await client.post(
        "/api/v1/teams",
        json={"name": "Engineering", "departmentId": 1},
    )

    assert response.status_code == 201
    data: dict[str, object] = response.json()
    assert data["name"] == "Engineering"
    assert "id" in data
async def test_get_team_not_found_api(client: AsyncClient) -> None:
    response = await client.get("/api/v1/teams/99999")

    assert response.status_code == 404
    data: dict[str, object] = response.json()
    assert "error" in data
```

## Conftest Fixtures

```python
# tests/conftest.py
import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker

from app.main import app
from app.dependencies.database import get_db
from app.models.entities.base_entity import Base


@pytest_asyncio.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    engine = create_async_engine(settings.TEST_DATABASE_URL)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with session_factory() as session:
        yield session

    async with engine.begin() as conn:
        # Truncate all tables for isolation
        for table in reversed(Base.metadata.sorted_tables):
            await conn.execute(table.delete())


@pytest_asyncio.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    async def override_get_db() -> AsyncGenerator[AsyncSession, None]:
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac
    app.dependency_overrides.clear()
```

## Key Rules

- **Real PostgreSQL** — tests run against Docker Compose test DB, never SQLite
- **All tests async** — use `async def` only. `asyncio_mode = "auto"` is set in `pyproject.toml`, so the `@pytest.mark.asyncio` decorator is redundant — do NOT add it.
- **Type all mocks** — `mock_repo: MagicMock = MagicMock()` (mypy strict)
- **camelCase in API tests** — JSON payloads use camelCase (matching API format)
- **snake_case in assertions** — Python attributes remain snake_case
- **Create parent records first** — PostgreSQL enforces FK constraints
- **Target 100% coverage** — gate is 80%, but aim for 100%
- **No `assert` in production** — only in test files
