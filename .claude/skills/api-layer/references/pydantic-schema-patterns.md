# Pydantic V2 Schema Patterns

## Base Model — Auto camelCase

```python
from app.models.base_model import AppBaseModel

# AppBaseModel auto-converts snake_case → camelCase
# NEVER define manual aliases

class EmployeeResponse(AppBaseModel):
    id: int
    full_name: str           # → "fullName" in JSON
    department_id: int       # → "departmentId" in JSON
    is_active: bool          # → "isActive" in JSON
    created_at: datetime     # → "createdAt" in JSON
```

## Request Schemas

```python
# Create — only client-provided fields
class EmployeeCreate(AppBaseModel):
    full_name: str
    email: str
    department_id: int
    position: str | None = None  # optional field

# Update — all fields optional (PATCH semantics)
class EmployeeUpdate(AppBaseModel):
    full_name: str | None = None
    email: str | None = None
    department_id: int | None = None
    position: str | None = None

# Filter — query parameters
class EmployeeFilter(AppBaseModel):
    department_id: int | None = None
    is_active: bool | None = None
    search: str | None = None
```

## Response Schemas

```python
# Single item
class EmployeeResponse(AppBaseModel):
    id: int
    full_name: str
    email: str
    department_id: int
    department_name: str  # flattened from relationship
    is_active: bool

# List with pagination
class EmployeeListResponse(AppBaseModel):
    data: list[EmployeeResponse]
    total: int
    page: int
    page_size: int

# Nested response
class TeamDetailResponse(AppBaseModel):
    id: int
    name: str
    members: list[EmployeeResponse]
    member_count: int
```

## Enum Handling

```python
from enum import Enum

class WorkType(str, Enum):
    OFFICE = "office"
    REMOTE = "remote"
    HYBRID = "hybrid"

# In schema — use the enum directly
class ScheduleCreate(AppBaseModel):
    work_type: WorkType
    work_date: date

# In entity — sa.Enum with values_callable
from sqlalchemy import Enum as SAEnum

class Schedule(Base):
    work_type: Mapped[str] = mapped_column(
        SAEnum(WorkType, name="work_type", values_callable=lambda e: [x.value for x in e]),
        nullable=False,
    )
```

## Validation Patterns

```python
from pydantic import field_validator, model_validator

class ScheduleCreate(AppBaseModel):
    work_date: date
    start_time: time | None = None
    end_time: time | None = None

    @field_validator("work_date")
    @classmethod
    def validate_work_date_not_past(cls, v: date) -> date:
        if v < date.today():
            raise ValueError("Work date cannot be in the past")
        return v

    @model_validator(mode="after")
    def validate_time_range(self) -> "ScheduleCreate":
        if self.start_time and self.end_time:
            if self.start_time >= self.end_time:
                raise ValueError("End time must be after start time")
        return self
```

## Entity → Response Conversion

```python
# In router — use model_validate with from_attributes=True
team = await service.get_team(team_id)
return TeamResponse.model_validate(team, from_attributes=True)

# For lists
teams = await service.get_all_teams()
return [TeamResponse.model_validate(t, from_attributes=True) for t in teams]

# For nested — ensure relationships are loaded (lazy="selectin" in entity)
team_detail = await service.get_team_with_members(team_id)
return TeamDetailResponse.model_validate(team_detail, from_attributes=True)
```
