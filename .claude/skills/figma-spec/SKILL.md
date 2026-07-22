---
name: figma-spec
description: "Sub-skill: fetch Figma design data for screens of a given US. Auto-invoked by us-spec in Step 1c. Can also be called standalone. Discovers matching Figma frames, enriches screen-list.md with US and Figma columns, reads design details, returns visual context to caller. Use when: user says 'figma-spec US-X.Y', or when us-spec invokes it automatically."
---

# figma-spec

## Reference Files

Read these before executing the workflow:

- `.claude/skills/figma-to-code/SKILL.md`
- `docs/spec/screen/screen-list.md`
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint

> **Nếu được invoke bởi us-spec**: `docs/requirements/UserStories.md` đã được đọc ở Step 0 của us-spec — không cần đọc lại. Dùng US title + ACs được pass qua từ caller.
> **Nếu invoke standalone**: Đọc `docs/requirements/UserStories.md` chỉ section US-X.Y cụ thể (targeted read, không đọc toàn file).

## 1. Overview

Sub-skill that fetches Figma design context for a given User Story. It:

1. Identifies which screens in `screen-list.md` correspond to the US
2. Discovers Figma frame URLs via the Figma REST API
3. Enriches `screen-list.md` with `US` and `Figma` columns for future reuse
4. Reads design details and returns visual context (components, states, fields)

**Called by**: `us-spec` skill (Step 1c) automatically. Can also be invoked standalone.

**Returns**: Structured design context used to enrich spec sections: UI Rules (Section 10), Error Paths (Section 7), Validation Rules (Section 9).

---

## 2. Usage

**Auto-invoked** from `us-spec` Step 1c (no manual action needed).

**Standalone**:

```text
/figma-spec US-X.Y
```

**Input**: US-ID (e.g., `US-9.7`)
**Output**:

1. `docs/spec/screen/screen-list.md` — updated with `US` and `Figma` columns
2. Design context object returned to caller

---

## 3. Prerequisites

### Figma API Keys

Both keys must be present in root `.env`:

```text
FIGMA_API_KEY=figd_xxxxxxxxxxxxxxxxxxxxxxxx
FIGMA_FILE_KEY=xxxxxxxxxxxxxxxxxxxxxxxx
```

- `FIGMA_API_KEY`: Personal Access Token with `file_content:read` scope
  - Figma > Settings > Personal access tokens > Generate
- `FIGMA_FILE_KEY`: File key extracted from the Figma file URL
  - `https://www.figma.com/design/{file_key}/...`
  - Also add to `.env.example` with placeholder: `FIGMA_FILE_KEY=your_figma_file_key`

If either key is missing → warn caller and exit gracefully (caller continues without Figma context).

---

## 2b. Bulk Mode (invoked by screen-list skill)

**Trigger**: Called by `screen-list` skill after generating screen list — no US-ID argument.

**Input**: All screens from `docs/spec/screen/screen-list.md`
**Goal**: Populate `Figma` column for ALL screens via fuzzy screen-name matching.

**Workflow (skip Phase 1 entirely)**:

1. Read all screens from `docs/spec/screen/screen-list.md` — collect `[(screen_id, screen_name)]`
2. **Phase 2** — Fetch all Figma top-level frames (same curl command as Phase 2 Step 3 below)
3. For each screen: collect ALL Figma frames whose name matches `screen_name` by prefix:
   - **Exact match**: frame name == `screen_name` (case-sensitive)
   - **Prefix match**: frame name starts with `{screen_name}_` (underscore separator required)
   - Sort matched frames alphabetically by frame name
   - If no match → leave `Figma` cell blank
4. **Phase 3** — Add `US` and `Figma` columns to ALL module tables (if not present), populate Figma cell:
   - Single match → plain URL
   - Multiple matches → `FrameName: URL<br>FrameName2: URL2<br>...` (use `<br>` for markdown tables)
5. Confirm with user before writing — show match summary:

   ```text
   SCR_AUTH_001 | LoginPage → Login: https://www.figma.com/design/...
   SCR_ADMIN_005 | ImportProjectAssignmentPage →
     ImportProjectAssignmentPage: https://...?node-id=31-3707
     ImportProjectAssignmentPage_View: https://...?node-id=58-2932
   SCR_ELIG_002 | ReviewMemberList → [no match]
   ```

---

## 4. Workflow

### Phase 1 — Find & Confirm Screens for US

**Step 1**: Read `docs/spec/screen/screen-list.md` (full file).

**Step 2**: Check if a `US` column already exists in the table headers:

- **Yes** → Filter rows where `US` column contains "US-X.Y" → use as confirmed screen list → **skip to Phase 3**
- **No** → Proceed to Step 3 (AI semantic matching)

**Step 3**: Lấy US-X.Y story title và ACs:

- **Nếu được invoke bởi us-spec**: Dùng data đã có trong context từ Step 0 của us-spec — **không đọc lại** `UserStories.md`
- **Nếu invoke standalone**: Grep `docs/requirements/UserStories.md` tìm section `## US-X.Y` → Read chỉ section đó

**Step 4**: AI semantic match — for each screen in screen-list, compare `Screen name` + `Function` description with US title and ACs. Select screens whose Function directly describes US-X.Y's functionality.

**Step 5**: Classify each matched screen:

- **`full`**: US has its own dedicated screen (screen Function describes exactly this US's flow)
- **`partial`**: US adds a section, tab, dialog, or form component onto an existing shared screen
  - Example: US adds an "Assignment" tab to an existing employee edit page
  - Note which section of the parent screen relates to this US
- **`none`**: No UI involvement → US is backend-only → exit gracefully, return `{type: "no-ui"}` to caller

**Step 6**: Confirm with user before proceeding. Show proposed mapping:

```text
Screens found for US-X.Y:
  - SCR_ADMIN_003 (EditEmployeePage) [full] — no Figma URL yet
  - SCR_ADMIN_001 (EmployeeList) [partial — Assignment section] — no Figma URL yet

Proceed with Figma discovery? (y / adjust mapping)
```

**Step 7**: After confirmation, collect `[(screen_id, screen_name, match_type, figma_url_or_null)]`.

- `figma_url` = value from `Figma` column in screen-list if already populated, else `null`

**Step 8**: If all screens already have Figma URLs → skip Phase 2, go to Phase 3.

---

### Phase 2 — Discover Figma Frame Links

**Step 1**: Read `FIGMA_FILE_KEY` from root `.env`:

```bash
FIGMA_FILE_KEY=$(grep FIGMA_FILE_KEY .env | cut -d= -f2)
```

**Step 2**: If `FIGMA_FILE_KEY` is empty → error message:

```text
❌ FIGMA_FILE_KEY not found in .env
Add it: FIGMA_FILE_KEY=<your_figma_file_key>
(Find file_key in: https://www.figma.com/design/{file_key}/...)
Also add to .env.example with placeholder value.
```

Then return `{type: "no-config"}` to caller.

**Step 3**: Fetch all top-level frames — **prefer MCP**:

#### Option A — Figma MCP (preferred)

```text
Tool: mcp__figma__get_figma_data
Params:
  fileKey: {FIGMA_FILE_KEY}
  depth:   2
```

Parse the response to extract pages and their top-level frames (name + id).

##### Option B — REST API fallback (if MCP unavailable)

```bash
FIGMA_API_KEY=$(grep FIGMA_API_KEY .env | cut -d= -f2)
curl -sS "https://api.figma.com/v1/files/{file_key}?depth=2" \
  -H "X-Figma-Token: $FIGMA_API_KEY" | python3 -c "
import json, sys
data = json.load(sys.stdin)
for page in data['document']['children']:
    print(f'PAGE: {page[\"name\"]}')
    for frame in page.get('children', []):
        print(f'  FRAME: {frame[\"name\"]} | id={frame[\"id\"]}')
"
```

**Step 4**: For each screen to match, fuzzy-match `screen_name` with Figma frame names:

- Normalize both: lowercase, remove `SCR_`/`_`/numbers prefix, replace `_` → space
- Find closest matching frame
- If no match found → list all available frames and ask user to select the correct frame (or skip)

**Step 5**: Build mapping `screen_id → figma_url`:

- URL format: `https://www.figma.com/design/{file_key}/{file_name}?node-id={node_id}`
- `node_id` in URL uses dash format: `55-1526` (from API `id` field: `55:1526` → replace `:` with `-`)

---

### Phase 3 — Enrich Screen List

Update `docs/spec/screen/screen-list.md` with two new columns (if not already present):

**Column `US`**: Which US-IDs map to this screen

- Add to headers of ALL module tables (not just the current module)
- For confirmed screens from Phase 1 → populate with `US-X.Y`
- For existing entries → append (do not overwrite other US-IDs already present)
- Leave blank for unprocessed screens

**Column `Figma`**: Figma URL for the screen

- Add to headers of ALL module tables
- For matched screens → populate with URL from Phase 2
- Leave blank for unprocessed screens

**Column order**: `| ID | Module | Screen name | Function | Roles | US | Figma | Note |`

Save `docs/spec/screen/screen-list.md`.

---

### Phase 4 — Read Figma Design Details

For each confirmed screen with a Figma URL:

**Step 1**: Parse `file_key` and `node_id` from URL:

- URL: `https://www.figma.com/design/{file_key}/...?node-id={node_id_dash}`
- API node_id: replace `-` → `:` (e.g., `55-1526` → `55:1526`)

**Step 2**: Fetch design tree — **prefer MCP**:

#### Option A — Figma MCP (preferred)

```text
Tool: mcp__figma__get_figma_data
Params:
  fileKey: {file_key}
  nodeId:  {node_id_colon}   # colon format: "55:1526"
  depth:   5                 # increase to 8 if detail insufficient
```

##### Option B — REST API fallback

```bash
FIGMA_API_KEY=$(grep FIGMA_API_KEY .env | cut -d= -f2)
curl -sS "https://api.figma.com/v1/files/{file_key}/nodes?ids={node_id_colon}&depth=5" \
  -H "X-Figma-Token: $FIGMA_API_KEY"
```

If depth=5 shows insufficient detail → retry with `depth=8`.

**Step 3**: If `match_type = partial` → within the design tree, locate the sub-frame or group whose name is closest to the US title or the noted section name. Focus extraction on that subtree.

**Step 4**: Extract and build design summary:

```text
## Design Context — SCR_XXX_YYY (ScreenName)
Figma: https://www.figma.com/design/...

### Layout
- [Layout observations: columns, sections, grid]

### Components
- [List of visible UI components: Table, Form, Button, Modal, etc.]

### Form Fields (if applicable)
- [field label] — [input type] — [required/optional indicator if visible]

### States Visible
- [empty state / error state / success state / loading state — describe trigger]

### Labels & Text
- [Visible heading, placeholder, or instructional text relevant to spec]
```

**Step 5**: Return the full design context to caller.

---

## 5. Return Value to Caller

When invoked by `us-spec`, return one of:

```text
{type: "no-ui"}           — US has no screens, us-spec continues normally
{type: "no-config"}       — Missing FIGMA_FILE_KEY or FIGMA_API_KEY, us-spec continues without Figma
{type: "design-context", screens: [...design summaries...]}  — success
```

The caller (`us-spec`) uses `design-context` to enrich:

- **Section 10 — UI Rules**: Figma links + layout/component observations
- **Section 7 — Error Paths**: error states visible in design
- **Section 9 — Validation Rules**: form fields and required indicators

---

## 6. Error Handling

| Error                   | Cause                                     | Fix                                                 |
| ----------------------- | ----------------------------------------- | --------------------------------------------------- |
| MCP tool not found      | Figma MCP not connected                   | Fallback to REST API curl                           |
| `403 Invalid scope(s)`  | Token missing `file_content:read`         | Regenerate token with correct scope                 |
| `403 Invalid token`     | Token expired or wrong value              | Check `.env` value                                  |
| `404 Not found`         | Wrong `file_key` or `node_id`             | Verify URL; ensure `-` → `:` conversion for node_id |
| Empty children          | `depth` too low                           | Increase depth: 5 → 8                               |
| Frame not found by name | Figma frame name differs from screen name | List all frames, ask user to select                 |

---

## 7. Common Mistakes to Avoid

- Overwriting existing `US` column values — always append, never replace
- Using `node_id` with dash format in API call — must use colon format (`55:1526`)
- Not adding columns to ALL module tables — add to every table header, not just current module
- Skipping user confirmation before Figma fetch — always confirm screen mapping first
- Treating `partial` match the same as `full` — for partial, focus on the section, not the entire frame
