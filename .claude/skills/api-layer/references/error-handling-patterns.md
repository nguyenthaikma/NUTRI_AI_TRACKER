# Error Handling Patterns

## AppError — Centralized Error Raising

```typescript
// backend/src/errors/app-error.ts
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number,
    public readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
```

```typescript
// Trong service layer — throw với centralized code
import { AppError } from '../errors/app-error';
import { ErrorCode } from '../errors/error-codes';
import { ErrorMessage } from '../errors/error-messages';

throw new AppError(ErrorCode.TEAM_NOT_FOUND, ErrorMessage.TEAM_NOT_FOUND, 404);

// Với field-level detail
throw new AppError(ErrorCode.VALIDATION_ERROR, 'Email already exists', 400, {
  field: 'email',
  value: data.email,
});
```

## Error Response Format

Toàn bộ API error theo format chuẩn dự án:

```json
{
  "error": {
    "code": "TEAM_NOT_FOUND",
    "message": "Team not found"
  }
}
```

## Status Code Mapping

| Scenario | Status Code | Error Code Pattern |
| --- | --- | --- |
| Resource not found | 404 | `*_NOT_FOUND` |
| Validation failure (Zod parse fail) | 400 | `VALIDATION_ERROR` |
| Duplicate resource | 409 | `*_ALREADY_EXISTS` |
| Unauthorized | 401 | `UNAUTHORIZED` |
| Forbidden | 403 | `FORBIDDEN` |
| Business rule violation | 422 | `*_INVALID` |

## Global Error Handler Middleware

Express 5 tự propagate lỗi throw trong `async` handler ra middleware lỗi — KHÔNG cần try/catch thủ công ở từng controller, KHÔNG cần `express-async-errors` (chỉ Express 4 mới cần).

```typescript
// backend/src/middlewares/error-handler.ts
import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { AppError } from '../errors/app-error';
import { logger } from '../lib/logger';

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: { code: err.code, message: err.message } });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid request', details: err.issues },
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
    res.status(409).json({ error: { code: 'ALREADY_EXISTS', message: 'Resource already exists' } });
    return;
  }

  logger.error({ err, path: req.path }, 'unhandled_error');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}
```

Đăng ký SAU TẤT CẢ route trong `app.ts`:

```typescript
app.use(errorHandler); // luôn là middleware cuối cùng
```

## Anti-Patterns

```typescript
// SAI — không lộ chi tiết nội bộ ra client
throw new AppError('INTERNAL_ERROR', `DB error: ${String(e)}`, 500);

// SAI — không dùng generic Error cho lỗi nghiệp vụ có mã code
throw new Error('Team not found');

// ĐÚNG — message chung, log chi tiết nội bộ
import { logger } from '../lib/logger';

logger.error({ err: e, teamId }, 'database_error');
throw new AppError(ErrorCode.INTERNAL_ERROR, ErrorMessage.INTERNAL_ERROR, 500);
```
