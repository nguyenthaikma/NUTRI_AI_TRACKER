# Layered Architecture Patterns

Quick-reference patterns cho kiến trúc Express + Prisma + Zod dùng trong project này. Route → Controller → Service → Prisma (KHÔNG có Repository layer riêng — xem `backend-tech-stack.md` §2 cho lý do).

## Prisma Schema (Data Model Layer)

```prisma
// backend/prisma/schema.prisma
model Team {
  id           Int      @id @default(autoincrement())
  name         String   @db.VarChar(100)
  departmentId Int      @map("department_id")
  isActive     Boolean  @default(true) @map("is_active")
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz

  department Department @relation(fields: [departmentId], references: [id])
  members    Employee[]

  @@map("teams")
}
```

### Key Rules

- Model `PascalCase`, field `camelCase`, map về DB `snake_case` bằng `@map`/`@@map`
- Timestamp dùng `@db.Timestamptz` (không phải `@db.Timestamp`) — tương đương `DateTime(timezone=True)` bên SQLAlchemy
- Relation phải khai báo `@relation(fields: [...], references: [...])` tường minh
- Enum khai báo `enum` block riêng trong `schema.prisma`, dùng trực tiếp làm field type

## Schema Layer (Zod)

```typescript
// backend/src/schemas/team.schema.ts
import { z } from 'zod';

export const teamCreateSchema = z.object({
  name: z.string().min(1).max(100),
  departmentId: z.number().int().positive(),
});

export const teamUpdateSchema = teamCreateSchema.partial();

export type TeamCreateInput = z.infer<typeof teamCreateSchema>;
export type TeamUpdateInput = z.infer<typeof teamUpdateSchema>;
```

### Key Rules

- Field name khớp `camelCase` với Prisma model — không cần lớp chuyển đổi alias nào
- Create schema: chỉ field client gửi lên
- Update schema: `.partial()` từ create schema (PATCH semantics) trừ khi có field không cho phép update
- Response shape lấy trực tiếp từ Prisma return type (`Team` từ `@prisma/client`) — chỉ viết Zod response schema khi cần lọc bớt field nhạy cảm

## Service Layer

```typescript
// backend/src/services/team.service.ts
import { prisma } from '../lib/prisma';
import { AppError } from '../errors/app-error';
import { ErrorCode } from '../errors/error-codes';
import type { TeamCreateInput } from '../schemas/team.schema';

export const teamService = {
  async createTeam(data: TeamCreateInput) {
    return prisma.team.create({ data });
  },

  async getTeam(teamId: number) {
    const team = await prisma.team.findUnique({ where: { id: teamId } });
    if (!team) {
      throw new AppError(ErrorCode.TEAM_NOT_FOUND, 'Team not found', 404);
    }
    return team;
  },
};
```

### Key Rules

- Business logic sống ở đây — KHÔNG ở controller
- Gọi `prisma` singleton trực tiếp (import từ `lib/prisma.ts`) — không qua lớp trung gian nào
- Throw `AppError` với centralized error code — KHÔNG throw `Error` thường hoặc trả `null` im lặng khi not-found
- Multi-step write dùng `prisma.$transaction(async (tx) => { ... })`

## Controller Layer

```typescript
// backend/src/controllers/team.controller.ts
import type { Request, Response } from 'express';
import { teamService } from '../services/team.service';

export const teamController = {
  async create(req: Request, res: Response) {
    const team = await teamService.createTeam(req.body);
    res.status(201).json({ data: team, message: 'Team created' });
  },

  async getById(req: Request, res: Response) {
    const team = await teamService.getTeam(Number(req.params.teamId));
    res.status(200).json({ data: team, message: 'OK' });
  },
};
```

### Key Rules

- Controller CHỈ parse `req` (đã qua middleware `validate()` ở route) và gọi Service — không chứa business logic
- Không try/catch thủ công cho lỗi nghiệp vụ — Express 5 tự propagate lỗi async throw ra `errorHandler` middleware (xem `error-handling-patterns.md`)
- Trả response theo format chuẩn dự án: `{ data, message }` khi thành công

## Route Layer

```typescript
// backend/src/routes/team.routes.ts
import { Router } from 'express';
import { teamController } from '../controllers/team.controller';
import { validate } from '../middlewares/validate';
import { teamCreateSchema } from '../schemas/team.schema';

export const teamRouter = Router();

teamRouter.post('/', validate({ body: teamCreateSchema }), teamController.create);
teamRouter.get('/:teamId', teamController.getById);
```

### Key Rules

- Route CHỈ khai báo path + middleware chain — không có logic
- Validate request qua middleware `validate({ body/query/params: schema })` TRƯỚC khi vào controller
- Đăng ký router trong `backend/src/app.ts`: `app.use('/api/v1/teams', teamRouter)`

## Validate Middleware (dùng chung mọi route)

```typescript
// backend/src/middlewares/validate.ts
import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';

interface ValidateSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schemas: ValidateSchemas) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (schemas.body) req.body = schemas.body.parse(req.body);
    if (schemas.query) req.query = schemas.query.parse(req.query);
    if (schemas.params) req.params = schemas.params.parse(req.params);
    next();
  };
}
```

> Zod ném `ZodError` khi parse fail — `errorHandler` middleware toàn cục bắt `ZodError` và trả 400 với field detail (xem `error-handling-patterns.md`).

## Prisma Client Singleton

```typescript
// backend/src/lib/prisma.ts
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
```

> Chỉ 1 instance duy nhất cho toàn app — KHÔNG tạo `new PrismaClient()` trong service/controller riêng lẻ (leak connection pool).
