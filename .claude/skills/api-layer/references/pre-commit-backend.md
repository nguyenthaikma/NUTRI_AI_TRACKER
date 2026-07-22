# Pre-commit Checklist — Backend

Run all: `cd backend && uv run ruff check app/ tests/ --fix && uv run ruff format app/ tests/ && uv run mypy app/ tests/ && uv run pytest --cov=app --cov-fail-under=80 -q`

| Hook            | Command                                          | Key rules                                                                                                                |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| **ruff lint**   | `uv run ruff check app/ tests/ --fix`            | Rules E, F, I (isort), N (naming), W. Line-length 88. No unused imports/vars. Import order: stdlib → third-party → local |
| **ruff format** | `uv run ruff format app/ tests/`                 | 88 chars, double quotes, trailing commas, 4-space indent                                                                 |
| **mypy strict** | `uv run mypy app/ tests/`                        | Applies to BOTH `app/` AND `tests/`. See common failures below                                                           |
| **pytest-cov**  | `uv run pytest --cov=app --cov-fail-under=80 -q` | Min 80%, target 100%. Uncoverable: `# pragma: no cover — <reason>`                                                       |

## mypy strict — common failures

- Bare `dict` / `list` / `tuple` → add type params: `dict[str, Any]`, `list[int]`, `tuple[str, ...]`
- `Optional[X]` → use `X | None` (Python 3.10+)
- Missing return type → add `-> ReturnType`
- Untyped mock → annotate: `mock: MagicMock = MagicMock()`
- Test helpers need typed params AND return types

## Environment Variable Sync

When adding new config/env vars: `backend/app/core/config.py` → must also update `backend/.env.example` (safe placeholder)
