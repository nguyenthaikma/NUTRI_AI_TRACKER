# Backend Code Templates

> **Phase 4 — deferred.** Chỉ chạy scaffold này khi Phase 4 backend thực sự bắt đầu triển khai.

Code templates for the `setup` skill (backend). Copy these exactly when scaffolding.

---

## 1. Package Manifest (`backend/package.json`)

```json
{
  "name": "{{PROJECT_NAME}}-backend",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc -p tsconfig.json",
    "start": "node dist/server.js",
    "lint": "eslint .",
    "format": "prettier --write \"src/**/*.ts\"",
    "format:check": "prettier --check \"src/**/*.ts\"",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "express": "5.0.1",
    "@prisma/client": "5.22.0",
    "zod": "3.24.1",
    "pino": "9.5.0",
    "pino-http": "10.3.0",
    "cors": "2.8.5",
    "dotenv": "16.4.7"
  },
  "devDependencies": {
    "typescript": "5.6.3",
    "prisma": "5.22.0",
    "tsx": "4.19.2",
    "eslint": "9.16.0",
    "@typescript-eslint/eslint-plugin": "8.18.0",
    "@typescript-eslint/parser": "8.18.0",
    "prettier": "3.4.2",
    "@types/express": "5.0.0",
    "@types/node": "22.10.1",
    "@types/cors": "2.8.17"
  }
}
```

---

## 2. TypeScript Config (`backend/tsconfig.json`)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src"]
}
```

---

## 3. ESLint Config (`backend/eslint.config.js`)

```javascript
const tseslint = require('typescript-eslint');

module.exports = tseslint.config(
  ...tseslint.configs.recommended,
  {
    ignores: ['dist/**'],
  },
);
```

## 4. Prettier Config (`backend/.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100
}
```

---

## 5. Prisma Schema Skeleton (`backend/prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Model đầu tiên tạo khi implement feature qua skill `api-layer`/`database`.
// Xem docs/database/schema.md cho DB design đầy đủ.
```

---

## 6. Environment Config (`backend/src/config/env.ts`)

```typescript
import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().default(8000),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z.string().default(''),
});

export const env = envSchema.parse(process.env);

export const corsOrigins = env.CORS_ORIGINS.split(',')
  .map((o) => o.trim())
  .filter(Boolean);
```

## 7. Shared Constants (`backend/src/config/constants.ts`)

```typescript
// Hằng số dùng chung 2+ file — KHÔNG định nghĩa lại rải rác trong service
export const APP_TIMEZONE = 'Asia/Ho_Chi_Minh';
```

---

## 8. Prisma Client Singleton (`backend/src/lib/prisma.ts`)

```typescript
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
```

## 9. Logger (`backend/src/lib/logger.ts`)

```typescript
import pino from 'pino';
import { env } from '../config/env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport: env.NODE_ENV === 'production' ? undefined : { target: 'pino-pretty' },
});
```

---

## 10. AppError (`backend/src/errors/app-error.ts`)

```typescript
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

## 11. Error Codes (`backend/src/errors/error-codes.ts`)

```typescript
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;
```

## 12. Error Messages (`backend/src/errors/error-messages.ts`)

```typescript
export const ErrorMessage = {
  VALIDATION_ERROR: 'Invalid request',
  NOT_FOUND: 'Resource not found',
  INTERNAL_ERROR: 'Internal server error',
} as const;
```

---

## 13. Validate Middleware (`backend/src/middlewares/validate.ts`)

```typescript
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

## 14. Global Error Handler (`backend/src/middlewares/error-handler.ts`)

```typescript
import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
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

  logger.error({ err, path: req.path }, 'unhandled_error');
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } });
}
```

---

## 15. Health Service (`backend/src/services/health.service.ts`)

```typescript
import { prisma } from '../lib/prisma';

export const healthService = {
  async check() {
    let database: 'healthy' | 'unhealthy' = 'healthy';
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'unhealthy';
    }
    return { status: 'ok', database };
  },
};
```

## 16. Health Controller (`backend/src/controllers/health.controller.ts`)

```typescript
import type { Request, Response } from 'express';
import { healthService } from '../services/health.service';

export const healthController = {
  async check(_req: Request, res: Response) {
    const result = await healthService.check();
    res.status(200).json({ data: result, message: 'OK' });
  },
};
```

## 17. Health Route (`backend/src/routes/health.routes.ts`)

```typescript
import { Router } from 'express';
import { healthController } from '../controllers/health.controller';

export const healthRouter = Router();

healthRouter.get('/', healthController.check);
```

---

## 18. Express App (`backend/src/app.ts`)

```typescript
import express from 'express';
import cors from 'cors';
import pinoHttp from 'pino-http';
import { corsOrigins } from './config/env';
import { logger } from './lib/logger';
import { healthRouter } from './routes/health.routes';
import { errorHandler } from './middlewares/error-handler';

export const app = express();

app.use(cors({ origin: corsOrigins.length > 0 ? corsOrigins : false }));
app.use(express.json());
app.use(pinoHttp({ logger }));

app.use('/api/v1/health', healthRouter);

app.use(errorHandler);
```

## 19. Server Entry (`backend/src/server.ts`)

```typescript
import { app } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';

app.listen(env.PORT, () => {
  logger.info(`Server listening on port ${env.PORT}`);
});
```

---

## 20. Environment Template (`backend/.env.example`)

```env
NODE_ENV=development
PORT=8000

# Database Configuration
# For Docker Compose, "db" should be the database service host.
DATABASE_URL=postgresql://postgres:postgres@db:5432/app_db

# CORS whitelist, comma-separated — KHÔNG dùng "*" trong production
CORS_ORIGINS=
```

## 21. Git Ignore (`backend/.gitignore`)

```gitignore
node_modules/
dist/
.env
*.log
```

---

## 22. README (`backend/README.md`)

`````markdown
# Backend — {{PROJECT_NAME}}

ExpressJS backend cho {{PROJECT_NAME}} (Phase 4 — post-MVP, xem `docs/requirements/PRD.md` §7.4).

## Tech Stack

| Component       | Technology       |
| --------------- | ----------------- |
| Language        | TypeScript (strict) |
| Framework       | ExpressJS 5       |
| ORM             | Prisma            |
| Database        | PostgreSQL        |
| Validation      | Zod               |
| Logging         | pino              |
| Package Manager | pnpm              |

## Getting Started

### Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/)
- PostgreSQL 16+ (hoặc Docker)

### Installation

```bash
cd backend
pnpm install
```

### Environment

```bash
cp .env.example .env
# Điền DATABASE_URL thật
```

### Run Development Server

```bash
pnpm dev
```

### Database Migrations

```bash
pnpm prisma migrate dev --name init
```

## Code Quality

```bash
pnpm typecheck
pnpm lint
pnpm format:check
```

> Chưa có automated test framework được quyết định cho Phase 4 (PRD §7.3) — verify thủ công qua Postman/curl (xem `api-layer/SKILL.md` Phase 7).

## Project Structure

```text
backend/
├── src/
│   ├── routes/          # HTTP routing
│   ├── controllers/     # Parse req/res
│   ├── services/        # Business logic, gọi Prisma trực tiếp
│   ├── schemas/         # Zod request/response schema
│   ├── middlewares/      # validate, error-handler
│   ├── errors/           # AppError + centralized code/message
│   ├── config/           # env, constants
│   └── lib/              # Prisma Client, logger singleton
├── prisma/               # schema.prisma + migrations
└── Dockerfile
```
`````
