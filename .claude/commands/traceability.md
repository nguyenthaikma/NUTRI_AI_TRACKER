---
name: traceability
description: Trace a specific User Story - creates or updates trace-index and traceability-overview for that story. Use when user says "traceability US-X.Y", "trace US-X.Y", "update trace for US-X.Y".
argument-hint: "[story-id]"
---

# Traceability

Trace User Story `$ARGUMENTS`.

**If no story-id provided**: Ask "Which User Story do you want to trace? (e.g., US-1.1)"

---

## Scope

This command is scoped to **one User Story only** (`$ARGUMENTS`). Do NOT process or modify traceability files for any other story.

## Step 1 – Pre-read Story Context

Before executing the skill, read these story-specific files:

| File                                       | Purpose                         |
| ------------------------------------------ | ------------------------------- |
| `docs/requirements/UserStories.md`         | ACs list for the story          |
| `docs/spec/us-spec/$ARGUMENTS.md`          | Detailed spec (flows, BRs, ACs) |
| `docs/trace-req/trace-index/$ARGUMENTS.md` | Existing trace index (if any)   |
| `docs/trace-req/traceability-overview.md`  | Current RTM row for this story  |

Scan source code for evidence linked to `$ARGUMENTS`:

- `src/api/` — backend files referencing this story
- `src/ui/` — frontend files referencing this story
- `tests/` — test files covering this story's ACs

## Step 2 – Execute Skill

Execute skill traceability `.claude/skills/traceability/SKILL.md` with these constraints:

- **Story scope**: `$ARGUMENTS` only
- **Step 1 (Overview)**: Update **only the row for `$ARGUMENTS`** in `traceability-overview.md`. Do not rebuild or modify other rows.
- **Step 2 (Trace Index)**: Create or update `docs/trace-req/trace-index/$ARGUMENTS.md`
- **Step 3 (Change Log)**: Append one entry for this update

All other skill rules apply (NO INFERENCE, TEMPLATE COMPLIANCE, BIDIRECTIONAL traceability).
