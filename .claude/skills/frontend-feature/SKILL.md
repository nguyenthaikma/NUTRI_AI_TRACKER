---
name: frontend-feature
description: Implement a complete frontend feature module (Types -> Schemas -> Services -> Hooks -> Components -> Pages) following React 19 + Vite + TanStack Query conventions. Use when building new frontend features or pages.
---

# frontend-feature

## Reference Files

Read these before executing the workflow:

- `.claude/skills/frontend-feature/references/frontend-tech-stack.md`
- `.claude/rules/content-conventions.md`
- `.claude/rules/security.md` (auto-loaded)
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `.claude/skills/setup/references/frontend-project-structure.md`

### Skill-Specific References (code patterns & examples)

- `.claude/skills/frontend-feature/references/tanstack-query-patterns.md` — Query keys, mutations, pagination, optimistic updates
- `.claude/skills/frontend-feature/references/form-patterns.md` — React Hook Form + Zod, isDirty guard, create/edit shared form
- `.claude/skills/frontend-feature/references/component-patterns.md` — Page, Table, Modal, data-testid patterns

## 1. Overview

Implement a complete frontend feature module across all architectural layers, strictly following the project's feature-module convention. Each layer has a clear responsibility and must be implemented in order.

## 2. Usage

**From `execute` command** (task type FE):

```text
Read `.claude/skills/frontend-feature/SKILL.md` and follow the workflow.
Input: Feature description + UI spec + API spec from `docs/`
```

**Standalone**:

```text
/frontend-feature {feature_name}
```

## 3. Tools

| Tool                                | Purpose                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------- |
| `Read`                              | Read UI spec, API spec, existing code, locale files                           |
| `Write`                             | Create new feature files (types, schemas, services, hooks, components, pages) |
| `Edit`                              | Update existing files (add routes, i18n keys, store slices)                   |
| `Glob`                              | Check existing files to avoid duplication                                     |
| `Bash`                              | Run TypeScript check, lint, format                                            |
| `mcp__context7__resolve-library-id` | Resolve library name → context7 ID                                            |
| `mcp__context7__query-docs`         | Fetch up-to-date library docs before coding                                   |

## 4. Workflow

Execute these phases **strictly in this order** — each phase depends on the previous one.

### Phase 0 — Fetch Library Docs (Context7)

Before coding, fetch Context7 docs for: TanStack Query (mutations, pagination), React Hook Form (validation, setError), Zod (refinements), shadcn/ui (new components). Skip if all patterns exist in reference files.

### Phase 1 — Read Specs & Figma Design (MANDATORY before coding)

Export all screens as PNG via `figma-to-code/SKILL.md` §4.5 before coding. View PNGs with Read tool. Map Figma nodes to Tailwind via `figma-to-react-mapping.md`.

**PRE-PHASE-1 BLOCKER GATE — Figma Export Confirmation:**
Before proceeding to Phase 0.5, explicitly list all PNG exports completed:

```text
Figma exports done:
- Screen "Main View" (node: XX:XXX) → exported ✓
- Screen "Edit Panel" (node: XX:XXX) → exported ✓
```

If this list is empty:

- No Figma link in spec → skip, proceed normally.
- Figma link exists but not yet exported → **STOP. Follow the mandatory access protocol below.**

**Mandatory Figma Access Protocol (when spec contains Figma links):**

1. Try **Figma MCP** (`mcp__figma__get_figma_data`) first.
2. If MCP tool is unavailable or fails → **immediately fallback to REST API** using `FIGMA_API_KEY` from `.env` (see `figma-to-code/SKILL.md` §4.4). The key is always present in `.env` — do NOT assume it is missing without checking.
3. If REST API also fails (invalid token, 403, network error) → **STOP and report blocker to user**:

```text
BLOCKER: Figma access failed.
Attempted: MCP (unavailable) → REST API ({error detail}).
Cannot proceed without Figma — UI implementation would deviate from design.
Action required: verify FIGMA_API_KEY in .env or provide Figma screenshots.
```

**NEVER proceed with implementation when Figma access fails and spec contains Figma links.**
Logging the failure as a "Known Gap" and continuing is not acceptable — it guarantees layout deviation.

1. Read the UI spec from `docs/spec/US-spec/US-*_spec.md` for this feature
2. Read the API spec from `docs/api/` for endpoint contracts
3. Read the User Story and ACs from `docs/`
4. Read existing code in `frontend/src/` to understand current patterns
5. Read existing locale files (`vi.json`, `en.json`) to avoid key conflicts

### Phase 0.5 — Cross-Layer Verification (MANDATORY)

Before writing any code, verify these critical assumptions:

1. **API endpoint existence check** — For each API endpoint the FE will call:
   - **Step A**: Check if the endpoint is defined in the **API spec** (`docs/api/api-*.md`). **Verification = open the corresponding `docs/api/api-*.md` file and read the `Path` field directly. Do NOT infer paths from endpoint names, REST conventions, or feature context.** If the path `/employees/search` is not in any `docs/api/api-*.md` file → it does not exist. If NOT in API spec → **STOP and report blocker**. The endpoint hasn't been designed yet.
   - **Step B**: If the endpoint IS in API spec, check if it's already **implemented in BE** (`grep -r "prefix=" backend/app/api/endpoints/` + check `main.py`):
     - **Implemented** → proceed normally, call real API
     - **Not yet implemented** (API spec exists but BE code doesn't) → **OK to proceed with MSW mocks**. This is the normal parallel workflow (BE ‖ FE). Create MSW handlers matching the API spec contract exactly. Add a `// TODO: Remove MSW mock when BE implements {endpoint}` comment in the handler file
   - **NEVER** create MSW mocks for endpoints that don't exist in the API spec — that means the contract is undefined and the mock will diverge from the real API
2. **Auth response field check** — If the page needs user profile data (teamId, teamName, role-specific fields):
   - Read `backend/app/models/responses/auth_responses.py` → verify the fields exist in BE `UserData`
   - Compare with FE `src/features/auth/types.ts` `UserData` → any field in FE but missing in BE = **bug to fix first**
3. **Data lifecycle check** — If the feature involves date ranges or temporal entities:
   - Identify ALL fields that define the time range (startMonth, endMonth, specificDate)
   - Verify scope/status functions use ALL bounds (not just start) when computing past/current/future
   - For repeating/recurring entities: verify calendar/list views expand rules into concrete instances
4. **Spec gap detection** — If the FE needs data (e.g., `cycleId`, `currentPhase`) that the spec does NOT define how to source:
   - Do NOT silently infer from an indirect endpoint (e.g., sourcing `cycleId` from `/eligibility/me` when a dedicated `/monthly-cycles/current` exists)
   - **FLAG as spec gap** in the output: "Spec gap: FE needs `{field}` but spec doesn't define source. Assuming `{endpoint}` — please confirm."
   - This prevents fragile data sourcing that breaks for users who don't have records in the inferred endpoint

### Phase 1 — Types

Create feature interfaces in `frontend/src/features/<name>/types.ts`. Use `interface` (not `type`) for object shapes. Match field names to API response (camelCase — `AppBaseModel` handles conversion). Define list params interfaces for pagination/filter shapes.

### Phase 2 — Zod Schemas

Create validation schemas in `frontend/src/features/<name>/schemas.ts`. Export schema + inferred type. Add i18n error messages. Key rules:

- Nullable optional date fields: handle `''` BEFORE `.regex()` — use `.transform(v => v?.trim() || null).pipe(z.string().regex(...).nullable())`. Otherwise `''` blocks form submit.
- "Not future date": add `.refine(v => !v || new Date(v) <= new Date())` after format validation. Apply to BOTH create and edit schemas.
- Cross-check Create ↔ Edit: same field MUST have identical rules. Read create schema before writing edit.
- Submit dirty check: comment `// isDirty required` in schema when spec says "active khi form đã thay đổi".

```typescript
// frontend/src/features/schedules/schemas.ts
import { z } from "zod";

export const createScheduleSchema = z.object({
  workDate: z.string().min(1),
  shiftType: z.enum(["office", "remote"], {
    message: "schedules.errors.shiftTypeRequired",
  }),
  reason: z.string().max(500).optional(),
  // Nullable date: .transform(v => v?.trim() || null).pipe(z.string().regex(...).nullable())
});

export type CreateScheduleFormData = z.infer<typeof createScheduleSchema>;
```

### Phase 3 — API Services

Create API functions in `frontend/src/features/<name>/services/<name>Api.ts`. Use `apiClient` from `@/config/apiClient` — NEVER `fetch()` directly. One function per endpoint. CRITICAL: only create functions for endpoints that exist in API spec (Phase 0.5). CRITICAL path convention: `apiClient` already includes `/api/v1` — pass ONLY the suffix (`/timesheets`, not `/api/v1/timesheets`). **Always copy the path from the API spec (`docs/api/api-*.md` → `Path` field), then strip the `/api/v1` prefix.** Do NOT infer or guess paths from endpoint names or REST conventions — e.g. if spec says `GET /api/v1/employees?search=`, write `/employees`, NOT `/employees/search`.

```typescript
// frontend/src/features/schedules/services/schedulesApi.ts
import { apiClient } from "@/config/apiClient";
import type { Schedule, ScheduleListParams } from "../types";

export function getSchedules(params?: ScheduleListParams) {
  const query = new URLSearchParams(
    Object.entries(params ?? {})
      .filter(([, v]) => v != null)
      .map(([k, v]) => [k, String(v)]),
  ).toString();
  return apiClient<{ data: Schedule[]; total: number }>(
    `/schedules${query ? `?${query}` : ""}`,
  );
}

export function createSchedule(data: CreateScheduleFormData) {
  return apiClient<{ data: Schedule }>("/schedules", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
```

### Phase 4 — TanStack Query Hooks

Create query/mutation hooks in `frontend/src/features/<name>/hooks/`. One file per hook (`useGetXxx.ts`, `useSubmitXxx.ts`). Use `useQuery` for reads, `useMutation` for writes. Define query keys as constants. Invalidate related queries on mutation success.

```typescript
// frontend/src/features/schedules/hooks/useGetSchedules.ts
import { useQuery } from "@tanstack/react-query";
import { getSchedules } from "../services/schedulesApi";
import type { ScheduleListParams } from "../types";

export const SCHEDULE_KEYS = {
  all: ["schedules"] as const,
  list: (params?: ScheduleListParams) =>
    [...SCHEDULE_KEYS.all, "list", params] as const,
};

export function useGetSchedules(params?: ScheduleListParams) {
  return useQuery({
    queryKey: SCHEDULE_KEYS.list(params),
    queryFn: () => getSchedules(params),
  });
}
```

### Phase 4.5 — Pre-Code String & Form Audit (⛔ BLOCKER — do this BEFORE writing any component/page code)

> **Root cause of recurring mistakes**: agents generate code first, then do post-hoc checks in Phase 9. By then, hardcoded strings and wrong form patterns are baked in and require rework. This gate forces the right decisions BEFORE code is written.

Before coding: (1) list all user-facing strings → add to `vi.json` + `en.json` immediately — do NOT proceed to Phase 5 with any string still hardcoded; (2) list all form fields → confirm: React Hook Form + Zod, `isDirty` guard on submit, null-option for nullable fields. See `common-mistakes-frontend.md` if unsure.

Strings to enumerate: page title, section headings, field labels, button text, loading state, error state, empty state, toast messages, validation error messages, placeholder text. For each: key must exist in BOTH locale files with exact spec/Figma wording.

Forms to confirm:

- [ ] `useForm()` + `zodResolver()` — Must be Yes
- [ ] Zod schema in `schemas.ts` — Must be Yes
- [ ] Every input field uses `Controller` or `register` — Must be Yes
- [ ] Submit button uses `disabled={!isDirty || isSubmitting}` — Must be Yes
- [ ] Validation errors via `form.setError()` / `form.formState.errors` (NOT `useState<string>`) — Must be Yes

**If any answer is "No", resolve it NOW before writing code.**

### Phase 5 — Components

Create UI components in `frontend/src/features/<name>/components/`:

- Use Tailwind CSS utility classes for styling
- Use shadcn/ui primitives (`Button`, `Input`, `Table`, `Dialog`, etc.)
- Use `useTranslation()` for all user-facing strings
- Use React Hook Form + Zod resolver for forms
- Keep components under 200 lines; extract child components to `pages/components/`

Rules: no `useMemo`/`useCallback`/`React.memo`; add `data-testid` on all interactive elements (kebab-case, feature-scoped, e.g., `schedule-submit-btn`); match Figma layout and spacing. See `component-patterns.md` for full patterns.

```typescript
// frontend/src/features/schedules/components/ScheduleForm.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { createScheduleSchema, type CreateScheduleFormData } from '../schemas';

interface ScheduleFormProps {
  onSubmit: (data: CreateScheduleFormData) => void;
  isLoading?: boolean;
}

export function ScheduleForm({ onSubmit, isLoading }: ScheduleFormProps) {
  const { t } = useTranslation();
  const form = useForm<CreateScheduleFormData>({
    resolver: zodResolver(createScheduleSchema),
  });

  return (
    <form id="schedule-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="schedule-form">
      {/* Form fields using shadcn/ui — each with data-testid */}
      <Button type="submit" disabled={isLoading} data-testid="schedule-submit-btn">
        {isLoading ? t('common.loading') : t('common.submit')}
      </Button>
    </form>
  );
}
```

### Phase 6 — Pages

Create route-level pages in `frontend/src/features/<name>/pages/` with default export. Compose hooks + components; handle `isLoading` / `isError` states. Child components go in `pages/components/`. Pages with action buttons in header: use `sticky top-0 z-10` on header, `overflow-auto` on content, `h-full flex flex-col` on outer wrapper. Template downloads: `<a href="/templates/xxx.xlsx" download>` (files in `frontend/public/templates/`).

### Phase 7 — Routes, Navigation & i18n

1. **Register routes** in `frontend/src/routes/index.tsx` — use `lazy()` for code splitting; wrap protected pages with `ProtectedRoute`.

2. **Wire navigation entry points** — check spec Screen List + related US specs for existing pages that should navigate here. Search codebase for buttons/links referencing this feature but missing `onClick`. Wire `useNavigate()` + `onClick` on all entry points. A page with no wired entry is unreachable.

3. **Mount modal/dialog/widget components** in consumer pages (MANDATORY for `open`/`onOpenChange` props) — trace spec §5 Main Flow Step 0 for the consumer page. Add `useState` for open state, add trigger button with role-based visibility, mount component with props. Grep component name: zero imports outside own directory → unreachable → BUG.

4. **Add i18n keys** in both `vi.json` and `en.json` nested under feature namespace. Never hardcode strings. i18n text MUST match business rules exactly — check spec §10 UI Rules and sequence diagram toast messages. Do NOT use words like "bỏ qua" when spec says "all-or-nothing".

### Phase 8 — Read Tests & Verify GREEN (TDD)

> IT test code được `implement-it` generate TRƯỚC khi FE implementation. Phase này đọc tests như specification và chạy để verify source code đúng.

#### Bước 1 — Kiểm tra IT test code tồn tại

Glob `frontend/src/features/{feature}/components/*.test.tsx` và `pages/*.test.tsx`. Nếu chưa tồn tại → **STOP**: chạy implement-it trước.

#### Bước 2 — Đọc tests và MSW handlers như specification

Đọc `*.test.tsx` để hiểu expected `data-testid`, UI behavior, interactions. Đọc `src/mocks/handlers/{feature}.ts` để hiểu mock data contract. **Tests định nghĩa CONTRACT** — component phải satisfy tests.

#### Bước 3 — Chạy tests

```bash
cd frontend && pnpm vitest run --reporter=verbose src/features/{feature}/
```

PASS → tiếp tục Bước 3.5 rồi Bước 4. FAIL → debug source code (KHÔNG sửa test — tests là ground truth): `Unable to find [data-testid="xxx"]` → add data-testid; `waitFor timeout` → check hook/query setup; `Cannot read properties of undefined` → missing provider.

#### Bước 3.5 — Post-source validation (OPTIONAL)

Nếu nghi ngờ tests có lỗi: `/implement-it US-X.X` (post-source mode — tự detect source đã tồn tại → chạy Phase 2.5 + 3.5 audit). Skip nếu IT tests GREEN và đã review TC.

#### Bước 4 — Schema + Hook gap-fill (sau khi IT tests GREEN)

Invoke `frontend-quality` (Schemas + Hooks ONLY via `*.unit.test.ts` — KHÔNG sinh component/page tests, KHÔNG sửa MSW handlers). Then run coverage:

```bash
cd frontend && pnpm vitest run --coverage
```

Target ≥ 80% (goal 100%). Uncoverable lines: `/* v8 ignore next -- <reason> */`. E2E tests handled separately by E2E task.

> **⛔ PHASE 8 EXIT GATE — Do NOT proceed to Phase 9 until:**
>
> 1. All IT tests are GREEN. Paste the final test run output as evidence:
>
>    ```text
>    ✓ src/features/{feature}/... X tests passed in Ys
>    ```
>
> 2. Coverage ≥ 80% (goal 100%). Paste the coverage summary:
>
>    ```text
>    % Coverage report from v8 ... All files | XX.XX |
>    ```
>
> Writing "tests pass" WITHOUT the pasted terminal output = insufficient evidence. Re-run.

### Phase 9 — Spec & Rules Compliance Audit (MANDATORY — STOP GATE)

> **BẮT BUỘC trước khi Write bất kỳ `.md` output file nào**: Đọc `.claude/rules/markdownlint-output.md` và apply toàn bộ rules. Đặc biệt: KHÔNG dùng `**bold**` standalone paragraph làm tiêu đề — phải dùng `###`/`####` heading (MD036). Mọi file `.md` do skill sinh phải pass `markdownlint-cli2` trước khi kết thúc.
>
> **⛔ STOP GATE**: Do NOT proceed to Phase 10 until EVERY checklist item below is answered Yes/No with evidence.
> This phase catches the most common bugs: code that compiles and tests pass but violates spec or project rules.
> **History**: Multiple US implementations skipped this phase → role coverage missing, layout mismatches, Phase 9 skipped entirely on US-2.2 BE.
> **Output requirement**: When called from `execute` command, the results of Phase 9 MUST be written to the review output file under `## Compliance Gate Results`. Missing this section = submit blocked.

**⛔ SECTION COMPLETENESS CHECK — count before writing output:**

All 8 sections below MUST appear in your `## Compliance Gate Results` output. Sections that do not apply must still be present with "N/A — {reason}". Output with fewer than 8 sections = **submit blocked**.

Required sections (copy this checklist and tick each before writing output):

```text
[ ] 9a. UI Rules Verification
[ ] 9b. Data Completeness Check
[ ] 9c. Form Rules Self-Audit
[ ] 9d. Layout & Interaction Audit
[ ] 9e. Actor Coverage Completeness
[ ] 9f. Mandatory Gate — common-mistakes.md Cross-Reference
[ ] 9g. Automated Code Violation Scan
[ ] 9h. Figma Visual Compliance
```

Re-open the US spec (`docs/spec/US-spec/US-X.X_spec.md`) and run these checks against your written code:

#### 9a. UI Rules Verification (Section 10)

For each UI rule in the spec:

- [ ] Identify the component/page that implements it
- [ ] If the rule mentions **role-based visibility** (e.g., "HR Admin thấy dropdown, PM không thấy"), verify conditional rendering uses `user.role` from auth store
- [ ] If the rule mentions **specific fields displayed** (e.g., "hiển thị tên + mã NV + avatar"), verify ALL fields exist in types.ts AND are rendered in the component
- [ ] **Spec terminology ↔ code terminology match**: if spec §10/AC says **"modal"** / **"dialog"** / **"popup"** → code MUST use `<Dialog>` overlay from `@/components/ui/dialog` (with portal + `DialogTitle` for a11y; `sr-only` acceptable). NOT an inline `<div>` sibling inside a `flex` container — inline side panel shrinks the list/table when opened, violating the overlay intent. `data-testid` MUST match the spec noun: if spec says `modal` → `xxx-detail-modal`, NOT `xxx-detail-panel`. If spec says **"side panel"** / **"drawer"** → inline flex layout or `<Sheet>` is OK. Grep verification: `grep -rn "detail-panel" src/features/{name}/` — if spec says "modal", any `panel` testid is a violation. Fix required: replace inline panel with `Dialog`, rename testids, update tests to assert `screen.getByRole('dialog')`

For each **error code** in the spec Error Catalog (Section 7):

- [ ] Verify the FE has **specific UI handling** for that error code — NOT just generic `t('common.error')`. If spec/Figma defines a custom screen for the error state (e.g., countdown card for "review window not open"), the code MUST render that specific UI, not a generic error message
- [ ] Check ALL Figma screen variants (not just happy path) — each variant may represent a different error/empty state that needs dedicated rendering

#### 9b. Data Completeness Check

For each API endpoint the feature calls:

- [ ] Compare EVERY field in the API spec response table with your FE `types.ts` — field-by-field
- [ ] For each field in `types.ts`, verify it is actually USED in at least one component (unused fields = dead code or forgotten rendering). **Grep for the field name across all components** — if zero matches, the field is defined but never rendered → bug
- [ ] If user profile data is needed (teamId, role, etc.), verify it exists in the auth store `UserData` type AND is populated by the BE auth response
- [ ] FE enum/status values MUST match BE schema values exactly — cross-check `types.ts` union types (e.g., `'approved' | 'reject'`) against `docs/database/schema.md` enum definition. If FE uses `'pass'` but schema says `'approved'` → mismatch bug

#### 9c. Form Rules Self-Audit

If you wrote any form, check these rules against your code (from `common-mistakes.md`):

- [ ] **isDirty guard**: Submit button uses `disabled={!isDirty || isSubmitting}` — NOT just `disabled={isSubmitting}`
- [ ] **Nullable fields**: `.nullable().optional()` + `.regex()` → added `.or(z.literal(''))` to handle empty string
- [ ] **Null-option UX**: For every nullable date/select field, user has a way to SET it back to null (checkbox, clear button)
- [ ] **Default values from spec**: If spec defines a default selection, it's in `defaultValues`
- [ ] **Create ↔ Edit consistency**: Same field uses same input type in both forms
- [ ] **`key` prop on form components**: If a form component is rendered with data that changes based on user selection (e.g., `<ReviewForm member={selectedMember}>`), it MUST have `key={selectedItem.id}` to force remount when selection changes. Without key, form state from previous item leaks
- [ ] **`useWatch()` instead of `form.watch()`**: With React Compiler, `form.watch()` may not trigger re-render in memoized components. Use `useWatch({ control: form.control, name: 'field' })` for reactive field watching

#### 9d. Layout & Interaction Audit

- [ ] **2-column layouts**: If Figma/spec shows elements side-by-side, code uses `flex-row` with both elements as siblings — NOT conditional rendering that replaces one with the other
- [ ] **Repeating/recurring data expansion**: If the feature has repeating rules (e.g., "every Monday"), calendar/list views expand them into concrete instances for display and conflict checking
- [ ] **Error states**: `isError` from TanStack Query is handled — component shows fallback, NOT hidden entirely
- [ ] **Interactive elements have handlers**: Every element with `cursor-pointer`, `underline`, or clickable appearance MUST have `onClick` or `href`. Run: `grep -rn "cursor-pointer" src/features/{name}/ | grep -v "\.test\."` — each hit must pair with `onClick` or be an `<a>`/`<button>` element
- [ ] **Multi-actor state completeness**: If spec describes multi-approver/multi-reviewer flows, enumerate ALL state combinations (all-pending, partial, all-done, rejected) and verify each has correct UI. Conditions like `!isPending && <Section>` miss the "partial" state. Check: action buttons use CURRENT USER's record status (not overall), result sections show when ANY actor has acted (not only when all done)

#### 9e. Actor Coverage Completeness (NEW)

Re-open spec §3 Actors. Count the roles that have DIFFERENT UI behavior.

- [ ] **Count roles with distinct UI**: How many roles have different scope/dropdown/filter UIs? (e.g., HR Admin=2 dropdowns, PM=1 project dropdown, TM=combined dropdown = 3 distinct UIs)
- [ ] **Count role branches in render**: Run the grep below and count distinct role checks:

  ```bash
  grep -n "isHrAdmin\|isPm\|isTeamManager\|isTeamLead\|isEmployee\|isBod" src/features/{name}/components/*.tsx src/features/{name}/pages/*.tsx
  ```

- [ ] **Match?** If spec says 3 role-UIs but code only has `if (isHrAdmin) { ... }` with no PM/TM branch → **implement the missing role branches NOW.**

#### 9f. Mandatory Gate — common-mistakes.md Cross-Reference

**STOP and open** `.claude/skills/frontend-feature/references/common-mistakes-frontend.md`.
For each section that applies to code you wrote, answer all checklist items with Yes/No + evidence:

- [ ] **Flex layouts** — badges/pills/tags have `self-start`/`w-fit`; error states handled
- [ ] **Dropdowns/Selects** — uses CustomSelect (no native `<select>`); options loaded from API
- [ ] **Filter/list pages** — reset button checks ALL filter dimensions; no invalid pageSize
- [ ] **Forms** — `isDirty` guard; nullable `.regex()` + `.or(z.literal(''))` or `.transform()`; null-option for nullable fields; Create ↔ Edit consistency
- [ ] **Navigation/routes** — `useNavigate()` wired; RoleGuard on new pages; **nếu tạo route mới → sidebar nav item đã được thêm cho đúng roles** (xem 9g sidebar check bên dưới)
- [ ] **i18n** — all strings via `useTranslation()`; keys in vi.json + en.json; no hardcoded locale text
- [ ] **Figma** — exports done before coding; structure/icons/spacing verified (→ Section 9h for full Figma gate)
- [ ] **Modal/dialog** — imported in consumer page; trigger button with role-based visibility
- [ ] **Zod schemas** — `createXxxSchema` + `editXxxSchema` each have `schemas.unit.test.ts`

If answer is No for any item → fix before proceeding.

#### 9g. Automated Code Violation Scan

Run these commands in `frontend/`. Replace `{name}` with the feature directory name. ANY output = violation. Fix before proceeding.

```bash
# Native <button> instead of <Button> component (excluding ui/, test files, ErrorBoundary)
grep -rn "<button " src/features/{name}/ | grep -v "\.test\." | grep -v "components/ui/"

# Native <select> instead of shadcn <Select> (excluding ui/, test files)
grep -rn "<select " src/features/{name}/ | grep -v "\.test\." | grep -v "components/ui/"

# Hardcoded brand color (inline rgb/hex instead of token)
grep -rn "rgb(141" src/features/{name}/ | grep -v "\.test\."
grep -rn "#8D8266\|#8d8266" src/features/{name}/ | grep -v "\.test\."

# Hardcoded border radius (should use rounded-btn/rounded-card)
grep -rn "rounded-\[10px\]\|rounded-\[14px\]" src/features/{name}/ | grep -v "\.test\."

# Direct fetch() calls (should use apiClient)
grep -rn "fetch(" src/features/{name}/services/ | grep -v "\.test\."

# useMemo/useCallback (React Compiler handles memoization)
grep -rn "useMemo\|useCallback\|React\.memo" src/features/{name}/ | grep -v "\.test\." | grep -v "node_modules"

# console.log/console.error in production code (should use toast)
grep -rn "console\.\(log\|error\|warn\)" src/features/{name}/ | grep -v "\.test\."

# Hardcoded Vietnamese strings in components/pages (should use i18n)
grep -Prn '[\x{0080}-\x{FFFF}]' src/features/{name}/components/ src/features/{name}/pages/ | grep -v "\.test\." | grep -v "i18n" | grep -v "// "

# Zero spacing without Figma justification (gap-0 is almost always wrong)
grep -rn "gap-0" src/features/{name}/ | grep -v "\.test\."

# Sidebar nav item check — nếu task tạo route mới, verify path đó có trong Sidebar.tsx cho đúng roles
# Lấy path từ routes/index.tsx, grep trong Sidebar.tsx
# VD: grep -n "/log-timesheet\|logTimesheet" src/layouts/Sidebar.tsx
# Nếu không có → THÊM nav item với đúng roles vào Sidebar.tsx + i18n key (vi.json + en.json)
# Root cause incident: US-8.9-FE tạo /log-timesheet cho employee nhưng không thêm Sidebar item → màn hình không thể navigate tới

# Spec-says-modal but code uses "panel" testid — run only if spec §10 says "modal"/"dialog"/"popup"
grep -rn "detail-panel\|-panel-close\|-panel-title" src/features/{name}/ | grep -v "\.test\."

# Modal/dialog components not imported by any consumer page
# For each component with open/onOpenChange props, verify it has a consumer:
grep -rn "import.*ExcuseRequestModal\|import.*{name}Modal\|import.*{name}Dialog" src/ | grep -v "\.test\." | grep -v "node_modules"
```

**Evidence format**: Paste the ACTUAL terminal output for each grep command into the `## Compliance Gate Results` section. Format:

```text
### 9g Scan Results
$ grep -rn "<button " src/features/my-feature/ | grep -v "\.test\." | grep -v "components/ui/"
(no output — clean ✓)

$ grep -rn "console\.\(log\|error\|warn\)" src/features/my-feature/ | grep -v "\.test\."
(no output — clean ✓)
```

Writing "No violations found" WITHOUT pasted terminal output = insufficient evidence. Re-run the scans.

#### 9h. Figma Visual Compliance

> **Skip only if**: spec §10 contains NO Figma links AND no PNG exports were done in Phase 1. If Figma links exist → this section is MANDATORY. Write "N/A — spec has no Figma links" if truly absent.

If Figma designs were exported in Phase 1, verify the final implementation matches:

- [ ] **Re-read the Phase 1 Figma export** (PNG files or Figma tree data used during coding). Compare each screen variant in Figma against the implemented component.
- [ ] **Layout structure**: container nesting, flex direction (row/col), and element order match Figma exactly — not just visually similar
- [ ] **Spacing values**: every `gap-*`, `p-*`, `m-*` class traces to a Figma node measurement. Run: `grep -rn "gap-0\|p-0\|m-0" src/features/{name}/` — each hit must be justified by Figma showing 0px
- [ ] **Colors**: brand color uses Tailwind token (`bg-brand`, `text-brand`) — no inline `rgb()` or hex. Background, border, and text colors match Figma
- [ ] **Typography**: font size, weight, and line-height classes match Figma text styles
- [ ] **Icons**: icon name and size match Figma — NOT guessed from vector shape. Check by name in Lucide/Heroicons
- [ ] **States**: all Figma variants implemented — empty state, loading state, error state, each role-specific view
- [ ] **Responsive**: if Figma shows mobile breakpoints, responsive classes (`sm:`, `md:`) are applied

**Evidence — for each screen variant in spec, state match status:**

```text
### 9h Figma Compliance
Screen: [list page — HR Admin view]
- Layout: ✓ matches Figma node "Frame 123"
- Colors: ✓ bg-brand used (not hardcoded)
- Icons: ✓ ChevronDown from Lucide matches Figma arrow
- States: ✓ empty, loading, populated all implemented
- Gaps: verified gap-4 (16px) matches Figma spacing
```

If any item above is "✗ mismatch" → fix before proceeding.

### Phase 10 — Verification (Pre-commit Compliance)

Follow `.claude/skills/frontend-feature/references/pre-commit-frontend.md`. Run all 4 hooks and fix failures before marking done.

Also check:

- No circular imports
- Env sync: new `VITE_*` vars must be in `.env.example` + `.env.test`

## 5. Output Specifications

**Language**: Code and comments in English

**File naming**:

- Components: `PascalCase.tsx`
- Hooks: `camelCase.ts` with `use` prefix
- Services: `camelCase.ts`
- Types/Schemas: `camelCase.ts`

**Feature module structure**:

```text
features/<name>/
├── types.ts
├── schemas.ts
├── schemas.unit.test.ts         # ← frontend-quality (Zod validation branches)
├── services/
│   └── <name>Api.ts
├── hooks/
│   ├── useGetXxx.ts
│   ├── useGetXxx.unit.test.ts   # ← frontend-quality (data fetching mechanics)
│   ├── useSubmitXxx.ts
│   └── useSubmitXxx.unit.test.ts
├── components/
│   ├── XxxForm.tsx
│   └── XxxForm.test.tsx         # ← implement-it (TC-mapped, spec-driven)
├── pages/
│   ├── XxxListPage.tsx
│   ├── XxxListPage.test.tsx     # ← implement-it (TC-mapped, spec-driven)
│   └── components/
│       └── XxxDetailCard.tsx
└── store.ts               # Optional: Zustand store for feature-specific client state

src/mocks/handlers/
└── {feature}.ts                 # ← implement-it exclusively (spec-accurate mock data)
```

### Test file ownership

- `*.test.tsx` / `*.test.ts` → owned by **implement-it** (TC-mapped, generated from IT test cases)
- `*.unit.test.ts` → owned by **frontend-quality** (coverage gap fill, spec-independent)
- MSW handler files → owned by **implement-it** exclusively

> Test files are **colocated** as siblings — matching vitest include pattern `src/**/*.{test,spec,unit.test}.{ts,tsx}`. Do NOT create `__tests__/` directories.

## 6. Success Criteria

- All feature files created in correct directories under `frontend/src/features/<name>/`
- TypeScript check passes (`tsc -b --noEmit`)
- ESLint passes (no lint errors)
- Prettier passes (all files formatted)
- **100% test coverage** for new feature code (uncoverable lines must have `/* v8 ignore next -- <reason> */`)
- All tests pass with `pnpm vitest run`
- Test files colocated as `.test.ts` / `.test.tsx` siblings (no `__tests__/` directories)
- MSW handlers created for all API endpoints used by the feature — **only for endpoints that exist in API spec** (Phase 0.5 verified). Endpoints not yet implemented in BE use MSW mocks matching the API spec contract
- All user-facing strings use `useTranslation()` (no hardcoded text)
- All interactive & key elements have `data-testid` attributes (`kebab-case`, feature-scoped)
- API calls use `apiClient` (no raw `fetch`)
- Server state managed by TanStack Query (not Zustand)
- Forms use React Hook Form + Zod
- Components use Tailwind CSS + shadcn/ui
- Routes registered and code-split with `lazy()`
- **Phase 0.5 completed** — all endpoints verified to exist in API spec; BE implementation status checked (real API or MSW mock); auth response fields confirmed
- **Phase 9 Spec & Rules Compliance Audit completed** — AI Confidence Report must list: (1) which BRs/UI rules were verified, (2) which common-mistakes subsections were scanned

## 7. Common Mistakes to Avoid

See `.claude/skills/frontend-feature/references/common-mistakes-frontend.md` for the complete list.

**Feature-specific gotchas** (not in the shared file):

- **Defining types inline in component files** — shared types MUST live in `types.ts`
- **Creating API functions in hook files** — API calls MUST live in `services/`, hooks only wrap them
- **Disabling buttons on `validCount === 0` instead of `errorCount > 0`** — check error condition, not valid condition
- **API response types not matching nullable contract** — FE type MUST reflect `string | null` when BE can return null
- **Conditionally-shown text always rendered** — use `{condition && <span>...</span>}`, not always-render
- **Missing schema tests for edit schemas** — if you create `createXxxSchema` AND `editXxxSchema`, BOTH need test coverage. BUG-1 (nullable date regex blocking form) was only caught because create schema had tests but edit schema did not
