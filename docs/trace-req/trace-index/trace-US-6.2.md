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
| — | — | TODO |

### Components

| Component | File |
| :--- | :--- |
| — | TODO |

### FE Services / API Clients

| Purpose | File | Function |
| :--- | :--- | :--- |
| — | TODO | — |

### State / Hooks

| Type | File | Symbol |
| :--- | :--- | :--- |
| — | TODO | — |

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
| TODO (`DailyGoalService`, xem US-6.2_spec.md §3) | — |

### Repository / Data Access

| File | Symbol |
| :--- | :--- |
| TODO | — |

## Database Trace

| Table | Fields | Index |
| :--- | :--- | :--- |
| `daily_goals` | `id`, `calories`, `protein`, `fat`, `carbs`, `created_at`, `updated_at` | — (single-row table, không cần index — xem `schema.md`) |

## Test Trace

### Frontend Unit Tests (FE-UT)

| Layer | File | Test Case ID | Scope |
| :--- | :--- | :--- | :--- |
| — | TODO | — | — |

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
| SCR_SETTINGS_002 | TODO | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-6.2 đã có US-spec (`docs/spec/US-spec/US-6.2_spec.md`, approved 2026-07-25). Chưa có code (FE task đang `🚫 blocked` chờ `FOUND-RN-SETUP`) và chưa có test case (`TC` task chưa chạy). Đây là US duy nhất trong sprint có ghi dữ liệu xuống DB thật (`daily_goals`) — ưu tiên review kỹ Database Trace khi FE code được implement. Cập nhật tiếp khi `FE`/`TC` tasks approve.

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-6.2-SPEC | AI (approve flow) |
