# Task Breakdown: NutriAITracker — Sprint Design

> Sprint Design = giai đoạn thiết kế cơ bản, thực hiện TRƯỚC Sprint 1.
> Generated: 2026-07-23

## Sprint Design Summary

| Field | Value |
| - | - |
| Sprint | Sprint Design |
| Total Artifacts | 6 |
| Ready to Start | 6 (tất cả - không có internal dependency) |

## Artifacts

> PM gán Reviewer + điền cột **Est (h) - Traditional** sau khi gen. Cột **AI Est (h) - Traditional** do AI tự ước tính dựa trên scope hiện có trong `docs/requirements/NutriAITracker.md` và `docs/requirements/elicitation-log.md`.

| ID | Artifact | Type | Output Path | Status | Reviewer | AI Est (h) - Traditional | Est (h) - Traditional |
| - | - | - | - | - | - | - | - |
| DP-PRD | Product Requirements Document | PRD | `docs/requirements/PRD.md` | 📋 not started | PO / PM | 16h | 16h |
| DP-ARCH | System Architecture Document | ARCH | `docs/infra/system_architecture.md` | 📋 not started | Architect | 20h | 24h |
| DP-DB | Database Schema | DB | `docs/database/DB_doc.md` | 📋 not started | Architect | 8h | 8h |
| DP-US | User Stories (full backlog) | US | `docs/requirements/UserStories.md` | 📋 not started | BA / PO | 24h | 16h |
| DP-UIUX | UI/UX Screen List & Wireframes | UIUX | `docs/spec/screen/` | 📋 not started | BA / UX | 16h | 16h |
| DP-BF | Business Flow | BF | `docs/requirements/business_flow.md` | 📋 not started | BA / PO | 12h | 12h |

### Ghi chú ước tính (AI Est)

- **DP-PRD (16h)**: PRD nháp đã tồn tại tại `docs/requirements/NutriAITracker.md` với vision, scope, 1 actor, ~6 tính năng cốt lõi đã rõ qua elicitation session 2026-07-23 — chuyển sang bản PRD chuẩn chủ yếu là formalize, không phải viết mới từ đầu.
- **DP-ARCH (20h)**: Mobile-only MVP (React Native/Expo + expo-sqlite + Repository Pattern) nhưng cần thiết kế cho khả năng gắn Backend ExpressJS ở Phase 4 (đồng bộ local↔cloud, chuyển AI call lên server) — cần ADR riêng cho stack thật, KHÔNG dùng mặc định Python/FastAPI + Vite trong `.claude` toolchain (xem `[[stack-mismatch-toolchain]]`).
- **DP-DB (8h)**: Chỉ 3 entities (`Meal`, `DailyGoal`, `UserProfile` phase sau) trên SQLite local — schema đơn giản.
- **DP-US (24h)**: Ước tính ~6 epics (Multimodal Input, AI Processing, Re-prompt Correction, Meal Management, Analytics & AI Coach, i18n/Settings) × trung bình 3 stories/epic ≈ 18 stories với Gherkin AC.
- **DP-UIUX (16h)**: Ước tính ~8-10 screens (Home, Camera/Photo Capture, Voice Input, Text Input, Re-prompt/Edit, Meal List, Meal Detail, Dashboard, AI Coach, Settings).
- **DP-BF (12h)**: Ước tính ~5-6 business flows (Log meal qua ảnh, qua voice, qua text, Re-prompt correction, Xem lịch sử bữa ăn, Xem Dashboard/AI Coach).

## Dependency Diagram

```text
DP-PRD   ─┐
DP-ARCH  ─┤
DP-DB    ─┼──► All approved ──► Sprint 1
DP-US    ─┤
DP-UIUX  ─┤
DP-BF    ─┘
```

Basic Design artifacts KHÔNG phụ thuộc lẫn nhau — chạy song song.

## Ready to Start Now

DP-PRD, DP-ARCH, DP-DB, DP-US, DP-UIUX, DP-BF — tất cả 6 artifacts ready ngay, không có internal dependency.
