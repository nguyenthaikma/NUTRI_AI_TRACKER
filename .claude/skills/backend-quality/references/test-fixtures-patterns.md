# Test Fixtures Patterns

## Factory Pattern for Test Data

```python
# tests/factories.py
from app.models.entities.department import Department
from app.models.entities.team import Team
from app.models.entities.employee import Employee


def make_department(
    *,
    name: str = "Engineering",
    code: str = "ENG",
    is_active: bool = True,
) -> Department:
    return Department(name=name, code=code, is_active=is_active)


def make_team(
    *,
    name: str = "Backend Team",
    department_id: int = 1,
    is_active: bool = True,
) -> Team:
    return Team(name=name, department_id=department_id, is_active=is_active)


def make_employee(
    *,
    full_name: str = "John Doe",
    email: str = "john@example.com",
    employee_code: str = "EMP001",
    team_id: int = 1,
) -> Employee:
    return Employee(
        full_name=full_name,
        email=email,
        employee_code=employee_code,
        team_id=team_id,
    )
```

## Seeding Related Records

```python
# In test — create parent records before children (FK constraints)
async def test_create_employee(db_session: AsyncSession) -> None:
    # 1. Create department first (parent)
    dept = make_department(name="Engineering")
    db_session.add(dept)
    await db_session.flush()

    # 2. Create team (references department)
    team = make_team(name="Backend", department_id=dept.id)
    db_session.add(team)
    await db_session.flush()

    # 3. Now create employee (references team)
    repo = EmployeeRepository(db_session)
    emp = make_employee(team_id=team.id)
    result = await repo.create(emp)

    assert result.id is not None
    assert result.team_id == team.id
```

## Shared Fixtures with Scope

```python
# tests/conftest.py

@pytest_asyncio.fixture
async def department(db_session: AsyncSession) -> Department:
    """Pre-created department for tests that need one."""
    dept = make_department()
    db_session.add(dept)
    await db_session.flush()
    return dept


@pytest_asyncio.fixture
async def team(db_session: AsyncSession, department: Department) -> Team:
    """Pre-created team (auto-creates department)."""
    t = make_team(department_id=department.id)
    db_session.add(t)
    await db_session.flush()
    return t


@pytest_asyncio.fixture
async def employee(db_session: AsyncSession, team: Team) -> Employee:
    """Pre-created employee (auto-creates team + department)."""
    emp = make_employee(team_id=team.id)
    db_session.add(emp)
    await db_session.flush()
    return emp
```

## Auth Fixtures

```python
@pytest_asyncio.fixture
async def auth_headers(client: AsyncClient) -> dict[str, str]:
    """Get JWT auth headers for API tests."""
    response = await client.post(
        "/api/v1/auth/login",
        json={"email": "admin@test.com", "password": "testpass"},
    )
    token: str = response.json()["data"]["accessToken"]
    return {"Authorization": f"Bearer {token}"}
async def test_protected_endpoint(
    client: AsyncClient, auth_headers: dict[str, str]
) -> None:
    response = await client.get("/api/v1/teams", headers=auth_headers)
    assert response.status_code == 200
```

## Parametrized Tests

```python
@pytest.mark.parametrize(
    "payload,expected_status",
    [
        ({"name": "Valid", "departmentId": 1}, 201),
        ({"name": "", "departmentId": 1}, 422),       # empty name
        ({"name": "Valid", "departmentId": -1}, 422),  # invalid FK
        ({}, 422),                                       # missing fields
    ],
)
async def test_create_team_validation(
    client: AsyncClient,
    payload: dict[str, object],
    expected_status: int,
) -> None:
    response = await client.post("/api/v1/teams", json=payload)
    assert response.status_code == expected_status
```
