# Trace Index – US-6.2

## Requirement Information

| ReqID | Name | Type | Parent Requirement | Specification |
| :--- | :--- | :--- | :--- | :--- |
| US-6.2 | Thiết lập DailyGoal thủ công | Functional | FR10 | [US-6.2_spec.md](../../spec/US-spec/US-6.2_spec.md) |

## Acceptance Criteria

| AC ID | Description |
| :--- | :--- |
| AC-1 | Thiết lập DailyGoal lần đầu |
| AC-2 | Cập nhật DailyGoal đã có |
| AC-3 | Giá trị nhập không hợp lệ |
| AC-4 | Lưu DailyGoal thất bại |

## UI Trace

| Screen | Flow |
| :--- | :--- |
| SCR_SETTINGS_001 (SettingsHome) | Chọn thiết lập DailyGoal → chuyển sang SCR_SETTINGS_002 |
| SCR_SETTINGS_002 (DailyGoalForm) | Nhập/chỉnh sửa Calories, Protein, Fat, Carbs → validate → lưu (create hoặc update) |

## Frontend Code Trace

### Pages / Routes

| Type | Path | File |
| :--- | :--- | :--- |
| Expo Router screen | `/settings/daily-goal` | `frontend/app/settings/daily-goal.tsx` |
| Expo Router screen (entry point) | `/settings` | `frontend/app/settings/index.tsx` |

### Components

| Component | File |
| :--- | :--- |
| `DailyGoalFormScreen` (SCR_SETTINGS_002) | `frontend/src/features/settings/screens/DailyGoalFormScreen.tsx` |
| `DailyGoalForm` (4 macro input + inline VAL-002 + nút Lưu) | `frontend/src/features/settings/components/DailyGoalForm.tsx` |
| `SettingsHomeScreen` (SCR_SETTINGS_001 — nút `open-daily-goal-btn`) | `frontend/src/features/settings/screens/SettingsHomeScreen.tsx` |

### FE Services / API Clients

| Purpose | File | Function |
| :--- | :--- | :--- |
| Data access `daily_goals` — hiện thực participant `DailyGoalService` (spec §3) | `frontend/src/features/settings/repositories/DailyGoalRepository.ts` | `getDailyGoal`, `saveDailyGoal` |
| SQLite Data Source `daily_goals` (DDL + UPSERT) | `frontend/src/data/datasources/SqliteDailyGoalDataSource.ts` | `findGoal`, `upsertGoal`, `ensureSchema` |
| Kết nối SQLite dùng chung | `frontend/src/data/datasources/SqliteDatabase.ts` | `db` |

### State / Hooks

| Type | File | Symbol |
| :--- | :--- | :--- |
| TanStack Query — query | `frontend/src/features/settings/hooks/useDailyGoal.ts` | `useDailyGoal`, `goalKeys` |
| TanStack Query — mutation | `frontend/src/features/settings/hooks/useSaveDailyGoal.ts` | `useSaveDailyGoal` |
| Zod schemas | `frontend/src/features/settings/schemas.ts` | `dailyGoalFormSchema`, `dailyGoalRowSchema` |
| Types | `frontend/src/features/settings/types.ts` | `DailyGoal`, `DailyGoalMacro`, `DailyGoalMacroField` |
| Constants | `frontend/src/features/settings/constants.ts` | `DAILY_GOAL_MACRO_FIELDS` |
| Error codes (catalog) | `frontend/src/lib/errors.ts` | `DAILY_GOAL_INVALID_VALUE` (VAL-002), `DAILY_GOAL_SAVE_FAILED` (SETTINGS-002) |

> Không có Zustand store cho US này — goal đến từ Repository nên do TanStack Query quản lý (SAD §6.1).

## Backend Trace

> Không áp dụng — MVP client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002). US ghi trực tiếp xuống `expo-sqlite` từ FE, không qua API/service layer riêng.

### API Contract

| API ID | Method | Endpoint |
| :--- | :--- | :--- |
| N/A (client-only) | — | — |

### Controller

| File | Handler |
| :--- | :--- |
| N/A (client-only) | — |

### Service / Domain Logic

| File | Symbol |
| :--- | :--- |
| N/A (client-only) — participant `DailyGoalService` (spec §3) hiện thực ở FE, xem Frontend Code Trace | — |

### Repository / Data Access

| File | Symbol |
| :--- | :--- |
| N/A (client-only) — `DailyGoalRepository` nằm ở FE, xem Frontend Code Trace | — |

## Database Trace

| Table | Fields | Index |
| :--- | :--- | :--- |
| `daily_goals` | `id`, `calories`, `protein`, `fat`, `carbs`, `created_at`, `updated_at` | — (single-row table, không cần index — xem `schema.md`) |

## Test Trace

### Frontend Unit Tests (FE-UT)

| Layer | File | Test Case ID | Scope |
| :--- | :--- | :--- | :--- |
| N/A (ADR-009) | — | — | MVP không đầu tư automated test infra (PRD §7.3) — verification là manual IT |

### Backend Unit Tests (BE-UT)

| Layer | File | Test Case ID | Scope |
| :--- | :--- | :--- | :--- |
| N/A (client-only) | — | — | — |

### API Integration Tests (API-IT)

| Target | File | Test Case ID | Scope |
| :--- | :--- | :--- | :--- |
| N/A (client-only) | — | — | — |

### UI Integration Tests (UI-IT)

| Screen | File | Test Case ID | Scope |
| :--- | :--- | :--- | :--- |
| SCR_SETTINGS_002 | TODO (chờ `US-6.2-TC` — 🆕 new sau khi FE approve 2026-07-26) | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-6.2 đã có US-spec (approved 2026-07-25) và FE code (approved 2026-07-26). Đây là US duy nhất trong sprint ghi dữ liệu xuống DB thật — bảng `daily_goals` được tạo bởi `SqliteDailyGoalDataSource` (US đầu tiên chạm bảng SQL của `schema.md`), UPSERT theo `id = 1` phục vụ cả AC-1 (tạo) và AC-2 (cập nhật). Còn thiếu: test case (`US-6.2-TC` đã unblock, `🆕 new`) và thực thi manual IT trên thiết bị thật (`US-6.2-IT` — toàn bộ 4 AC chưa verify trên device, xem `US-6.2-FE-output.md` §3). Cập nhật cột File của UI-IT khi `US-6.2-TC` approve.

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-6.2-SPEC | AI (approve flow) |
| 2026-07-26 | 1.1 | Điền Frontend Code Trace + FE-UT (N/A theo ADR-009) sau khi approve US-6.2-FE; giải quyết TODO ở Backend Trace thành N/A (client-only) | AI (approve flow) |
| 2026-07-26 | 1.2 | Cập nhật đường dẫn sau 2 quyết định post-approve: feature module chuyển từ `features/goals/` sang `features/settings/` (A4-2) và bỏ `DAILY_GOAL_INPUT_MAX_LENGTH` để bám spec §9 v1.1 (A4-1) | Human decision (ghi nhận bởi AI) |
