---
name: setup
description: Scaffold the initial project — React Native (Expo) mobile app in frontend/ (MVP) + ExpressJS/Prisma backend in backend/ (Phase 4, deferred) — symmetric monorepo layout. Use when starting the project or bootstrapping FOUND-RN-SETUP.
---

# init-project

> Stack thật: React Native (Expo) client-only MVP (ADR-002, `docs/infra/system-architecture.md`). Backend ExpressJS là Phase 4 — post-MVP, deferred (PRD §7.1/§7.4). Cấu trúc repo là **monorepo đối xứng**: `frontend/` (Expo app) và `backend/` (ExpressJS, Phase 4) — quyết định do user chốt, dù MVP hiện chưa có backend. Phần Frontend (Phase 0-4) dùng được NGAY. Phần Backend (Phase 5-10) chỉ chạy khi Phase 4 thực sự bắt đầu.

## Reference Files

Read these before executing the workflow:

- `.claude/skills/frontend-feature/references/frontend-tech-stack.md` — frontend architecture & naming conventions
- `.claude/skills/api-layer/references/backend-tech-stack.md` — backend architecture & naming conventions (Phase 4)
- `.claude/rules/content-conventions.md` — language & code style
- `.claude/rules/security.md` — security rules (auto-loaded)
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `.claude/skills/setup/references/frontend-project-structure.md` — frontend project layout (`frontend/`)
- `.claude/skills/setup/references/frontend-code-templates.md` — frontend code templates
- `.claude/skills/setup/references/backend-project-structure.md` — backend project layout (`backend/`, Phase 4)
- `.claude/skills/setup/references/backend-code-templates.md` — backend code templates (Phase 4)
- `.claude/skills/setup/references/docker-code-templates.md` — Docker & docker-compose templates (Phase 4, backend only)

## 1. Overview

Scaffold dự án từ đầu theo cấu trúc monorepo đối xứng: `frontend/` + `backend/`. Skill này sinh ra:

> **Placeholder**: Template dùng `{{PROJECT_NAME}}`. Khi scaffold, thay bằng tên project thật (README, `package.json`, `app.json`, i18n `appName`...).

**Root** (chạy trước cả 2 phần):

- `README.md` tổng quan monorepo, trỏ vào `frontend/` và `backend/`
- `.gitignore` cho OS/editor cruft dùng chung

**Frontend** (`frontend/` — React Native/Expo, MVP, chạy ngay):

- Package management (`pnpm` + `package.json`)
- Expo config (`app.json`/`app.config.ts`), EAS Build profiles (`eas.json`)
- Code quality tooling (ESLint `eslint-config-expo`, Prettier, TypeScript strict)
- NativeWind + React Native Paper theme (brand color `#FF7F50`)
- Expo Router root layout (Providers: SafeArea, Paper, TanStack Query)
- i18n (react-i18next + expo-localization — vi/en)
- Data Source skeleton (`AIServiceClient`, `SqliteMealDataSource`, `ImageFileDataSource`)
- Error Boundary

**Backend** (`backend/` — ExpressJS + Prisma, Phase 4, deferred, KHÔNG chạy cho MVP):

- Package management (`pnpm` + `package.json`)
- Docker setup (multi-stage build + docker-compose với PostgreSQL)
- Code quality tooling (ESLint, Prettier, TypeScript strict)
- Prisma schema skeleton
- Environment config qua Zod-validated `env.ts`
- Structured logging với `pino`
- `AppError` hierarchy + global error handler
- ExpressJS app entry point + health check endpoint

## 2. Usage

**Standalone** (khi bootstrap project hoặc chạy task `FOUND-RN-SETUP`):

```text
/setup
```

Mặc định chạy Phase Root + Frontend (Phase 0-4). Chỉ chạy thêm phần Backend nếu được yêu cầu rõ ràng (vd. `/setup backend` khi Phase 4 bắt đầu).

**From sprint execute** (task type Setup):

```text
Read `.claude/skills/setup/SKILL.md` and follow the workflow.
```

## 3. Tools

| Tool | Purpose |
| --- | --- |
| `Read` | Read reference files (tech-stack rules, security rules, templates) |
| `Glob` | Check if files/folders already exist to avoid overwriting |
| `Write` | Create new files (config, source code, etc.) |
| `Edit` | Update existing files (add dependency, register route, etc.) |
| `Bash` | Run `pnpm install`, `npx expo install --check`, `pnpm prisma generate`, etc. |

## 4. Workflow

Execute these phases in strict order. **Phase R** là Root. **Phases 0-4** là **Frontend** (`frontend/`, MVP, chạy ngay). **Phases 5-10** là **Backend** (`backend/`, Phase 4, deferred — chỉ chạy khi được yêu cầu rõ ràng).

---

### Phase R — Root Pre-flight & Shared Files

1. Check nếu project đã có `frontend/` hoặc `backend/` folder ở root
   - Nếu có: **STOP** và hỏi user overwrite hay skip phần đã tồn tại
   - Nếu chưa: tiếp tục
2. Create `README.md` (root):

   ```markdown
   # {{PROJECT_NAME}}

   Monorepo — mobile app (client-only MVP) + backend (Phase 4, deferred).

   | Thư mục | Nội dung | Trạng thái |
   | --- | --- | --- |
   | [`frontend/`](./frontend/README.md) | React Native (Expo) mobile app | MVP — active |
   | [`backend/`](./backend/README.md) | ExpressJS + Prisma API | Phase 4 — deferred |

   Xem `docs/requirements/PRD.md` và `docs/infra/system-architecture.md` cho kiến trúc đầy đủ.
   ```

3. Create `.gitignore` (root) — chỉ cho OS/editor cruft dùng chung, mỗi subfolder có `.gitignore` riêng cho ignore rule đặc thù (node_modules, .env, .expo/...):

   ```gitignore
   .DS_Store
   .idea
   *.log
   ```

### Phase 1 — Frontend Package Management

1. Create thư mục `frontend/`
2. Generate `frontend/package.json` theo `references/frontend-code-templates.md` §1
3. Run `cd frontend && pnpm install`
4. Run `cd frontend && npx expo install --check` để verify version Expo SDK/RN tương thích lẫn nhau (Expo SDK version cụ thể chưa chốt trước — SAD §10.2)

### Phase 2 — Frontend Configuration Files

Create các file trong `frontend/` theo `references/frontend-code-templates.md`:

| # | File | Description |
| --- | --- | --- |
| 1 | `app.json` | Expo static config (name, slug, icon, splash, plugins) |
| 2 | `app.config.ts` | Expo dynamic config — expose `extra.aiProviderApiKey` từ env |
| 3 | `eas.json` | EAS Build profiles (development/preview/production) |
| 4 | `tsconfig.json` | Extends `expo/tsconfig.base`, strict, path alias `@/*` |
| 5 | `babel.config.js` | `babel-preset-expo` + `nativewind/babel` |
| 6 | `metro.config.js` | Metro wrapped cho NativeWind |
| 7 | `tailwind.config.js` | NativeWind content paths + brand color token |
| 8 | `global.css` | Tailwind directives |
| 9 | `eslint.config.js` | `eslint-config-expo` flat config |
| 10 | `.prettierrc` + `.prettierignore` | Prettier config |
| 11 | `.env.example` | Environment template (NO real credentials) |
| 12 | `.gitignore` | Git ignore (`.expo/`, `node_modules/`, `.env`) |
| 13 | `.vscode/settings.json` + `extensions.json` | Format on save, recommended extensions |

### Phase 3 — Frontend Source Code

Create files trong `frontend/` theo `references/frontend-code-templates.md`:

| # | File | Description |
| --- | --- | --- |
| 1 | `app/_layout.tsx` | Root layout: `SafeAreaProvider` + `PaperProvider` + `QueryClientProvider` + i18n init |
| 2 | `app/index.tsx` | Entry route skeleton (thay bằng Home Screen khi implement US đầu tiên) |
| 3 | `src/theme/tokens.ts` | Brand color `#FF7F50` — dùng chung NativeWind + Paper theme |
| 4 | `src/i18n/index.ts` + `locales/vi.json` + `locales/en.json` | i18next config (default vi, fallback vi) |
| 5 | `src/config/env.ts` | Env qua `expo-constants` |
| 6 | `src/config/queryClient.ts` | TanStack Query defaults |
| 7 | `src/data/datasources/AIServiceClient.ts` | Adapter interface skeleton (provider chưa chốt — SAD §10.2) |
| 8 | `src/data/datasources/SqliteMealDataSource.ts` | expo-sqlite skeleton (schema thật tạo khi implement feature Meal) |
| 9 | `src/data/datasources/ImageFileDataSource.ts` | expo-file-system skeleton |
| 10 | `src/components/ErrorBoundary.tsx` | React Error Boundary |
| 11 | `README.md` | Getting started, tech stack, project structure |

Tạo `.gitkeep` cho thư mục rỗng: `src/features/`, `src/hooks/`, `assets/`.

### Phase 4 — Frontend Verification

1. Check tất cả file đã tạo thành công qua `Glob`
2. **TypeScript check**: `cd frontend && pnpm typecheck`
3. **Lint**: `cd frontend && pnpm lint`
4. **Format check**: `cd frontend && pnpm format:check`
5. **Dev server smoke test**: `cd frontend && pnpm start` (verify Metro bundler khởi động không lỗi, Ctrl+C sau khi thấy QR code)

> Toàn bộ code sinh ra PHẢI pass TypeScript, ESLint, Prettier. Fix trước khi coi Frontend setup hoàn thành. Không có bước test tự động (ADR-009, PRD §7.3).

---

> **⛔ DỪNG TẠI ĐÂY cho MVP.** Các phase dưới đây (5-10) chỉ chạy khi Phase 4 backend được lên kế hoạch chính thức — không tự ý chạy tiếp chỉ vì đang scaffold project.

### Phase 5 — Backend Package Management (Phase 4 — deferred)

1. Create thư mục `backend/`
2. Generate `backend/package.json` theo `references/backend-code-templates.md` §1
3. Run `cd backend && pnpm install`

### Phase 6 — Docker Setup (Phase 4 — deferred)

Create Docker files theo `references/docker-code-templates.md`:

| # | File | Description |
| --- | --- | --- |
| 1 | `backend/Dockerfile` | Multi-stage: `node:20-alpine` → minimal runtime |
| 2 | `docker-compose.yml` (root) | Production: `app` (8000) + `db` (PostgreSQL 5432) |
| 3 | `backend/Dockerfile.dev` | Dev: single stage, `pnpm dev` |
| 4 | `docker-compose.dev.yml` (root) | Dev overrides: volume mounts, auto migration |
| 5 | `docker-compose.test.yml` (root) | Test DB: PostgreSQL trên port 5433, tmpfs |

### Phase 7 — Backend Environment Configuration (Phase 4 — deferred)

1. Create `backend/.env.example` (NO real credentials) theo `references/backend-code-templates.md` §20
2. Create `backend/.env` copy từ `.env.example`
3. Verify `.env` nằm trong `backend/.gitignore`

### Phase 8 — Backend Base Code (Phase 4 — deferred)

Create files trong `backend/` theo `references/backend-code-templates.md`:

| # | File | Description |
| --- | --- | --- |
| 1 | `tsconfig.json` + `eslint.config.js` + `.prettierrc` | Code quality config |
| 2 | `prisma/schema.prisma` | Prisma schema skeleton |
| 3 | `src/config/env.ts` + `constants.ts` | Zod-validated env, shared constants |
| 4 | `src/lib/prisma.ts` + `logger.ts` | Prisma Client singleton, pino logger |
| 5 | `src/errors/app-error.ts` + `error-codes.ts` + `error-messages.ts` | Error hierarchy |
| 6 | `src/middlewares/validate.ts` + `error-handler.ts` | Zod validate + global error handler |
| 7 | `src/services/health.service.ts` + `controllers/health.controller.ts` + `routes/health.routes.ts` | Health check endpoint |
| 8 | `src/app.ts` + `server.ts` | Express app entry point |
| 9 | `README.md` | Getting started, tech stack |

### Phase 9 — Prisma Init (Phase 4 — deferred)

1. Follow `.claude/skills/database/SKILL.md` để chạy `pnpm prisma migrate dev --name init` lần đầu (cần `DATABASE_URL` trỏ tới PostgreSQL đang chạy — `docker compose up -d db`)

### Phase 10 — Backend Verification (Phase 4 — deferred)

1. Check tất cả file đã tạo thành công qua `Glob`
2. **Lint & format**: `cd backend && pnpm lint && pnpm format:check`
3. **Type check**: `cd backend && pnpm typecheck`
4. **Docker validate**: `docker compose config -q` (từ root)
5. **Smoke test**: `cd backend && pnpm dev` → `curl localhost:8000/api/v1/health`

> Chưa có automated test framework quyết định cho Phase 4 (PRD §7.3) — không có bước test coverage ở đây.

---

## 5. Output Specifications

**Language**: Code and comments in English (per `content-conventions.md`)

**Repo layout**: Monorepo đối xứng `frontend/` + `backend/`, mỗi bên là 1 project Node độc lập (không dùng chung pnpm workspace/Turborepo)

**Frontend Structure**: See `references/frontend-project-structure.md`
**Frontend Templates**: See `references/frontend-code-templates.md`
**Backend Structure** (Phase 4): See `references/backend-project-structure.md`
**Backend Templates** (Phase 4): See `references/backend-code-templates.md`

## 6. Success Criteria

**ROOT SUCCESS**:

- `frontend/` và `backend/` (khi được scaffold) là 2 thư mục độc lập ở repo root
- Root `README.md` trỏ đúng vào README của từng subfolder

**FRONTEND SUCCESS** (MVP — bắt buộc):

- Tất cả file từ Phase 2, Phase 3 được tạo trong `frontend/`
- `cd frontend && pnpm install` hoàn thành không lỗi
- `pnpm typecheck` pass (không lỗi TypeScript)
- `pnpm lint` pass
- `pnpm format:check` pass
- `pnpm start` khởi động Metro bundler không lỗi
- `frontend/.env` nằm trong `frontend/.gitignore`, không có credential hardcode

**BACKEND SUCCESS** (Phase 4 — chỉ áp dụng khi Phase 5-10 được chạy):

- Tất cả file từ Phase 8 được tạo trong `backend/`
- `cd backend && pnpm install` hoàn thành không lỗi
- `docker compose config` validate thành công
- Express app import không lỗi
- `backend/.env` nằm trong `backend/.gitignore`

**FAILURE**:

- Hardcoded API key/database URL (phải qua env)
- `.env` bị commit hoặc không có trong `.gitignore`
- TypeScript errors (frontend hoặc backend)
- Thiếu path alias `@/` configuration
- Hardcoded user-facing string (phải qua i18n)
- Sinh code trực tiếp ở repo root thay vì trong `frontend/`/`backend/`
- Chạy Phase 5-10 (Backend) khi không được yêu cầu rõ ràng cho MVP
