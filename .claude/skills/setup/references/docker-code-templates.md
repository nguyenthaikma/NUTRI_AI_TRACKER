# Docker Code Templates

All Docker-related templates for the fullstack project (backend + frontend + docker-compose).

---

## 1. Backend Dockerfile (`backend/Dockerfile`)

```dockerfile
# === Build stage ===
FROM python:3.13-slim AS builder

COPY --from=ghcr.io/astral-sh/uv:0.4.29 /uv /uvx /bin/

WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY . .
RUN uv sync --frozen --no-dev

# === Runtime stage ===
FROM python:3.13-slim

WORKDIR /app
COPY --from=builder /app /app

ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

---

## 2. Frontend Dockerfile (`frontend/Dockerfile`)

```dockerfile
# === Build stage ===
FROM node:22-alpine AS builder

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# === Runtime stage ===
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
```

---

## 3. Nginx Config (`frontend/nginx.conf`)

```nginx
server {
    listen 3000;
    server_name localhost;

    root /usr/share/nginx/html;
    index index.html;

    # SPA fallback — all routes serve index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to backend
    location /api/ {
        proxy_pass http://app:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

---

## 4. Docker Compose (`docker-compose.yml` — project root)

```yaml
services:
  app:
    build: ./backend
    ports:
      - "8000:8000"
    env_file:
      - ./backend/.env
    depends_on:
      db:
        condition: service_healthy

  web:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - app

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-postgres}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:-postgres}
      POSTGRES_DB: app_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

---

## 5. Backend Dev Dockerfile (`backend/Dockerfile.dev`)

```dockerfile
FROM python:3.13-slim

COPY --from=ghcr.io/astral-sh/uv:0.4.29 /uv /uvx /bin/

WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen

COPY . .

ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
```

---

## 6. Frontend Dev Dockerfile (`frontend/Dockerfile.dev`)

```dockerfile
FROM node:22-alpine

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

EXPOSE 5173

CMD ["pnpm", "dev", "--host", "0.0.0.0", "--port", "5173"]
```

---

## 7. Docker Compose Dev Override (`docker-compose.dev.yml` — project root)

Overrides production compose for local development with hot reload and auto migration.

**Usage**: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up`

```yaml
# Development overrides — hot reload + auto migration
# Usage: docker compose -f docker-compose.yml -f docker-compose.dev.yml up
services:
  app:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    volumes:
      - ./backend:/app
      - /app/.venv # isolate container .venv from host
    environment:
      - ENVIRONMENT=development
    command: >
      sh -c "
        uv sync --frozen &&
        echo '==> Running Alembic migrations...' &&
        alembic upgrade head &&
        echo '==> Starting uvicorn with --reload...' &&
        uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
      "

  web:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    volumes:
      - ./frontend/src:/app/src
      - ./frontend/public:/app/public
      - ./frontend/index.html:/app/index.html
      - ./frontend/vite.config.ts:/app/vite.config.ts
      - ./frontend/tailwind.config.js:/app/tailwind.config.js
    environment:
      - VITE_API_BASE_URL=http://localhost:8000/api/v1
    ports:
      - "5173:5173"
```

---

## 8. Docker Compose Test (`docker-compose.test.yml` — project root)

Standalone PostgreSQL instance for backend tests. Uses tmpfs for fast ephemeral storage.

**Usage**: `docker compose -f docker-compose.test.yml up -d --wait`

```yaml
services:
  test-db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: test
      POSTGRES_PASSWORD: test
      POSTGRES_DB: test_db
    ports:
      - "5433:5432"
    tmpfs:
      - /var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U test -d test_db"]
      interval: 2s
      timeout: 5s
      retries: 10
```

---

### Key Differences (Production vs Development)

| Aspect                  | Production (`docker-compose.yml`)       | Development (`docker-compose.dev.yml`)                                               |
| ----------------------- | --------------------------------------- | ------------------------------------------------------------------------------------ |
| **Backend Dockerfile**  | `Dockerfile` (multi-stage, no dev deps) | `Dockerfile.dev` (single stage, includes dev deps)                                   |
| **Backend reload**      | No (static build)                       | `--reload` (watches file changes)                                                    |
| **Backend volumes**     | None (code baked in image)              | `./backend:/app` + `/app/.venv` anonymous volume (isolate container .venv from host) |
| **Deps install**        | Baked in image                          | `uv sync --frozen` on startup (anonymous volume keeps container .venv separate)      |
| **Auto migration**      | No                                      | `alembic upgrade head` on startup                                                    |
| **Frontend Dockerfile** | `Dockerfile` (build + nginx)            | `Dockerfile.dev` (Vite dev server)                                                   |
| **Frontend port**       | 3000 (nginx)                            | 5173 (Vite HMR)                                                                      |
| **Frontend volumes**    | None                                    | `src/`, `public/`, config files mounted                                              |
| **Frontend HMR**        | No                                      | Yes (Vite HMR via WebSocket)                                                         |
