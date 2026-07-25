# Zod Schema Patterns

## Base Pattern — Không cần lớp chuyển đổi camelCase

Prisma model field đã là `camelCase` (map từ cột DB `snake_case` qua `@map`) — Zod schema định nghĩa field khớp trực tiếp, không cần alias hay base class tương tự `AppBaseModel`.

```typescript
import { z } from 'zod';

export const employeeResponseSchema = z.object({
  id: z.number(),
  fullName: z.string(),
  departmentId: z.number(),
  isActive: z.boolean(),
  createdAt: z.date(),
});
```

## Request Schemas

```typescript
// Create — chỉ field client gửi lên
export const employeeCreateSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  departmentId: z.number().int().positive(),
  position: z.string().optional(),
});

// Update — toàn bộ field optional (PATCH semantics)
export const employeeUpdateSchema = employeeCreateSchema.partial();

// Filter — query parameters (mọi query param vào Express đều là string, coerce trước)
export const employeeFilterSchema = z.object({
  departmentId: z.coerce.number().optional(),
  isActive: z.coerce.boolean().optional(),
  search: z.string().optional(),
});

export type EmployeeCreateInput = z.infer<typeof employeeCreateSchema>;
export type EmployeeUpdateInput = z.infer<typeof employeeUpdateSchema>;
export type EmployeeFilterInput = z.infer<typeof employeeFilterSchema>;
```

> **Query params luôn là string** khi vào Express (`req.query`) — PHẢI dùng `z.coerce.number()`/`z.coerce.boolean()` cho field số/boolean, không dùng `z.number()` trần (sẽ fail parse vì nhận `"5"` thay vì `5`).

## Response Schemas

```typescript
// Single item — thường dùng thẳng Prisma return type, chỉ viết Zod schema khi cần lọc field
export const employeeResponseSchema = z.object({
  id: z.number(),
  fullName: z.string(),
  email: z.string(),
  departmentId: z.number(),
  departmentName: z.string(), // flatten từ relation include
  isActive: z.boolean(),
});

// List với pagination
export const employeeListResponseSchema = z.object({
  data: z.array(employeeResponseSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
});

// Nested response
export const teamDetailResponseSchema = z.object({
  id: z.number(),
  name: z.string(),
  members: z.array(employeeResponseSchema),
  memberCount: z.number(),
});
```

## Enum Handling

```typescript
// Enum khai báo trong schema.prisma:
// enum WorkType { OFFICE REMOTE HYBRID }

import { WorkType } from '@prisma/client';
import { z } from 'zod';

// Validate field khớp đúng Prisma enum — dùng z.nativeEnum, KHÔNG tự định nghĩa lại enum string rời rạc
export const scheduleCreateSchema = z.object({
  workType: z.nativeEnum(WorkType),
  workDate: z.coerce.date(),
});
```

> Import enum từ `@prisma/client` (nguồn duy nhất) — KHÔNG định nghĩa lại enum trùng lặp trong `schemas/`. Tương tự nguyên tắc "enum import từ `app.core.enums`" bên FastAPI, chỉ khác nguồn là Prisma Client thay vì module tự viết.

## Validation Patterns (refine / superRefine)

```typescript
import { z } from 'zod';

export const scheduleCreateSchema = z
  .object({
    workDate: z.coerce.date(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
  })
  .refine((data) => data.workDate >= new Date(new Date().toDateString()), {
    message: 'Work date cannot be in the past',
    path: ['workDate'],
  })
  .refine(
    (data) => !data.startTime || !data.endTime || data.startTime < data.endTime,
    { message: 'End time must be after start time', path: ['endTime'] },
  );
```

## Nullable vs Optional (STRICT)

- DB column nullable (`String?` trong Prisma) → Zod field `.nullable()` (chấp nhận `null` tường minh)
- Client không bắt buộc gửi field → Zod field `.optional()` (field có thể vắng mặt trong payload)
- Field vừa nullable vừa optional (PATCH, client có thể gửi `null` để xoá giá trị): `.nullable().optional()`
- KHÔNG dùng `.optional()` một mình để thay cho `.nullable()` khi DB column thực sự cho phép `NULL` — 2 khái niệm khác nhau: field vắng mặt trong JSON ≠ field có giá trị `null`

## Response Trực Tiếp Từ Prisma (không cần `model_validate`)

```typescript
// Prisma Client trả object đã đúng camelCase field — không cần bước convert
const team = await prisma.team.findUnique({ where: { id: teamId } });
res.status(200).json({ data: team, message: 'OK' });

// Với relation include — field cũng camelCase sẵn
const teamDetail = await prisma.team.findUnique({
  where: { id: teamId },
  include: { members: true },
});
res.status(200).json({ data: teamDetail, message: 'OK' });
```

> Khác với Pydantic (`TeamResponse.model_validate(team, from_attributes=True)`), Prisma Client return type ĐÃ khớp shape mong muốn — chỉ cần Zod response schema khi cần LỌC BỚT field nhạy cảm trước khi trả về client (vd. ẩn `passwordHash`).
