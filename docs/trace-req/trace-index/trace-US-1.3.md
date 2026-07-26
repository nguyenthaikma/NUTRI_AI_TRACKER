# Trace Index – US-1.3

## Requirement Information

| ReqID | Name | Type | Parent Requirement | Specification |
| :--- | :--- | :--- | :--- | :--- |
| US-1.3 | Log bữa ăn bằng nhập text | Functional | FR1 | [US-1.3_spec.md](../../spec/US-spec/US-1.3_spec.md) |

## Acceptance Criteria

| AC ID | Description |
| :--- | :--- |
| AC-1 | Nhập và gửi mô tả bằng chữ |
| AC-2 | Không cho gửi mô tả rỗng |

## UI Trace

| Screen | Flow |
| :--- | :--- |
| SCR_MEAL_001 (LogMealHome) | Chọn phương thức "Nhập text" → chuyển sang SCR_MEAL_003 |
| SCR_MEAL_003 (TextMealInput) | Nhập mô tả bằng chữ → xác nhận gửi → chuyển sang xử lý AI (US-2.1) |

## Frontend Code Trace

### Pages / Routes

| Type | Path | File |
| :--- | :--- | :--- |
| Expo Router screen | `/log-meal/text` | `frontend/app/log-meal/text.tsx` |
| Expo Router screen (entry point) | `/` | `frontend/app/index.tsx` |

### Components

| Component | File |
| :--- | :--- |
| `TextMealInputScreen` (SCR_MEAL_003) | `frontend/src/features/meals/screens/TextMealInputScreen.tsx` |
| `MealTextDescriptionForm` (RHF + Zod + `Controller`, VAL-001 inline) | `frontend/src/features/meals/components/MealTextDescriptionForm.tsx` |
| `MealInputMethodActions` (nút "Nhập bằng chữ") | `frontend/src/features/meals/components/MealInputMethodActions.tsx` |
| `LogMealHomeScreen` (SCR_MEAL_001 — text entry point) | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` |

### FE Services / API Clients

| Purpose | File | Function |
| :--- | :--- | :--- |
| Nhận mô tả text — hiện thực participant `MealTextCaptureService` (spec §3), seam duy nhất (ADR-004) | `frontend/src/features/meals/repositories/MealTextCaptureRepository.ts` | `captureDescription` |

> Không dùng Data Source nào — US-1.3 không ghi DB, không gọi network (BR-US1.3-2).

### State / Hooks

| Type | File | Symbol |
| :--- | :--- | :--- |
| TanStack Query — mutation | `frontend/src/features/meals/hooks/useSubmitMealText.ts` | `useSubmitMealText` |
| Zustand store (draft in-memory, BR-US1.3-2) | `frontend/src/features/meals/store.ts` | `useMealStore.textDraft`, `setTextDraft`, `clearTextDraft` |
| Zod schema | `frontend/src/features/meals/schemas.ts` | `mealTextDescriptionSchema` |
| Types | `frontend/src/features/meals/types.ts` | `TextMealDraft` |
| Constants | `frontend/src/features/meals/constants.ts` | `MEAL_TEXT_MAX_LENGTH` (500 — human chốt, spec v1.1 §9) |
| Error codes (catalog) | `frontend/src/lib/errors.ts` | `MEAL_TEXT_DESCRIPTION_EMPTY` (VAL-001), SYS-001 |

## Backend Trace

> Không áp dụng — MVP client-only, không có backend thuộc dự án ở Phase 1→3 (ADR-002).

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
| N/A (client-only) | — |

### Repository / Data Access

| File | Symbol |
| :--- | :--- |
| N/A (client-only) | — |

## Database Trace

| Table | Fields | Index |
| :--- | :--- | :--- |
| N/A — US không ghi dữ liệu xuống DB (nội dung text chỉ là input tạm thời, xem US-1.3_spec.md §2 BR-US1.3-2) | — | — |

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
| SCR_MEAL_003 | TODO (chờ `US-1.3-TC` — 🆕 new sau khi FE approve 2026-07-26) | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-1.3 đã có US-spec (v1.1, approved 2026-07-25) và FE code (approved 2026-07-26). Còn thiếu: test case (`US-1.3-TC` đã unblock, `🆕 new`) và thực thi manual IT trên thiết bị thật (2 AC chưa verify trên device). Đây là US duy nhất trong sprint có spec được cập nhật theo quyết định của human (v1.1 §9/§10.1 — nút Gửi disabled + max 500 ký tự), nên code ↔ spec đang đồng bộ. Cập nhật cột File của UI-IT khi `US-1.3-TC` approve.

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-1.3-SPEC | AI (approve flow) |
| 2026-07-26 | 1.1 | Điền Frontend Code Trace + FE-UT (N/A theo ADR-009) sau khi approve US-1.3-FE | AI (approve flow) |
