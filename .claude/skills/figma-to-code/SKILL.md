---
name: figma-to-code
description: Generate React components from Figma design links. Fetches design data via Figma REST API, maps to shadcn/ui + Tailwind CSS, and outputs project-compliant code. Use when user provides a Figma URL or when a US spec contains a Figma link.
---

# figma-to-code

## Reference Files

Read these before executing the workflow:

- `.claude/skills/figma-to-code/references/figma-to-react-mapping.md` — Component mapping, theme tokens, icon matching
- `.claude/skills/figma-to-code/references/figma-access.md` — File key, API format, env setup
- `.claude/skills/frontend-feature/references/frontend-tech-stack.md` — Frontend conventions
- `.claude/rules/content-conventions.md` (auto-loaded)
- `.claude/skills/setup/references/frontend-project-structure.md` — Directory layout

## 1. Overview

Convert Figma design links into production-ready React components following the project's frontend conventions: TypeScript strict, shadcn/ui, Tailwind CSS, i18n, and `data-testid` on all interactive elements.

**Auto-trigger**: When executing an FE task, check the US spec (`docs/spec/US-spec/US-*_spec.md`) for Figma links. If found, use this skill to fetch design data and match the UI to the Figma design.

## 2. Prerequisites

### Figma API Key

A Figma Personal Access Token with **`file_content:read`** scope is required.

**Location**: The key is stored in the project root `.env` file:

```text
FIGMA_API_KEY=figd_xxxxxxxxxxxxxxxxxxxxxxxx
```

**How to get one**: Figma > Settings > Personal access tokens > Generate (select scope: `file_content:read`)

### How to Get the Figma Link

Figma links are found in:

- **US spec files** (`docs/spec/US-spec/US-*_spec.md`) — section `## 10. UI Rules`
- **User provides directly** — paste a Figma URL

Link format:

- `https://www.figma.com/design/<file_key>/<file_name>?node-id=<node_id>`

## 3. Usage

**Automatic** (from `execute` or `frontend-feature` skills):

```text
# Detected Figma link in US spec → auto-fetch and apply
```

**Manual**:

```text
/figma-to-code <figma_url>
/figma-to-code <figma_url> --feature=<feature_name> --page=<page_name>
```

## 4. Fetching Figma Data

### MANDATORY: Access Decision Tree

When spec contains Figma links, follow this sequence **without skipping any step**:

```text
Step 1 — Try Figma MCP (mcp__figma__get_figma_data)
  └─ Success → proceed to §4.2
  └─ Tool not found / fails → go to Step 2

Step 2 — Try REST API fallback (§4.4)
  ├─ Check .env for FIGMA_API_KEY (always check; do NOT assume missing)
  ├─ Run curl to fetch node tree + export PNG
  └─ Success → proceed with REST data
  └─ Fails (403, network error, empty response) → go to Step 3

Step 3 — STOP and report blocker to user
  Report: which steps failed + error detail
  Do NOT proceed with implementation
  Do NOT log as "Known Gap" and continue
```

**Logging Figma inaccessibility as a "Known Gap" and proceeding is strictly prohibited.**
It guarantees layout deviation from design, which causes rework in review.

### 4.1 Parse the Figma URL

Extract `file_key` and `node_id` from the URL:

```text
https://www.figma.com/design/{file_key}/{file_name}?node-id={node_id}
```

- `node-id` format in URL: `55-1526` (dash-separated)
- `node-id` format for MCP/API: `55:1526` (colon-separated) — replace `-` with `:`

### 4.2 Preferred Method — Figma MCP

Use the **Figma MCP tool** (`mcp__figma__get_figma_data`) — faster and returns richer structured data than the REST API:

```text
Tool: mcp__figma__get_figma_data
Params:
  fileKey: {file_key}          # alphanumeric only, from URL
  nodeId:  {node_id_colon}     # colon format: "55:1526"
  depth:   5                   # increase to 8 if detail is insufficient
```

The MCP response includes layout, fills, typography, components, and constraints — no manual JSON parsing needed.

### 4.3 Export Images — Figma MCP

**ALWAYS download Figma node images before coding.** Vector trees alone cannot identify icons or confirm visual appearance.

```text
Tool: mcp__figma__download_figma_images
Params:
  fileKey:   {file_key}
  localPath: /tmp/figma-exports/
  pngScale:  2
  nodes:
    - nodeId:   {screen_node_id}   # colon format
      fileName: screen.png
    - nodeId:   {icon_node_id}
      fileName: icon.png
```

After download, view images with the `Read` tool.

#### When to export

- **ALWAYS** before implementing any new screen/component — export the full screen
- **ALWAYS** before choosing a lucide-react icon — export the icon's parent frame
- When vector dimensions are ambiguous (most vectors look similar as numbers)

**Why:** Vector dimensions (13x16, 5x3) cannot identify icons. AI guessed wrong 4 times in a row (CalendarDays → ClipboardList → CalendarDays → ShieldCheck). Only the actual image reveals the correct icon.

##### After exporting

1. View the image with the `Read` tool (it supports PNG)
2. If icon identity is uncertain, show the image to the user and ASK
3. Never map `Vector WxH` → icon name — this pattern is fundamentally broken

### 4.4 Fallback — REST API (MANDATORY if MCP unavailable)

If `mcp__figma__get_figma_data` fails or is not connected, **you MUST attempt the REST API before reporting any blocker**. Do not skip this step.

```bash
# Read API key
FIGMA_API_KEY=$(grep FIGMA_API_KEY .env | cut -d= -f2)

# Fetch node tree
curl -sS "https://api.figma.com/v1/files/{file_key}/nodes?ids={node_id_colon}&depth=5" \
  -H "X-Figma-Token: $FIGMA_API_KEY"

# Export screen as PNG
curl -sS "https://api.figma.com/v1/images/{file_key}?ids={node_id_colon}&format=png&scale=2" \
  -H "X-Figma-Token: $FIGMA_API_KEY"
# Returns: { "images": { "node_id": "https://s3...url" } }
curl -sL -o /tmp/figma-screen.png "<image_url>"
```

### 4.5 Troubleshooting

| Error                  | Cause                             | Action                                                              |
| ---------------------- | --------------------------------- | ------------------------------------------------------------------- |
| MCP tool not found     | Figma MCP not connected           | **MUST fallback to REST API (§4.4) — not optional**                 |
| `403 Invalid scope(s)` | Token missing `file_content:read` | Regenerate token with correct scope; report blocker if unresolvable |
| `403 Invalid token`    | Token expired or wrong            | Check `.env` value, regenerate; report blocker if unresolvable      |
| `404 Not found`        | Wrong file_key or node_id         | Verify URL; replace `-` with `:` in node_id                         |
| Empty children         | `depth` too low                   | Increase `depth` parameter (5 → 8)                                  |
| All methods failed     | Key missing + MCP unavailable     | **STOP — report blocker. Do NOT proceed with implementation**       |

## 5. Workflow

### Phase 1 — Fetch Figma Data & Export Images

1. **Parse the Figma URL** to extract `file_key` and `node_id`
2. **Read API key** from `.env`
3. **Export screen as PNG** using Image Export API (Section 4.5) — view with `Read` tool to understand the actual visual design
4. **Fetch node tree via REST API** using the curl + python3 tree parser (Section 4.3) — for layout/spacing/color details
5. **Analyze the design tree**:
   - Identify component hierarchy (frames, groups, elements)
   - Map Figma components to shadcn/ui equivalents (see reference mapping)
   - Extract layout properties (auto layout → flex/grid, spacing → gap, padding)
   - Extract typography (font size → text-_, weight → font-_)
   - Extract colors → map to Tailwind classes or project brand colors
   - Identify interactive elements (buttons, inputs, selects, etc.)
   - Identify states (hover, active, disabled, error, loading, empty)

### Phase 2 — Fetch Library Docs (Context7)

Fetch docs for non-standard components or patterns you'll use:

```text
# shadcn/ui — if using complex components (DataTable, Combobox, DatePicker)
mcp__context7__resolve-library-id: "shadcn-ui"
mcp__context7__query-docs: component name (e.g. "DataTable", "Combobox")

# TanStack Table — if building a data table
mcp__context7__resolve-library-id: "@tanstack/react-table"
mcp__context7__query-docs: topic (e.g. "column definition", "sorting", "pagination")
```

Skip for standard layouts (buttons, inputs, badges) — mapping reference already covers these.

### Phase 3 — Read Project Context

1. Read reference mapping: `.claude/skills/figma-to-code/references/figma-to-react-mapping.md`
2. Read frontend tech stack rules: `.claude/skills/frontend-feature/references/frontend-tech-stack.md`
3. Read existing feature code if the target feature already exists
4. Read locale files (`vi.json`, `en.json`) to avoid key conflicts
5. Read existing shared components in `frontend/src/components/` to reuse

### Phase 3 — Plan Component Structure

Before writing code, output a brief plan:

```text
## Component Plan

**Source**: [Figma frame name] from [Figma file]
**Target**: frontend/src/features/<feature>/components/<Component>.tsx

### Component Tree
- <PageName> (page wrapper)
  - <Header> (title + action buttons)
  - <FilterBar> (search input + select filters)
  - <DataTable> (TanStack Table + shadcn Table)
    - Column: Name, Email, Status, Actions
  - <Pagination>

### shadcn/ui Components Used
Button, Input, Select, Table, Badge, Skeleton

### i18n Keys Needed
feature.title, feature.columns.name, feature.columns.email, ...
```

Ask user to confirm before proceeding if the plan involves creating new files in a new feature module. Proceed directly if adding to an existing feature.

### Phase 4 — Generate Code

Generate components following strict project conventions:

1. **TypeScript strict** — no `any`, all props typed with `interface`
2. **shadcn/ui** — use project's installed components from `@/components/ui/`
3. **Tailwind CSS** — utility classes only, map from Figma (see reference doc)
   - **Brand color `rgb(141, 130, 102)`**: use Tailwind tokens `bg-brand`, `text-brand`, `border-brand` — NEVER inline `rgb()` or `style={{}}`. The brand color is defined as CSS var `--brand` and registered in Tailwind config
   - Map standard grays/colors to Tailwind classes (`bg-gray-50`, `text-gray-500`, etc.)
   - Use closest Tailwind utility for spacing (Figma 13px → `text-sm` not `text-[13px]`)
4. **i18n** — `useTranslation()` for ALL user-facing strings, add keys to both `vi.json` and `en.json`
5. **`data-testid`** — on all interactive and key elements (`kebab-case`, feature-scoped)
6. **No `useMemo` / `useCallback` / `React.memo`** — React Compiler handles memoization
7. **Named exports** for components (default export only for pages)
8. **Component size** — keep under 200 lines, extract child components
9. **Path alias** — use `@/` for all imports from `src/`

### Phase 5 — Add i18n Keys

Add all user-facing strings to both locale files:

- `frontend/src/i18n/locales/vi.json` — Vietnamese (primary)
- `frontend/src/i18n/locales/en.json` — English

Nest under feature namespace:

```json
{
  "featureName": {
    "title": "...",
    "columns": { "name": "...", "email": "..." },
    "actions": { "create": "...", "edit": "..." },
    "empty": "..."
  }
}
```

### Phase 6 — Verify

Run pre-commit checks on generated code:

1. `cd frontend && pnpm eslint .`
2. `cd frontend && pnpm prettier --write "src/**/*.{ts,tsx}"` then `pnpm prettier --check "src/**/*.{ts,tsx}"`
3. `cd frontend && pnpm tsc -b --noEmit`

Fix any errors before completing.

## 6. Output Specifications

**File naming**:

- Components: `PascalCase.tsx`
- Types: `camelCase.ts`
- Co-located in feature module: `frontend/src/features/<name>/components/`

**Code style**:

- 2-space indentation, single quotes, semicolons
- Print width: 100 characters
- Trailing commas: `all`
- `interface` over `type` for props/object shapes
- `as const` objects instead of `enum`

## 7. Limitations & Guidelines

- **UI only**: This skill generates visual components. Business logic (hooks, services, API calls) should be added separately via `/frontend-feature`.
- **Pixel-perfect is not the goal**: Map to the closest Tailwind utility. Figma's 13px → `text-sm` (14px), not `text-[13px]`.
- **Responsive**: If Figma shows only desktop, generate mobile-first with responsive breakpoints (`md:`, `lg:`).
- **Existing components**: Always check if a similar component already exists before creating a new one. Reuse shared components from `@/components/`.
- **Complex interactions**: For multi-step wizards, drag-and-drop, or animations — generate the static structure and note the interaction requirement as a TODO comment.
- **Brand color**: The project uses `rgb(141, 130, 102)` as brand/primary color. It IS in Tailwind config as `bg-brand`, `text-brand`, `border-brand` — use these tokens, NEVER inline `style` prop.

## 8. Common Mistakes to Avoid

See `.claude/skills/frontend-feature/references/common-mistakes-frontend.md` for shared rules.

**Figma-specific gotchas**:

- Hardcoding hex/rgb colors instead of brand color tokens (`bg-brand`, `text-brand`)
- Hardcoding pixel values instead of Tailwind scale
- Not trying MCP first — always prefer `mcp__figma__get_figma_data` over curl; fallback to REST only if MCP unavailable
- Not reading `.env` for the Figma API key — always check `.env` before assuming key is missing
- **Skipping Figma fetch and logging it as "Known Gap"** — this is prohibited; missing Figma access must be reported as a blocker before implementation starts, not after
