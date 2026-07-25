# General Backend Rules & Tech Stack

> Backend ExpressJS là **Phase 4 (post-MVP, deferred)** — xem `docs/requirements/PRD.md` §7.2/§7.4 và `docs/infra/system-architecture.md` ADR-002. MVP (Phase 1→3) là client-only, không có backend riêng. File này chuẩn bị convention TRƯỚC cho Phase 4 — chưa có code thật nào chạy theo convention này tại thời điểm viết (2026-07-25).

## 1. Core Technology

| Component | Technology |
| --- | --- |
| **Language** | TypeScript (strict mode) |
| **Runtime** | Node.js LTS |
| **Framework** | ExpressJS 5 (native async error propagation — không cần `express-async-errors`) |
| **Package Manager** | `pnpm` |
| **Database** | PostgreSQL |
| **ORM** | Prisma |
| **Migrations** | Prisma Migrate (`prisma migrate dev` / `prisma migrate deploy`) |
| **Validation** | Zod |
| **Logging** | `pino` + `pino-http` (structured JSON, request-scoped) |

> **Testing**: Chưa quyết định. PRD §7.3 chỉ chốt "không automated test" cho MVP client-only; chiến lược test cho Phase 4 backend "sẽ được xem xét lại" (chưa xảy ra). KHÔNG tự thêm Jest/Vitest/Supertest vào stack cho tới khi có quyết định chính thức — xem `pre-commit-backend.md`.

## 2. Project Architecture (Layered — Idiomatic Express, KHÔNG map 1-1 từ FastAPI)

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Routes** | `backend/src/routes/` | Khai báo `express.Router()`, gắn middleware validate + controller, KHÔNG chứa logic |
| **Controller** | `backend/src/controllers/` | Parse `req` (params/query/body đã qua Zod validate), gọi Service, gửi `res` — KHÔNG chứa business logic, KHÔNG gọi Prisma trực tiếp |
| **Service** | `backend/src/services/` | Business logic, orchestration, gọi **Prisma trực tiếp** (Prisma Client đã là data-access layer — KHÔNG cần thêm Repository layer riêng) |
| **Schemas** | `backend/src/schemas/` | Zod schema cho request body/query/params + response shape (nếu cần) |
| **Prisma** | `backend/prisma/schema.prisma`, `backend/prisma/migrations/` | Data model + migration history |
| **Middlewares** | `backend/src/middlewares/` | `validate(schema)` (Zod), `errorHandler`, auth guard (khi có), CORS |
| **Errors** | `backend/src/errors/` | `AppError` class + centralized error codes/messages |
| **Config** | `backend/src/config/env.ts` | Load + validate `process.env` bằng Zod schema tại startup |
| **Utils** | `backend/src/utils/` | Helper thuần, không phụ thuộc layer khác |
| **Prisma Client singleton** | `backend/src/lib/prisma.ts` | 1 instance `PrismaClient` duy nhất, import từ đây ở mọi Service |

> **Vì sao bỏ Repository layer**: Prisma Client đã là abstraction over SQL (type-safe query builder) — thêm 1 lớp Repository bọc quanh Prisma chỉ tạo indirection không cần thiết (gọi thẳng `prisma.team.findMany()` trong Service đã đủ rõ ràng và type-safe). Đây là pattern phổ biến nhất trong codebase Express+Prisma production, khác với SQLAlchemy (nơi Repository tách session/query logic khỏi ORM model có giá trị thật).

## 3. Naming Conventions & Mapping (STRICT)

| Context | Convention | Example |
| --- | --- | --- |
| **Database** (tables, columns) | `snake_case` | `users`, `created_at` |
| **Prisma model / field** (schema.prisma) | `PascalCase` model, `camelCase` field, map về `snake_case` bằng `@map`/`@@map` | `model Team { departmentId Int @map("department_id") } @@map("teams")` |
| **API Payloads** (JSON) | `camelCase` | `firstName`, `createdAt` |
| **TypeScript variables/functions** | `camelCase` | `getUserById` |
| **TypeScript types/interfaces/classes** | `PascalCase` | `UserService`, `AppError` |
| **TypeScript files** | `kebab-case` với suffix theo layer | `team.controller.ts`, `team.service.ts`, `team.routes.ts`, `team.schema.ts` |

> Vì Prisma field đã là `camelCase` (qua `@map` về cột `snake_case`), Prisma Client trả về object `camelCase` NGAY, không cần lớp chuyển đổi tương tự `AppBaseModel` của Pydantic — Zod response schema chỉ cần định nghĩa field `camelCase` khớp với Prisma model.

### Enum Convention

- Định nghĩa `enum` trong `schema.prisma` (Prisma tự tạo PostgreSQL native `ENUM` type qua migration) — KHÔNG cần thao tác `create_type=False` thủ công như Alembic, Prisma Migrate tự xử lý idempotent.
- Zod: dùng `z.enum([...])` hoặc `z.nativeEnum(PrismaEnum)` (import enum từ `@prisma/client`) để validate request field khớp đúng giá trị Prisma enum.

### Transaction Pattern (STRICT)

- Không có "auto-commit per request" như `get_db()` của FastAPI — Service tự quyết định transaction boundary.
- Single-write operation: gọi thẳng `prisma.team.create(...)` — Prisma tự transaction ngầm cho 1 write.
- Multi-step write (vd. tạo record + update record khác trong cùng nghiệp vụ): PHẢI bọc trong `prisma.$transaction(async (tx) => { ... })`, dùng `tx` thay vì `prisma` bên trong callback — đảm bảo atomic.

### CORS Middleware (STRICT)

- `app.ts` PHẢI dùng middleware `cors()` với `origin` là whitelist từ `env.CORS_ORIGINS` (mảng, không dùng `"*"` production).
- Thiếu CORS → browser chặn toàn bộ cross-origin request từ FE.

### Trailing Slash

- Express (default, non-strict routing) coi `/api/v1/teams` và `/api/v1/teams/` là CÙNG route — không cần cấu hình đặc biệt như `redirect_slashes=False` của FastAPI. Không bật `strict routing` trừ khi có lý do cụ thể.
- Route collection dùng `router.get("/", ...)` như bình thường (khác FastAPI, Express không có vấn đề `""` vs `"/"`).

## 4. RESTful API Standards

- Danh từ số nhiều cho resource (vd. `/api/v1/users`, không phải `/api/v1/user`)
- HTTP method đúng ngữ nghĩa: `GET` (read), `POST` (create), `PATCH` (partial update), `PUT` (full update), `DELETE` (remove)
- Status code đúng: `200` (OK), `201` (Created), `204` (No Content cho DELETE)

## 5. Environment Variables

- Toàn bộ config sống trong `backend/src/config/env.ts` — parse + validate `process.env` bằng 1 Zod schema tại startup (fail-fast nếu thiếu/sai type), export object `env` đã validate cho toàn app dùng.
- Khi thêm biến mới vào `env.ts`, LUÔN thêm entry tương ứng vào `backend/.env.example` với placeholder an toàn (không phải secret thật).

## 6. Coding Standards & Documentation (STRICT)

- **Ngôn ngữ**: Code comment, docstring, commit message bằng **tiếng Anh**
- Tiếng Việt CHỈ được phép trong tài liệu nghiệp vụ ngoài code (nếu được yêu cầu rõ ràng)
- `async/await` cho mọi thao tác I/O (DB, external API)
- TypeScript strict mode: không `any`, không unused locals/params
- 2-space indent, single quotes, semicolons bắt buộc (khớp convention FE — xem Prettier config)

## 7. Pre-commit Compliance (MANDATORY)

> **Single source of truth**: `.claude/skills/api-layer/references/pre-commit-backend.md`
>
> Toàn bộ code sinh ra PHẢI pass: eslint, prettier, tsc strict. Xem checklist đầy đủ cho command và common failures.
