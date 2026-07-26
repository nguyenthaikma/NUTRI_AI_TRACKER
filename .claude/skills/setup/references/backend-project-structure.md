# Backend Project Structure

> **Phase 4 — deferred.** Backend ExpressJS chỉ bắt đầu khi Phase 4 được lên kế hoạch chính thức (PRD §7.1/§7.4). Cấu trúc dưới đây chuẩn bị trước để không phải thiết kế lại khi Phase 4 tới; KHÔNG chạy scaffold này cho MVP.

Standard directory layout cho backend ExpressJS + Prisma + TypeScript. Khớp convention đã định trong `.claude/skills/api-layer/references/backend-tech-stack.md` (Route → Controller → Service → Prisma trực tiếp — không có Repository layer riêng).

```text
backend/                          # Backend source code (Phase 4)
├── README.md                     # Getting started, tech stack, project structure
├── .env.example                  # Environment template (NO real secrets)
├── .gitignore                    # Git ignore rules (Node-specific)
├── package.json                  # pnpm, scripts, dependencies
├── pnpm-lock.yaml                 # Lock file (auto-generated)
├── tsconfig.json                 # TypeScript strict config
├── eslint.config.js               # ESLint flat config
├── .prettierrc                    # Prettier config
├── Dockerfile                    # Multi-stage Docker build
│
├── prisma/
│   ├── schema.prisma              # Data model (source of truth cho DB schema)
│   └── migrations/                # Prisma Migrate history
│
└── src/
    ├── app.ts                     # Express app setup (middleware, routes, error handler)
    ├── server.ts                  # Entry point — app.listen()
    │
    ├── routes/                    # Route declarations — chỉ gọi Controller
    │   └── health.routes.ts
    │
    ├── controllers/               # Parse req, gọi Service, gửi res — KHÔNG business logic, KHÔNG gọi Prisma
    │   └── health.controller.ts
    │
    ├── services/                  # Business logic — gọi Prisma trực tiếp
    │   └── health.service.ts
    │
    ├── schemas/                   # Zod request/response schema
    │   └── .gitkeep
    │
    ├── middlewares/               # Custom middleware
    │   ├── validate.ts            #   Zod validate middleware (body/query/params)
    │   └── error-handler.ts       #   Global error handler
    │
    ├── errors/                    # Error hierarchy
    │   ├── app-error.ts           #   AppError base class
    │   ├── error-codes.ts         #   Centralized error code constants
    │   └── error-messages.ts      #   Centralized error message strings
    │
    ├── config/
    │   ├── env.ts                 #   Zod-validated environment config
    │   └── constants.ts           #   Shared constants (thresholds, regex, timezone)
    │
    └── lib/
        ├── prisma.ts              #   PrismaClient singleton
        └── logger.ts              #   pino logger setup
```

## Layer Responsibilities

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Route** | `src/routes/` | HTTP path + middleware chain, gọi Controller |
| **Controller** | `src/controllers/` | Parse `req`, gọi Service, gửi `res` |
| **Service** | `src/services/` | Business logic, gọi Prisma trực tiếp |
| **Schema** | `src/schemas/` | Zod validation cho request/response |
| **Errors** | `src/errors/` | `AppError` + centralized code/message |
| **Config** | `src/config/` | Env validation, shared constants |
| **Lib** | `src/lib/` | Singleton instances (Prisma Client, logger) |

## Naming Conventions

| Item | Convention | Example |
| --- | --- | --- |
| Directory | `kebab-case` | `src/controllers/` |
| TypeScript file | `kebab-case.ts` với suffix theo layer | `team.service.ts`, `team.controller.ts`, `team.routes.ts`, `team.schema.ts` |
| Prisma model | `PascalCase`, field `camelCase`, map `@map`/`@@map` về `snake_case` | `model Team { departmentId Int @map("department_id") } @@map("teams")` |
| Class/Interface | `PascalCase` | `AppError` |
