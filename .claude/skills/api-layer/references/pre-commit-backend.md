# Pre-commit Checklist — Backend (ExpressJS / TypeScript)

> Không có bước test tự động — chiến lược test cho backend Phase 4 CHƯA được quyết định (PRD §7.3 chỉ chốt "không automated test" cho MVP client-only; Phase 4 "sẽ được xem xét lại" khi thực sự triển khai). KHÔNG tự thêm bước Jest/Vitest/Supertest vào checklist này cho tới khi có quyết định chính thức.

Run all: `cd backend && pnpm eslint . && pnpm prettier --check "src/**/*.ts" && pnpm tsc --noEmit`

| Hook | Command | Key rules |
| --- | --- | --- |
| **eslint** | `pnpm eslint .` | `@typescript-eslint` recommended + `eslint-plugin-import` (import order: builtin → external → internal). No unused imports/vars |
| **prettier** | `pnpm prettier --check "src/**/*.ts"` | singleQuote, printWidth 100, trailingComma all, semi true, 2-space indent |
| **tsc strict** | `pnpm tsc --noEmit` | Xem common failures bên dưới |

## tsc strict — common failures

- Bare `any` → dùng type cụ thể, hoặc `unknown` nếu thật sự chưa biết type
- Thiếu return type trên function public → thêm `: ReturnType`
- `noUnusedLocals`/`noUnusedParameters` → xoá biến/import không dùng hoặc prefix `_`
- Import Prisma enum/type sai path → luôn import từ `@prisma/client`

## Environment Variable Sync

Khi thêm config/env var mới: `backend/src/config/env.ts` → phải đồng thời cập nhật `backend/.env.example` (placeholder, không phải giá trị thật).

## Prisma Sync Check

Trước khi coi task hoàn thành, verify:

- Mọi thay đổi `schema.prisma` đã có migration tương ứng trong `backend/prisma/migrations/` (xem `database/SKILL.md`)
- `pnpm prisma generate` đã chạy lại nếu `schema.prisma` thay đổi (Prisma Client type phải khớp schema mới nhất)
