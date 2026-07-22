# Error Handling Patterns

## AppError — Centralized Error Raising

```python
from app.exceptions.app_error import AppError
from app.core.error_codes import ErrorCode
from app.core.error_messages import ErrorMessage


# In service layer — raise with centralized codes
raise AppError(
    error_code=ErrorCode.TEAM_NOT_FOUND,
    message=ErrorMessage.TEAM_NOT_FOUND,
    status_code=404,
)

# With field-level detail
raise AppError(
    error_code=ErrorCode.VALIDATION_ERROR,
    message="Email already exists",
    status_code=400,
    details={"field": "email", "value": data.email},
)
```

## Error Response Format

All API errors follow the standard format:

```json
{
  "error": {
    "code": "TEAM_NOT_FOUND",
    "message": "Team not found"
  }
}
```

## Status Code Mapping

| Scenario                | Status Code | Error Code Pattern |
| ----------------------- | ----------- | ------------------ |
| Resource not found      | 404         | `*_NOT_FOUND`      |
| Validation failure      | 400         | `VALIDATION_ERROR` |
| Duplicate resource      | 409         | `*_ALREADY_EXISTS` |
| Unauthorized            | 401         | `UNAUTHORIZED`     |
| Forbidden               | 403         | `FORBIDDEN`        |
| Business rule violation | 422         | `*_INVALID`        |

## Global Exception Handler

Exceptions are caught by the global handler in `app/exceptions/handlers.py`:

- `AppError` → structured JSON response with error code
- `ValidationError` (Pydantic) → 422 with field details
- Unhandled exceptions → 500 with generic message (no stack trace to client)

## Anti-Patterns

```python
# WRONG — don't expose internal details
raise AppError(message=f"DB error: {str(e)}", ...)

# WRONG — don't use assert in production code
assert team is not None, "Team must exist"

# CORRECT — generic message, log internal detail
import structlog
logger = structlog.get_logger()
logger.error("database_error", error=str(e), team_id=team_id)
raise AppError(
    error_code=ErrorCode.INTERNAL_ERROR,
    message=ErrorMessage.INTERNAL_ERROR,
    status_code=500,
)
```
