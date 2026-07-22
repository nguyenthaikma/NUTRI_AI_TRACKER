# Layered Architecture Patterns

Quick-reference patterns for the FastAPI layered architecture used in this project.

## Entity Layer

```python
from sqlalchemy import String, ForeignKey, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.entities.base_entity import Base


class Team(Base):
    __tablename__ = "teams"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(100), nullable=False)
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"), nullable=False)
    is_active: Mapped[bool] = mapped_column(default=True, server_default=text("true"))

    # Relationships
    department: Mapped["Department"] = relationship(back_populates="teams", lazy="selectin")
    members: Mapped[list["Employee"]] = relationship(back_populates="team", lazy="selectin")
```

### Key Rules

- Always inherit `Base`
- Use `Mapped[T]` + `mapped_column()` — never legacy `Column()`
- Use `server_default=text(...)` for DB-level defaults
- Enum columns: `sa.Enum(MyEnum, name="my_type", values_callable=lambda e: [x.value for x in e])`

## Schema Layer (Pydantic V2)

```python
from app.models.base_model import AppBaseModel


class TeamCreate(AppBaseModel):
    name: str
    department_id: int


class TeamUpdate(AppBaseModel):
    name: str | None = None
    is_active: bool | None = None


class TeamResponse(AppBaseModel):
    id: int
    name: str
    department_id: int
    is_active: bool
```

### Key Rules

- Inherit `AppBaseModel` for auto camelCase conversion
- Never define manual `alias` or `alias_generator`
- Use `str | None` not `Optional[str]`
- Create/Update schemas: only fields the client sends
- Response schemas: only fields the client needs

## Repository Layer

```python
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities.team import Team


class TeamRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    async def get_by_id(self, team_id: int) -> Team | None:
        result = await self._session.execute(
            select(Team).where(Team.id == team_id)
        )
        return result.scalar_one_or_none()

    async def create(self, team: Team) -> Team:
        self._session.add(team)
        await self._session.flush()  # flush only — get_db() handles commit
        return team

    async def get_all(
        self, *, skip: int = 0, limit: int = 100
    ) -> list[Team]:
        result = await self._session.execute(
            select(Team).offset(skip).limit(limit)
        )
        return list(result.scalars().all())
```

### Key Rules

- Constructor takes `AsyncSession`
- Use `flush()` only — never `commit()`
- Use `select()` not legacy `session.query()`
- Return entity objects, not dicts

## Service Layer

```python
from app.exceptions.app_error import AppError
from app.core.error_codes import ErrorCode
from app.core.error_messages import ErrorMessage
from app.repositories.team_repository import TeamRepository
from app.models.entities.team import Team
from app.models.requests.team_requests import TeamCreate


class TeamService:
    def __init__(self, repository: TeamRepository) -> None:
        self._repository = repository

    async def create_team(self, data: TeamCreate) -> Team:
        team = Team(
            name=data.name,
            department_id=data.department_id,
        )
        return await self._repository.create(team)

    async def get_team(self, team_id: int) -> Team:
        team = await self._repository.get_by_id(team_id)
        if team is None:
            raise AppError(
                error_code=ErrorCode.TEAM_NOT_FOUND,
                message=ErrorMessage.TEAM_NOT_FOUND,
                status_code=404,
            )
        return team
```

### Key Rules

- Constructor takes repository (injected via FastAPI Depends)
- Business logic lives here — not in router or repository
- Raise `AppError` with centralized error codes
- Never access `session` directly

## Router Layer

```python
from fastapi import APIRouter, Depends, status

from app.dependencies.team_dependencies import get_team_service
from app.models.requests.team_requests import TeamCreate
from app.models.responses.team_responses import TeamResponse
from app.services.team_service import TeamService

router = APIRouter(prefix="/teams", tags=["Teams"])


@router.post("", response_model=TeamResponse, status_code=status.HTTP_201_CREATED)
async def create_team(
    data: TeamCreate,
    service: TeamService = Depends(get_team_service),
) -> TeamResponse:
    team = await service.create_team(data)
    return TeamResponse.model_validate(team, from_attributes=True)


@router.get("/{team_id}", response_model=TeamResponse)
async def get_team(
    team_id: int,
    service: TeamService = Depends(get_team_service),
) -> TeamResponse:
    team = await service.get_team(team_id)
    return TeamResponse.model_validate(team, from_attributes=True)
```

### Key Rules

- Collection routes use `""` (empty string), not `"/"`
- Use `response_model` for OpenAPI docs
- Use `status.HTTP_201_CREATED` for create endpoints
- `model_validate(entity, from_attributes=True)` for entity → response conversion

## Dependency Injection

```python
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.dependencies.database import get_db
from app.repositories.team_repository import TeamRepository
from app.services.team_service import TeamService


async def get_team_service(
    session: AsyncSession = Depends(get_db),
) -> TeamService:
    repository = TeamRepository(session)
    return TeamService(repository)
```
