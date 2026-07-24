---
name: deliverable-database-schema
description: Location and key decisions of the Database Schema doc produced for DP-DB task
metadata:
  type: reference
---

The Database Schema for NutriAITracker MVP lives at `docs/database/schema.md` (created 2026-07-24, task DP-DB, inputs: PRD.md v1.1 §8, UserStories.md, `docs/infra/system-architecture.md` SAD v1.0 §3/§8, reviewer: Architect).

Key decisions: DBMS is **SQLite (`expo-sqlite`)**, not PostgreSQL — the generic `.claude/skills/design-db/references/db-schema-rule.md` "Project Overrides" table claims `PostgreSQL 15+ (ADR-003)`, which is stale boilerplate carried over from a different reference project and is WRONG for this repo (see [[project-nutriaitracker-stack]]); the real ADR-003 in the SAD says `expo-sqlite` + Local File Storage. This mismatch is documented explicitly at the top of `schema.md` itself so future readers aren't confused — don't silently "correct" it again without checking whether the rule file override table has since been fixed upstream.

Only 2 active tables: `meals` (10 cols, `INTEGER PRIMARY KEY AUTOINCREMENT`) and `daily_goals` (7 cols, singleton via `id INTEGER PRIMARY KEY CHECK (id = 1)`, updated in place per BR10.2). No FK between them — `daily_goals` is a global singleton config compared against `meals` totals at the application/Dashboard layer, not via DB join (matches SAD §8). `meals` deliberately has no `updated_at` (immutable after save — re-prompt/FR3 only happens pre-save in the draft stage) and no `deleted_at` (MVP has no delete capability at all, BR5.1/BR6.2) — both are documented deviations from the rule file's default mandatory-columns/soft-delete guidance, with reasons, not oversights. `UserProfile` (PRD §8) is post-MVP/out-of-scope — noted as a future entity only, no real table.

**How to apply**: When asked to extend this schema (e.g. add migrations, generate SQLAlchemy/Drizzle-equivalent models, or design an API spec on top of it), read `docs/database/schema.md` first — it is the source of truth for table/column names and constraints. Do not reintroduce PostgreSQL types (`BIGSERIAL`, `TIMESTAMPTZ`, `JSONB`, native `ENUM`) for this project. If the scope ever expands to support editing/deleting meals or backdating `logged_at`, revisit the "no `updated_at`/no `deleted_at`/no separate `created_at`" decisions on `meals` — they were justified by the *absence* of those operations in MVP, not by a general principle.
