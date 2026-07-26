# Docker Code Templates

> **Phase 4 — deferred, backend only.** React Native (Expo) app KHÔNG chạy qua Docker cho local dev (dùng `expo start` + Expo Go/simulator) — Docker ở đây chỉ phục vụ backend ExpressJS + PostgreSQL khi Phase 4 triển khai.

---

## 1. Backend Dockerfile (`backend/Dockerfile`)

```dockerfile
# === Build stage ===
FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm prisma generate
RUN pnpm build

# === Runtime stage ===
FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

EXPOSE 8000

CMD ["node", "dist/server.js"]
```

---

## 2. Backend Dev Dockerfile (`backend/Dockerfile.dev`)

```dockerfile
FROM node:20-alpine

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 8000

CMD ["pnpm", "dev"]
```

---

## 3. Docker Compose (`docker-compose.yml` — project root)

```yaml
services:
  app:
    build: ./backend
    ports:
      - '8000:8000'
    env_file:
      - ./backend/.env
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-postgres}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: app_db
    ports:
      - '5432:5432'
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U postgres']
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

---

## 4. Docker Compose Dev Override (`docker-compose.dev.yml` — project root)

**Usage**: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up`

```yaml
services:
  app:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    volumes:
      - ./backend:/app
      - /app/node_modules # isolate container node_modules from host
    environment:
      - NODE_ENV=development
    command: >
      sh -c "
        pnpm install &&
        pnpm prisma migrate deploy &&
        pnpm dev
      "
```

---

## 5. Docker Compose Test (`docker-compose.test.yml` — project root)

Standalone PostgreSQL instance cho backend test (khi Phase 4 quyết định testing strategy). Dùng tmpfs cho tốc độ.

```yaml
services:
  test-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: test_db
    ports:
      - '5433:5432'
    tmpfs:
      - /var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U test -d test_db']
      interval: 2s
      timeout: 5s
      retries: 10
```

---

### Key Differences (Production vs Development)

| Aspect | Production (`docker-compose.yml`) | Development (`docker-compose.dev.yml`) |
| --- | --- | --- |
| **Dockerfile** | `Dockerfile` (multi-stage, no dev deps) | `Dockerfile.dev` (single stage, includes dev deps) |
| **Reload** | No (static build) | `pnpm dev` (tsx watch) |
| **Volumes** | None (code baked in image) | `./backend:/app` + `/app/node_modules` anonymous volume |
| **Migration** | Chạy thủ công (`prisma migrate deploy` qua CI/CD) | `prisma migrate deploy` tự động on startup |
