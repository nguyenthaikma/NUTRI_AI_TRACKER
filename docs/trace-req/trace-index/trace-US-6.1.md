# Trace Index – US-6.1

## Requirement Information

| ReqID | Name | Type | Parent Requirement | Specification |
| :--- | :--- | :--- | :--- | :--- |
| US-6.1 | Chuyển đổi ngôn ngữ ứng dụng | Functional | FR9 | [US-6.1_spec.md](../../spec/US-spec/US-6.1_spec.md) |

## Acceptance Criteria

| AC ID | Description |
| :--- | :--- |
| AC-1 | Chuyển ngôn ngữ thành công |
| AC-2 | Ngôn ngữ được ghi nhớ sau khi mở lại ứng dụng |
| AC-3 | Lưu lựa chọn ngôn ngữ thất bại |

## UI Trace

| Screen | Flow |
| :--- | :--- |
| SCR_SETTINGS_001 (SettingsHome) | Chọn ngôn ngữ Việt/Anh → áp dụng ngay toàn app → lưu lựa chọn |

## Frontend Code Trace

### Pages / Routes

| Type | Path | File |
| :--- | :--- | :--- |
| Expo Router screen | `/settings` | `frontend/app/settings/index.tsx` |
| Root layout (bọc `LocaleBootGate`) | — | `frontend/app/_layout.tsx` |

### Components

| Component | File |
| :--- | :--- |
| `SettingsHomeScreen` (SCR_SETTINGS_001) | `frontend/src/features/settings/screens/SettingsHomeScreen.tsx` |
| `LanguageSelector` (Paper `SegmentedButtons`, 2 option loại trừ) | `frontend/src/features/settings/components/LanguageSelector.tsx` |
| `LocaleBootGate` (chặn render tới khi locale đã lưu được áp dụng — BR-US6.1-3) | `frontend/src/features/settings/components/LocaleBootGate.tsx` |
| `ErrorBoundaryFallback` (đổi ngôn ngữ theo runtime — BR-US6.1-2) | `frontend/src/components/ErrorBoundary.tsx` |
| `LogMealHomeScreen` (SCR_MEAL_001 — nút ⚙️ `open-settings-btn`) | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` |

### FE Services / API Clients

| Purpose | File | Function |
| :--- | :--- | :--- |
| Persist/đọc lựa chọn ngôn ngữ — nửa "persist" của participant `LocaleService` (spec §3), seam duy nhất (ADR-004) | `frontend/src/features/settings/repositories/LocaleSettingRepository.ts` | `getStoredLocale`, `saveLocale` |
| Key-value store on-device (`expo-sqlite/kv-store`) | `frontend/src/data/datasources/KeyValueStoreDataSource.ts` | `getItem`, `setItem` |
| Áp dụng locale vào i18n runtime — nửa còn lại của `LocaleService` | `frontend/src/i18n/index.ts` | `applyLocaleToRuntime` |

### State / Hooks

| Type | File | Symbol |
| :--- | :--- | :--- |
| TanStack Query — query (locale khởi động) | `frontend/src/features/settings/hooks/useBootstrapLocale.ts` | `useBootstrapLocale`, `settingsKeys` |
| Đọc ngôn ngữ đang hiển thị từ i18next runtime | `frontend/src/features/settings/hooks/useActiveLocale.ts` | `useActiveLocale` |
| TanStack Query — mutation (ghi trước, áp dụng sau — AC-3) | `frontend/src/features/settings/hooks/useChangeLocale.ts` | `useChangeLocale` |
| Zod schema (boundary cho giá trị đọc từ storage) | `frontend/src/features/settings/schemas.ts` | `appLocaleSchema` |
| Types | `frontend/src/features/settings/types.ts` | `AppLocale`, `LanguageOption` |
| i18n primitives | `frontend/src/i18n/appLocale.ts` | `APP_LOCALES`, `FALLBACK_APP_LOCALE`, `isAppLocale` |
| Error codes (catalog) | `frontend/src/lib/errors.ts` | `LOCALE_SAVE_FAILED` (SETTINGS-001), SYS-001 |

> Không có Zustand store cho US này — locale đến từ Repository nên do TanStack Query quản lý (SAD §6.1).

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
| N/A — locale setting lưu ở local storage key-value, không phải bảng trong `schema.md` (xem US-6.1_spec.md §3) | — | — |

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
| SCR_SETTINGS_001 | TODO (chờ `US-6.1-TC` — 🆕 new sau khi FE approve 2026-07-26) | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-6.1 đã có US-spec (approved 2026-07-25) và FE code (approved 2026-07-26). Còn thiếu: test case (`US-6.1-TC` đã unblock, `🆕 new`) và thực thi manual IT trên thiết bị thật (3 AC chưa verify trên device). Lưu ý cho impact analysis: US này dựng hạ tầng i18n dùng chung cho **toàn app**, nên mọi US sau đều phụ thuộc `src/i18n/` — đổi `APP_LOCALES` là breaking change diện rộng. `[TBD]` ở spec §10 đã được chốt 2026-07-26: **ngôn ngữ mặc định lần đầu = tiếng Việt cố định**, không đọc locale thiết bị (spec v1.1). Code đã được sửa theo: `detectDeviceLocale()` bị xoá, `expo-localization` không còn được dùng ở đâu (dependency vẫn giữ trong `package.json`). Cập nhật cột File của UI-IT khi `US-6.1-TC` approve.

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-6.1-SPEC | AI (approve flow) |
| 2026-07-26 | 1.1 | Điền Frontend Code Trace + FE-UT (N/A theo ADR-009) sau khi approve US-6.1-FE | AI (approve flow) |
| 2026-07-26 | 1.2 | Bỏ `detectDeviceLocale` khỏi State / Hooks sau quyết định A3-2 (ngôn ngữ mặc định = tiếng Việt cố định, spec §10 v1.1) | Human decision (ghi nhận bởi AI) |
