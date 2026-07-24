---
name: project-nutriaitracker-stack
description: NutriAITracker's real tech stack is mobile React Native/Expo client-only MVP, NOT the repo's default FastAPI/Vite web stack
metadata:
  type: project
---

NutriAITracker (this repo) is a mobile-only app: React Native (Expo) + TypeScript, iOS + Android, MVP (Phase 1→3) has **no backend of its own** — it calls Gemini/OpenAI directly from the client. Local persistence via `expo-sqlite` + `expo-file-system`; Zustand for state; Expo Router for navigation; Repository Pattern to decouple UI/state from local data sources so a Phase 4 backend (ExpressJS + PostgreSQL, out of scope) can be attached later. No auth/login in MVP (device-local data only). No automated tests in MVP (manual verification only, per PRD §7.3).

**Why**: The repo's root `CLAUDE.md` and the `design-architect`/`design-db` skills assume a Python/FastAPI backend + React/Vite web frontend by default. That default is wrong for this project — PRD `docs/requirements/PRD.md` (v1.1) §6.6/§7 explicitly override it. This mismatch is a known/tracked gap (PRD §10 Open Item #2 — "toolchain re-tooling needed before Phase 4").

**How to apply**: For any architecture, database, or API design task in this repo, ground decisions in `docs/requirements/PRD.md` (source of truth), not in `CLAUDE.md`'s default stack table. Treat the CLAUDE.md stack as applicable only to whatever Phase 4 backend eventually gets built (ExpressJS/PostgreSQL) — never design the MVP itself around FastAPI/React-Vite. See [[deliverable-system-architecture-sad]] for the SAD produced under this understanding.
