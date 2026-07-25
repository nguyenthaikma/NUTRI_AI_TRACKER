---
name: database
description: Handle Prisma Migrate database migrations after schema.prisma changes. Use when creating new models, modifying fields, or managing migration history.
---

# database-migration

> Backend ExpressJS/Prisma là Phase 4 (post-MVP, deferred) — xem `docs/requirements/PRD.md` §7.2/§7.4.

## Reference Files

Read these before executing the workflow:

- `.claude/skills/api-layer/references/backend-tech-stack.md`

## 1. Overview

Handle Prisma Migrate cho thay đổi `schema.prisma`. Skill này đảm bảo thay đổi database schema được track, sinh ra, và apply đúng cách bằng Prisma CLI với `pnpm`.

## 2. Usage

**From `execute` command** (task type Migration):

```text
Read `.claude/skills/database/SKILL.md` and follow the workflow.
```

**Standalone** (sau khi tạo/sửa model trong `schema.prisma`):

```text
/database-migration
```

## 3. Tools

| Tool | Purpose |
| --- | --- |
| `Read` | Read `backend/prisma/schema.prisma` và migration files hiện có |
| `Edit` | Update `schema.prisma` |
| `Bash` | Run `prisma migrate`/`prisma generate` commands |
| `Glob` | Check migration files hiện có trong `prisma/migrations/` |
| `mcp__context7__resolve-library-id` | Resolve library name → context7 ID |
| `mcp__context7__query-docs` | Fetch up-to-date library docs before coding |

## 4. Workflow

### Phase 0 — Fetch Library Docs (Context7)

Fetch docs nếu dùng pattern Prisma không chuẩn:

```text
mcp__context7__resolve-library-id: "prisma"
mcp__context7__query-docs: topic liên quan (vd. "relation", "enum migration", "$transaction")
```

Bỏ qua nếu migration chỉ là add/rename field đơn giản.

### Phase 1 — Review Model Changes

1. Read `backend/prisma/schema.prisma` — xác định model/field/enum mới hoặc đã đổi
2. Read `docs/database/schema.md` để verify model khớp DB design (đặc biệt **foreign keys** và **relations**)
3. Xác định thay đổi: model mới, field mới, đổi type, đổi relation, đổi constraint

### Phase 2 — Verify Schema Validity

Chạy `pnpm prisma validate` để verify `schema.prisma` hợp lệ trước khi generate migration — bắt lỗi cú pháp/relation sai sớm.

### Phase 3 — Generate Migration

> **CRITICAL — Đọc trước khi tiếp tục:**
>
> - **KHÔNG BAO GIỜ tự viết migration SQL bằng tay.** Luôn dùng `prisma migrate dev --name`. File viết tay dễ lệch với migration history table (`_prisma_migrations`) mà Prisma track.
> - **Nếu Docker/DB không chạy**, STOP và báo user: _"Database container cần được khởi động để sinh migration. Chạy `docker compose up -d` trước."_ Không tự bịa migration file hoặc output.

Chạy lệnh sinh migration:

```bash
cd backend && pnpm prisma migrate dev --name short_description_of_change
```

- Dùng message mô tả rõ ràng, `snake_case` (vd. `add_teams_table`, `add_email_to_employees`)
- Prisma tự sinh migration SQL + apply luôn vào DB dev + chạy `prisma generate` (cập nhật Prisma Client types)
- Review file SQL vừa sinh trong `backend/prisma/migrations/{timestamp}_{name}/migration.sql`

### Phase 3.5 — Verify Enum & Relation trong Migration SQL

Nếu migration tạo enum PostgreSQL (từ `enum` block trong `schema.prisma`), Prisma tự sinh `CREATE TYPE ... AS ENUM (...)` — không cần thao tác thủ công như Alembic (Prisma Migrate tự xử lý idempotent qua migration history, không cần `DO $$ ... EXCEPTION` block).

Review migration SQL để verify:

1. Enum type được tạo đúng giá trị khai báo trong `schema.prisma`
2. FK constraint (`ALTER TABLE ... ADD CONSTRAINT ... FOREIGN KEY`) khớp `onDelete` đã khai báo trong `@relation`
3. Index tự động tạo cho FK column (Prisma tự thêm index cho relation scalar field)

### Phase 3.7 — Verify Foreign Keys & Unique Constraints

Sau khi migrate, cross-check migration SQL với `docs/database/schema.md`:

1. Mọi FK column trong schema doc (vd. `position_id REFERENCES m_positions(id)`) phải có `@relation` tương ứng trong `schema.prisma` — nếu thiếu, Prisma sẽ KHÔNG tạo FK constraint. Thêm `@relation(fields: [...], references: [...])` vào model rồi chạy lại `prisma migrate dev`
2. Mọi `UNIQUE (...)` trong schema doc phải có `@@unique([...])` tương ứng trong model

> **Root cause của FK thiếu**: nếu model khai báo field FK dạng `Int` trần mà không có `@relation`, Prisma sẽ KHÔNG tạo FK constraint. Luôn khai báo `@relation` tường minh cho mọi FK trong model.

### Phase 4 — Apply Migration (Production/Staging)

Ở môi trường ngoài dev (staging/production), dùng `migrate deploy` (không tự tạo migration mới, chỉ áp dụng migration đã có sẵn trong repo):

```bash
cd backend && pnpm prisma migrate deploy
```

### Phase 5 — Verify

1. Check migration applied không lỗi
2. Verify: `pnpm prisma migrate status` — phải báo "Database schema is up to date"
3. Verify Prisma Client type đã sync: `pnpm prisma generate`

## 5. Success Criteria

- `schema.prisma` valid (`prisma validate` pass)
- Migration file được sinh với SQL đúng cho thay đổi model
- `prisma migrate dev` (dev) hoặc `prisma migrate deploy` (staging/prod) chạy không lỗi
- Database schema khớp `schema.prisma`
- Prisma Client types đã regenerate

## 6. Rollback

Prisma Migrate KHÔNG có lệnh `down` tự động như Alembic — rollback bằng cách tạo migration MỚI đảo ngược thay đổi:

```bash
# Sửa schema.prisma về trạng thái trước đó, rồi:
cd backend && pnpm prisma migrate dev --name revert_{change_description}
```

> Đối với môi trường dev sạch, có thể dùng `pnpm prisma migrate reset` (XOÁ TOÀN BỘ DATA + chạy lại mọi migration từ đầu) — CHỈ dùng khi chắc chắn không cần giữ data hiện tại.
