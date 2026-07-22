---
name: frontend-quality
description: Write Vitest unit tests for schemas (Zod validation) and hooks (data fetching mechanics) to fill coverage gaps after implement-it has generated TC-mapped component/page tests. Run AFTER IT tests are GREEN. Scope is schemas + hooks only — component and page tests are owned by implement-it.
---

# frontend-quality

## Reference Files

Read these before executing the workflow:

- `.claude/skills/frontend-feature/references/frontend-tech-stack.md`
- `.claude/rules/content-conventions.md`
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `.claude/skills/setup/references/frontend-project-structure.md`

### Skill-Specific References (code patterns & examples)

- `.claude/skills/frontend-quality/references/vitest-msw-patterns.md` — Hook testing, inline server.use() patterns
- `.claude/skills/frontend-quality/references/component-testing-patterns.md` — Schema testing patterns

## 1. Overview

**Vai trò trong TDD workflow**: Coverage gap filler — chạy SAU KHI implement-it đã generate TC-mapped component/page tests VÀ FE developer đã implement source code GREEN.

**Scope**: Schemas + Hooks ONLY:

- `schemas.unit.test.ts` — Zod validation branches (spec-independent technical logic)
- `hooks/*.unit.test.ts` — data fetching mechanics (query keys, mutation invalidation)

### KHÔNG thuộc scope của frontend-quality

- Component tests (`*.test.tsx`) → owned by **implement-it**
- Page tests (`*.test.tsx`) → owned by **implement-it**
- MSW handler files (`src/mocks/handlers/*.ts`) → owned by **implement-it** exclusively

**Lý do scope giới hạn**:

- Schemas test validation logic — technical, không phụ thuộc business spec
- Hook mechanics test data fetching plumbing — technical
- Component/page behavior phụ thuộc UI spec → phải do implement-it sở hữu
- MSW handlers chứa mock data phải match TC spec → implement-it sở hữu để đảm bảo accuracy

**MSW trong hook tests**: Dùng inline `server.use()` override trong từng test — KHÔNG tạo/sửa handler files.

## 2. Usage

**Sau khi FE task GREEN** (tất cả IT component/page tests pass):

```text
Read `.claude/skills/frontend-quality/SKILL.md` and follow the workflow.
Input: Feature name (e.g., "red-cards")
```

**Standalone**:

```text
/frontend-quality {feature_name}
```

**Prerequisite check** (MANDATORY trước khi chạy):

```bash
# Verify IT tests exist VÀ tất cả PASS (GREEN state)
cd frontend && pnpm vitest run src/features/{feature}/components/ src/features/{feature}/pages/
```

- Nếu IT tests **không tồn tại** → STOP. Chạy `implement-it` trước để generate tests.
- Nếu IT tests **FAIL** → STOP. Source code chưa đúng spec — FE developer phải fix source cho đến khi GREEN. Chạy `execute.md` Step 3.6 (TDD GREEN Validation) trước.
- **Chỉ chạy frontend-quality khi tất cả IT tests PASS** — nếu không, hook/schema tests có thể được viết trên codebase sai.

## 3. Tools

| Tool    | Purpose                                                            |
| ------- | ------------------------------------------------------------------ |
| `Read`  | Read schemas, hooks, existing IT tests to understand coverage gaps |
| `Write` | Create `*.unit.test.ts` files                                      |
| `Bash`  | Run `pnpm vitest run` to execute tests                             |
| `Glob`  | Check existing test files                                          |

## 4. Workflow

### Phase 0 — Analyze Coverage Gaps

**Bước 1**: Đọc source code schemas và hooks trước — xác định branches, validation paths, error states:

```bash
# Read source files to understand what needs testing
# Glob: frontend/src/features/{feature}/schemas.ts
# Glob: frontend/src/features/{feature}/hooks/*.ts
```

**Bước 2**: Chạy coverage để xác định gaps thực tế:

```bash
cd frontend && pnpm vitest run --coverage src/features/{feature}/
```

**Bước 3**: Review uncovered lines — focus gap-fill effort on schemas và hooks.

> **Lý do Bước 1 trước Bước 2**: Coverage report chỉ cho biết lines chưa hit — nhưng không cho biết LOGIC nào cần test. Đọc source code trước giúp hiểu validation branches (e.g., `.refine()`, `.transform()`, conditional logic) mà coverage number không thể hiện.

### Phase 1 — Schema Tests

Create `frontend/src/features/{feature}/schemas.unit.test.ts`:

Test ALL validation schemas (create, edit, etc.) with:

- Required fields empty → fail
- Nullable/optional fields as `null`/`undefined`/`''` → pass
- Format validation → fail on bad input (wrong date format, invalid email, etc.)
- Boundary values (min/max length)
- Transform outputs (e.g., `''` → `null` for nullable date fields)

```typescript
import { describe, it, expect } from "vitest";
import { createScheduleSchema, editScheduleSchema } from "./schemas";

describe("createScheduleSchema", () => {
  it("rejects empty workDate", () => {
    const result = createScheduleSchema.safeParse({
      workDate: "",
      shiftType: "office",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid payload", () => {
    const result = createScheduleSchema.safeParse({
      workDate: "2026-04-01",
      shiftType: "office",
    });
    expect(result.success).toBe(true);
  });

  it("transforms empty nullable date to null", () => {
    const result = createScheduleSchema.safeParse({ contractEndDate: "" });
    expect(result.data?.contractEndDate).toBeNull();
  });
});
```

**Important**: Test BOTH create AND edit schemas — same field phải có same validation rules.

### Phase 2 — Hook Tests

Create `frontend/src/features/{feature}/hooks/useGetXxx.unit.test.ts` (colocated):

- Test query hooks trả về đúng data structure
- Test mutation hooks trigger query invalidation
- Dùng inline `server.use()` override — KHÔNG import từ handler files

```typescript
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { http, HttpResponse } from "msw";
import { server } from "@/mocks/server";
import { env } from "@/config/env";
import { useGetSchedules } from "./useGetSchedules";

// IMPORTANT: createWrapper always defined LOCALLY — no shared @/test/utils export exists
// Use createElement (not JSX) so the file can be .ts instead of .tsx
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useGetSchedules", () => {
  it("returns schedule list on success", async () => {
    // Inline override — KHÔNG tạo handler file
    server.use(
      http.get(`${env.API_BASE_URL}/api/v1/schedules`, () =>
        HttpResponse.json({
          data: [{ id: 1, workDate: "2026-04-01" }],
          total: 1,
        }),
      ),
    );

    const { result } = renderHook(() => useGetSchedules(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data).toHaveLength(1);
  });

  it("handles API error", async () => {
    server.use(
      http.get(`${env.API_BASE_URL}/api/v1/schedules`, () =>
        HttpResponse.json({ error: { code: "SERVER_ERROR" } }, { status: 500 }),
      ),
    );

    const { result } = renderHook(() => useGetSchedules(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
```

### Phase 3 — Coverage Analysis & Gap Filling

Run full coverage sau khi có cả unit tests + IT tests:

```bash
cd frontend && pnpm vitest run --coverage
```

1. Review uncovered lines trong schemas và hooks
2. Quyết định cho từng uncovered line:
   - **Can be tested** → write schema/hook unit test
   - **Cannot be tested** → `/* v8 ignore next -- <reason> */`
3. Repeat cho đến khi đạt ≥ 80% (target 100%)

### Phase 4 — Verification

```bash
cd frontend && pnpm vitest run src/features/{feature}/
```

Tất cả tests (unit + IT) phải PASS.

## 5. Output Specifications

**Language**: All test code, comments in English

**File naming**: `*.unit.test.ts` (NOT `*.test.ts` — đó là của implement-it)

**File structure**:

```text
features/{feature}/
├── schemas.ts
├── schemas.unit.test.ts          ← frontend-quality output
├── hooks/
│   ├── useGetXxx.ts
│   ├── useGetXxx.unit.test.ts    ← frontend-quality output
│   ├── useSubmitXxx.ts
│   └── useSubmitXxx.unit.test.ts ← frontend-quality output
├── components/
│   ├── XxxForm.tsx
│   └── XxxForm.test.tsx          ← implement-it output (DO NOT TOUCH)
└── pages/
    ├── XxxListPage.tsx
    └── XxxListPage.test.tsx      ← implement-it output (DO NOT TOUCH)

src/mocks/handlers/
└── {feature}.ts                  ← implement-it output (DO NOT TOUCH)
```

**Test naming**: `describe('schemaName / hookName')` + `it('specific behavior')`

## 6. Success Criteria

- Combined coverage (unit + IT tests) ≥ 80%, target 100%
- Schema tests cover all validation branches (required, nullable, format, boundary)
- Both create AND edit schemas tested
- Hook tests verify data fetching success and error states
- No MSW handler files created or modified (inline `server.use()` only)
- No `*.test.tsx` files created (those belong to implement-it)
- All tests pass with `pnpm vitest run`

## 7. Common Mistakes to Avoid

- **Creating MSW handler files** — use inline `server.use()` in each test instead
- **Writing component tests here** — component tests are owned by implement-it
- **Writing page tests here** — page tests are owned by implement-it
- **Naming files `*.test.ts`** — must be `*.unit.test.ts` to distinguish from implement-it output
- **Duplicating IT test scenarios** — check uncovered lines first, only fill gaps
- **Testing only create schema but not edit schema** — both must have coverage
- **Sharing QueryClient between tests** — each test creates fresh instance via local `createWrapper()` (never share across tests)
- **Importing `createWrapper` from `@/test/utils`** — this file does NOT exist; always define `createWrapper()` locally in each test file
