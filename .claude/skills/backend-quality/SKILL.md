---
name: backend-quality
description: Write Pytest repository-layer unit tests to fill DB-layer coverage gaps after BE developer has manually written TC-mapped API tests. Run AFTER IT tests are GREEN. Scope is repository layer only — service and API tests are owned by the BE developer per IT test case design.
---

# backend-quality

## Reference Files

Read these before executing the workflow:

- `.claude/skills/api-layer/references/backend-tech-stack.md`
- `.claude/rules/content-conventions.md`
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `.claude/skills/setup/references/backend-project-structure.md`

### Skill-Specific References (code patterns & examples)

- `.claude/skills/backend-quality/references/pytest-async-patterns.md` — Async test structure, fixtures
- `.claude/skills/backend-quality/references/test-fixtures-patterns.md` — Factory pattern, FK seeding, auth fixtures

## 1. Overview

**Vai trò**: Coverage gap filler — chạy SAU KHI BE developer đã viết API/service tests theo IT test case design (skill `design-it-api`) VÀ source code đã GREEN.

**Scope**: Repository layer ONLY — `tests/unit/repositories/`.

- Repository tests test DB operations (CRUD, constraints, FK handling) — **spec-independent**
- Service, API, E2E tests thuộc về BE developer (viết thủ công theo IT test case) — KHÔNG viết ở đây

**Lý do scope giới hạn**:

- Repository layer là pure technical (SQL, constraints) — không phụ thuộc business spec
- Service layer implement business rules từ spec → test phải do BE developer sở hữu để đảm bảo spec-accuracy
- Nếu backend-quality viết service tests, khi BE developer fix source bug, service tests cũ sẽ break (cascade problem)

## 2. Usage

**Sau khi BE task GREEN** (tất cả IT API tests pass):

```text
Read `.claude/skills/backend-quality/SKILL.md` and follow the workflow.
Input: Feature name (e.g., "Red Cards")
```

**Standalone**:

```text
/backend-quality {feature_name}
```

**Prerequisite check** (MANDATORY trước khi chạy):

```bash
# Verify IT tests exist VÀ tất cả PASS (GREEN state)
cd backend && uv run pytest tests/api/test_{entity}_api.py -v --tb=short
```

- Nếu IT tests **không tồn tại** → STOP. BE developer phải viết API tests theo IT test case design (`design-it-api`) trước.
- Nếu IT tests **FAIL** → STOP. Source code chưa đúng spec — BE developer phải fix source cho đến khi GREEN trước khi chạy backend-quality.
- **Chỉ chạy backend-quality khi tất cả IT tests PASS** — nếu không, repository tests có thể được viết trên codebase sai.

## 3. Tools

| Tool    | Purpose                                                  |
| ------- | -------------------------------------------------------- |
| `Read`  | Read entity, repository files to understand what to test |
| `Write` | Create repository test files in tests/unit/repositories/ |
| `Edit`  | Update `tests/conftest.py` with new fixtures             |
| `Bash`  | Run `uv run pytest` to execute tests                     |
| `Glob`  | Check existing test files                                |

## 4. Workflow

### Phase 1 — Analyze Repository Code

1. Read the feature's repository file:
   - `backend/app/repositories/{entity}_repository.py`
   - `backend/app/models/entities/{entity}.py`
2. Identify all public methods
3. Check existing IT test coverage:

   ```bash
   cd backend && uv run pytest --cov=app/repositories/{entity}_repository.py --cov-report=term-missing -q tests/api/
   ```

4. List **uncovered lines** in repository — these are the gap-fill targets

### Phase 2 — Update Fixtures

Check `tests/conftest.py`:

- Verify async DB session fixture exists
- Add feature-specific fixtures for dummy entities if not present
- Add factory fixtures if multiple test objects needed

### Phase 3 — Repository Tests

Create `tests/unit/repositories/test_{entity}_repository.py`:

- Test only what IT API tests do NOT already cover (check uncovered lines from Phase 1)
- Focus on: DB edge cases, constraint violations, FK handling, null handling
- All tests must use `async def` (no `@pytest.mark.asyncio` — `asyncio_mode = "auto"`)

```python
async def test_create_entity_duplicate_raises_constraint(db_session: AsyncSession):
    # Arrange
    repo = EntityRepository()
    await repo.create(db_session, entity_data)
    # Act + Assert: second insert violates unique constraint
    with pytest.raises(IntegrityError):
        await repo.create(db_session, entity_data)
        await db_session.flush()
```

**KHÔNG viết** tests cho:

- Business rules (thuộc BE developer)
- HTTP status codes (thuộc BE developer)
- Authentication/authorization logic (thuộc BE developer)

### Phase 4 — Coverage Analysis & Gap Filling

Run full coverage sau khi có cả repository unit tests + IT API tests:

```bash
cd backend && uv run pytest --cov=app --cov-report=term-missing -q
```

1. Review uncovered lines (`Missing` column)
2. Quyết định cho từng uncovered line:
   - **Can be tested** → write repository test
   - **Cannot be tested** → `# pragma: no cover` với justification
3. Repeat cho đến khi đạt ≥ 80% (target 100%)

**Comment format**:

```python
# pragma: no cover — defensive guard: only triggers if DB driver returns unexpected type
```

### Phase 5 — Verification

```bash
cd backend && uv run pytest tests/unit/ tests/api/ -v --tb=short
```

Tất cả tests (unit + IT) phải PASS trước khi hoàn thành.

## 5. Output Specifications

**Language**: All test code, comments, and assertions in English

**File structure**:

```text
tests/
├── unit/
│   └── repositories/
│       └── test_{entity}_repository.py    ← backend-quality output
├── api/
│   └── test_{entity}_api.py              ← BE developer output (DO NOT TOUCH)
└── conftest.py
```

**Test naming**: `test_{action}_{scenario}` (e.g., `test_create_duplicate_raises`, `test_get_nonexistent_returns_none`)

## 6. Success Criteria

- Combined coverage (unit + IT tests) ≥ 80%, target 100%
- Repository tests verify DB-layer correctness (constraints, null handling, FK integrity)
- No tests in `tests/unit/` touch business logic or HTTP layer
- All tests pass with `uv run pytest`
- No `@pytest.mark.asyncio` decorators (redundant with `asyncio_mode = "auto"`)
- Tests are independent (each test sets up and tears down its own data)

## 7. Common Mistakes to Avoid

- **Writing service tests here** — service tests are owned by the BE developer
- **Duplicating IT test scenarios** — check uncovered lines first, only fill gaps
- **Adding `@pytest.mark.asyncio`** — redundant, remove if seen
- **Sharing mutable state between tests** — use fixtures with proper scope
- **Testing implementation details** instead of DB-layer behavior
