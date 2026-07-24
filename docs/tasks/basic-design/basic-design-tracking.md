# Basic Design Tracking

> Tracking công số thiết kế cơ bản (project-level artifacts): PRD, Architecture, DB Schema, User Stories, UI/UX, Business Flow.
> Khác với sprint tasks (per US) — các artifact này là nền tảng cho toàn bộ dự án.
> **Updated**: 2026-07-24

## Artifacts Status

| ID | Artifact | Type | Status | Reviewer | AI Confidence % | Review Result | Started | Completed | Notes |
| ------- | ----------------------------------- | ----- | ----------------- | ----------- | ------------------ | ---------------- | --------- | ----------- | ----- |
| DP-PRD | Product Requirements Document | PRD | ✅ done | PO / PM | 80% | pass_first | 2026-07-24 | 2026-07-24 | v1.1 sau khi user chốt decisions; Output: reviews/DP-PRD-output.md |
| DP-ARCH | System Architecture Document | ARCH | ✅ done | Architect | 80% | pass_first | 2026-07-24 | 2026-07-24 | SAD v1.0, RN/Expo client-only; Output: reviews/DP-ARCH-output.md |
| DP-DB | Database Schema | DB | ✅ done | Architect | 78% | pass_first | 2026-07-24 | 2026-07-24 | SQLite schema (`meals`, `daily_goals`), không PostgreSQL; Output: reviews/DP-DB-output.md |
| DP-US | User Stories (full backlog) | US | ✅ done | BA / PO | 82% | pass_first | 2026-07-24 | 2026-07-24 | 6 Epics, 11 US, FR1–FR10 covered; Output: reviews/DP-US-output.md |
| DP-UIUX | UI/UX Screen List & Wireframes | UIUX | ✅ done | BA / UX | 75% | pass_first | 2026-07-24 | 2026-07-24 | 6 modules, 16 screens (10 chính + 6 empty/error states), 11/11 US covered; Figma enrichment skipped (no API key); Output: reviews/DP-UIUX-output.md |
| DP-BF | Business Flow | BF | ✅ done | BA / PO | 83% | pass_first | 2026-07-24 | 2026-07-24 | 6 flows (1/Epic), traced FR1-FR10; Output: reviews/DP-BF-output.md |

## AI Productivity

### By Artifact

| ID | Artifact | Type | Est (h) - Traditional | Actual (h) - With AI | Saving % | Notes |
| - | - | - | - | - | - | - |
| DP-PRD | Product Requirements Document | PRD | 16 | 1 | 93.75% | AI est 16h; actual 1h với AI |
| DP-ARCH | System Architecture Document | ARCH | 24 | 1.5 | 93.75% | AI est 24h (ADR + C4 diagrams); actual 1.5h với AI |
| DP-DB | Database Schema | DB | 8 | 1 | 87.5% | AI est 8h (2 bảng, ER diagram, self-check); actual 1h với AI, đã reviewer confirm |
| DP-US | User Stories (full backlog) | US | 16 | 1 | 93.75% | AI est 16h; actual 1h với AI |
| DP-UIUX | UI/UX Screen List & Wireframes | UIUX | 16 | 1 | 93.75% | AI est 16h; actual 1h với AI |
| DP-BF | Business Flow | BF | 12 | 1 | 91.7% | AI est 12h; actual 1h với AI |

### Design Basic Summary

| Metric | Value |
| -------------------------------- | ------- |
| Total artifacts | 6 |
| Artifacts with data | 6 |
| Total Est (h) — Traditional | 92 |
| Total Actual (h) — With AI | 6.5 |
| **Total Saving %** | **92.93%** |
| Avg AI Confidence % | 80% |
| Pass Rate % | 100% |
| Calibration Gap | +20% (under-confident) |

## AI Confidence Accuracy

| ID | Artifact | AI Confidence % | Review Result | Accurate? |
| - | - | - | - | - |
| DP-PRD | Product Requirements Document | 80% | pass_first | Yes |
| DP-ARCH | System Architecture Document | 80% | pass_first | Yes |
| DP-DB | Database Schema | 78% | pass_first | Yes |
| DP-US | User Stories (full backlog) | 82% | pass_first | Yes |
| DP-UIUX | UI/UX Screen List & Wireframes | 75% | pass_first | Yes |
| DP-BF | Business Flow | 83% | pass_first | Yes |
