---
name: deliverable-system-architecture-sad
description: Location and key decisions of the System Architecture Document (SAD) produced for DP-ARCH task
metadata:
  type: reference
---

The System Architecture Document (SAD) for NutriAITracker MVP lives at `docs/infra/system-architecture.md` (created 2026-07-24, task DP-ARCH, input `docs/requirements/PRD.md` v1.1, reviewer: Architect/TechLead).

Key decisions recorded there (ADR-001..009): React Native/Expo managed workflow, client-only architecture for MVP with Phase 4 backend deferred, `expo-sqlite` + Local File Storage persistence, Repository Pattern, direct client-side AI calls with accepted API-key-exposure risk (NFR3), Zustand, Expo Router, no auth (device-local data), no automated test infra in MVP.

Open architectural assumptions flagged there (not fabricated as fixed decisions): AI Coach (FR8) mechanism assumed to be an AI-provider call over aggregated trend data rather than rule-based — PRD doesn't specify this explicitly; i18n/image-compression/voice-recording library choices are architecture-level suggestions (`i18next`, `expo-image-manipulator`, `expo-av`), not PRD-mandated.

**How to apply**: When asked to update or extend the SAD, or to design the DB schema (`design-db` skill) or API spec for this project, read this file first for current architecture context — it should stay consistent with [[project-nutriaitracker-stack]]. If PRD is revised (check version at top of `docs/requirements/PRD.md`), re-verify these decisions still hold before reusing them.
