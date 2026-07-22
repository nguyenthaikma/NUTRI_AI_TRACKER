# IT_API Code Patterns (Pytest)

Patterns sinh test code từ IT_API test cases. Tất cả patterns dựa trên project conventions.

---

## File Header Template

### Pre-source mode

```python
"""IT Test Code — {API-ID}: {Endpoint description}

Test case source: test/testcase/IT/IT_API/{filename}.md
Related US: {US-ID} — {US Title}
TDD State: 🔴 RED — source not yet implemented
"""
import pytest
```

**Post-source mode** (sau khi GREEN validation):

```python
"""IT Test Code — {API-ID}: {Endpoint description}

Test case source: test/testcase/IT/IT_API/{filename}.md
Related US: {US-ID} — {US Title}
TDD State: ✅ GREEN — validated {ngày}
"""
import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities.{entity} import {Entity}
```

---

## Class Structure

Group all TCs for one API endpoint into one class:

```python
class Test{ApiId}{Feature}:
    """
    {API-ID}: {Method} {Endpoint}
    Source: test/testcase/IT/IT_API/{filename}.md
    """
```

Example:

```python
class TestRcard001CreateRedCard:
    """
    RCARD-001: POST /api/v1/red-cards
    Source: test/testcase/IT/IT_API/IT-api-red-card-create.md
    """
```

---

## Pattern 1: Happy Path — Create (201)

```python
async def test_tc_001_pm_create_success(
    self,
    client: AsyncClient,
    db_session: AsyncSession,
    pm_token: str,
    employee_in_scope: Employee,
) -> None:
    """RCARD-001-TC-001: PM tạo Individual Red Card thành công — verify 201 và DB record"""
    # Arrange
    payload = {
        "employeeId": employee_in_scope.id,
        "reason": "Vi phạm bảo mật: chia sẻ thông tin dự án với bên ngoài",
    }

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert — HTTP response
    assert response.status_code == 201
    data = response.json()["data"]
    assert data["cardType"] == "individual"
    assert data["status"] == "pending"
    assert data["employee"]["id"] == employee_in_scope.id
    assert data["reason"] == payload["reason"]
    assert data["startDate"] is None
    assert data["endDate"] is None

    # Assert — DB state
    result = await db_session.execute(
        select(RedCard).where(RedCard.id == data["id"])
    )
    record = result.scalar_one()
    assert record.status == "pending"
    assert record.reason == payload["reason"]
```

---

## Pattern 2: Auth — No Token (401)

```python
async def test_tc_003_no_auth_token(
    self,
    client: AsyncClient,
    employee_in_scope: Employee,
) -> None:
    """RCARD-001-TC-003: Không có token Authorization → 401"""
    # Arrange
    payload = {"employeeId": employee_in_scope.id, "reason": "Test reason"}

    # Act — no Authorization header
    response = await client.post("/api/v1/red-cards", json=payload)

    # Assert
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "AUTH_001_003"
```

---

## Pattern 3: Auth — Wrong Role (403)

```python
async def test_tc_005_employee_role_forbidden(
    self,
    client: AsyncClient,
    employee_token: str,
    employee_in_scope: Employee,
) -> None:
    """RCARD-001-TC-005: Role Employee cố tạo Red Card → 403"""
    # Arrange
    payload = {"employeeId": employee_in_scope.id, "reason": "Test reason"}

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {employee_token}"},
    )

    # Assert
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "AUTH_001_004"
```

---

## Pattern 4: Validation Error (400 / 422)

```python
async def test_tc_007_missing_employee_id(
    self,
    client: AsyncClient,
    pm_token: str,
) -> None:
    """RCARD-001-TC-007: Body thiếu `employeeId` → 400 VAL_000_001"""
    # Arrange — payload missing required field
    payload = {"reason": "Vi phạm bảo mật"}

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "VAL_000_001"


async def test_tc_010_reason_exceeds_max_length(
    self,
    client: AsyncClient,
    pm_token: str,
    employee_in_scope: Employee,
) -> None:
    """RCARD-001-TC-010: `reason` vượt 2000 ký tự → 400 VAL_000_001"""
    # Arrange
    payload = {
        "employeeId": employee_in_scope.id,
        "reason": "x" * 2001,
    }

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "VAL_000_001"
```

---

## Pattern 5: Business Rule Error (404 / 403 / 409 / 422)

```python
async def test_tc_011_employee_not_found(
    self,
    client: AsyncClient,
    pm_token: str,
) -> None:
    """RCARD-001-TC-011: `employeeId` không tồn tại → 404 BIZ_014_001"""
    # Arrange — non-existent employee ID
    payload = {"employeeId": 99999, "reason": "Vi phạm bảo mật"}

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "BIZ_014_001"


async def test_tc_015_duplicate_pending_red_card(
    self,
    client: AsyncClient,
    pm_token: str,
    employee_in_scope: Employee,
    existing_pending_red_card: RedCard,  # fixture: creates RedCard with status=pending
) -> None:
    """RCARD-001-TC-015: Nhân viên đã có Red Card trạng thái `pending` → 409 BIZ_014_003"""
    # Arrange
    payload = {
        "employeeId": employee_in_scope.id,
        "reason": "Vi phạm bảo mật lần 2",
    }

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "BIZ_014_003"
```

---

## Pattern 6: Data Consistency Test

```python
async def test_tc_021_reason_trimmed_in_db(
    self,
    client: AsyncClient,
    db_session: AsyncSession,
    pm_token: str,
    employee_in_scope: Employee,
) -> None:
    """RCARD-001-TC-021: Verify `reason` được trim whitespace khi lưu vào DB"""
    # Arrange
    reason_with_spaces = "  Vi phạm bảo mật: chia sẻ thông tin  "
    expected_reason = reason_with_spaces.strip()
    payload = {
        "employeeId": employee_in_scope.id,
        "reason": reason_with_spaces,
    }

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert — response trimmed
    assert response.status_code == 201
    assert response.json()["data"]["reason"] == expected_reason

    # Assert — DB also trimmed
    result = await db_session.execute(
        select(RedCard).where(RedCard.id == response.json()["data"]["id"])
    )
    record = result.scalar_one()
    assert record.reason == expected_reason
async def test_tc_022_system_set_fields_null_on_create(
    self,
    client: AsyncClient,
    pm_token: str,
    employee_in_scope: Employee,
) -> None:
    """RCARD-001-TC-022: Verify system-set fields NULL khi mới tạo"""
    # Arrange
    payload = {
        "employeeId": employee_in_scope.id,
        "reason": "Vi phạm bảo mật",
    }

    # Act
    response = await client.post(
        "/api/v1/red-cards",
        json=payload,
        headers={"Authorization": f"Bearer {pm_token}"},
    )

    # Assert
    assert response.status_code == 201
    data = response.json()["data"]
    assert data["startDate"] is None
    assert data["endDate"] is None
    assert data["status"] == "pending"
```

---

## Fixture Patterns for conftest.py

Add these fixtures to `backend/tests/conftest.py` if they don't exist:

```python
import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities.red_card import RedCard
from app.models.entities.employee import Employee


@pytest_asyncio.fixture
async def employee_in_scope(db_session: AsyncSession, pm_user: Employee) -> Employee:
    """Employee that is within PM's management scope."""
    employee = Employee(
        full_name="Nguyen Van An",
        account_name="nguyen.an",
        employee_code="EMP042",
        is_hybrid=True,
        # ... set FK to pm_user's project
    )
    db_session.add(employee)
    await db_session.commit()
    await db_session.refresh(employee)
    return employee


@pytest_asyncio.fixture
async def employee_out_of_scope(db_session: AsyncSession) -> Employee:
    """Employee NOT in PM's management scope."""
    employee = Employee(
        full_name="Le Thi Bao",
        account_name="le.bao",
        employee_code="EMP055",
        is_hybrid=True,
        # ... set FK to different project
    )
    db_session.add(employee)
    await db_session.commit()
    await db_session.refresh(employee)
    return employee


@pytest_asyncio.fixture
async def existing_pending_red_card(
    db_session: AsyncSession,
    employee_in_scope: Employee,
    pm_user: Employee,
) -> RedCard:
    """Red card with status=pending for employee_in_scope."""
    red_card = RedCard(
        employee_id=employee_in_scope.id,
        issued_by_id=pm_user.id,
        card_type="individual",
        reason="Existing violation reason",
        status="pending",
    )
    db_session.add(red_card)
    await db_session.commit()
    await db_session.refresh(red_card)
    return red_card
```

---

## Complete File Template

```python
"""IT Test Code — RCARD-001: POST /api/v1/red-cards

Test case source: test/testcase/IT/IT_API/IT-api-red-card-create.md
Related US: US-6.1 — Cấp Individual Red Card cho nhân viên
"""
import pytest
from httpx import AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.entities.red_card import RedCard
from app.models.entities.employee import Employee


class TestRcard001CreateRedCard:
    """
    RCARD-001: POST /api/v1/red-cards
    Source: test/testcase/IT/IT_API/IT-api-red-card-create.md
    """

    # --- Happy Path ---
    async def test_tc_001_pm_create_success(
        self,
        client: AsyncClient,
        db_session: AsyncSession,
        pm_token: str,
        employee_in_scope: Employee,
    ) -> None:
        """RCARD-001-TC-001: PM tạo thành công — verify 201 + DB state"""
        payload = {
            "employeeId": employee_in_scope.id,
            "reason": "Vi phạm bảo mật: chia sẻ thông tin dự án với bên ngoài",
        }

        response = await client.post(
            "/api/v1/red-cards",
            json=payload,
            headers={"Authorization": f"Bearer {pm_token}"},
        )

        assert response.status_code == 201
        data = response.json()["data"]
        assert data["cardType"] == "individual"
        assert data["status"] == "pending"
        assert data["employee"]["id"] == employee_in_scope.id
        assert data["startDate"] is None
        assert data["endDate"] is None

    # --- Auth ---
    async def test_tc_003_no_auth_token(
        self,
        client: AsyncClient,
        employee_in_scope: Employee,
    ) -> None:
        """RCARD-001-TC-003: Không có token Authorization → 401"""
        response = await client.post(
            "/api/v1/red-cards",
            json={"employeeId": employee_in_scope.id, "reason": "Test"},
        )
        assert response.status_code == 401
        assert response.json()["error"]["code"] == "AUTH_001_003"

    # --- Business Rules ---
    async def test_tc_015_duplicate_pending_red_card(
        self,
        client: AsyncClient,
        pm_token: str,
        employee_in_scope: Employee,
        existing_pending_red_card: RedCard,
    ) -> None:
        """RCARD-001-TC-015: Nhân viên đã có Red Card `pending` → 409 BIZ_014_003"""
        payload = {"employeeId": employee_in_scope.id, "reason": "Lý do mới"}

        response = await client.post(
            "/api/v1/red-cards",
            json=payload,
            headers={"Authorization": f"Bearer {pm_token}"},
        )

        assert response.status_code == 409
        assert response.json()["error"]["code"] == "BIZ_014_003"
```

---

## Key Rules

1. **TC ID trong docstring** — `"""RCARD-001-TC-001: {title}"""`
2. **Function name** — `test_tc_{seq}_{descriptive_suffix}` — không đưa TC ID vào function name. Seq giữ nguyên letter suffix nếu có (TC-019b → `test_tc_019b_...`)
3. **`import pytest`** — chỉ import khi cần `pytest.raises`, `pytest.mark.skip`, `pytest.mark.parametrize`. **KHÔNG dùng `@pytest.mark.asyncio`** — project đã cấu hình `asyncio_mode = "auto"`, chỉ cần `async def` là đủ
4. **camelCase trong JSON payload** — `{"employeeId": ..., "reason": ...}` không phải `employee_id`
5. **snake_case trong DB assertions** — `record.employee_id`, `record.is_hybrid`
6. **Verify DB state** khi TC yêu cầu — dùng `select()` + `await db_session.execute()`
7. **Class grouping** — một endpoint = một class, nhiều TCs là methods trong class đó
8. **1 TC = 1 test method** — không gộp nhiều TCs
9. **Type annotations** — tất cả params và return type `-> None`
10. **Fixtures từ conftest** — tận dụng existing fixtures, chỉ tạo mới khi thực sự không có
