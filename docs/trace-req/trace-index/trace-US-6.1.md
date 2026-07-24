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
| SCR_SETTINGS_001 | TODO | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-6.1 đã có US-spec (`docs/spec/US-spec/US-6.1_spec.md`, approved 2026-07-25). Chưa có code (FE task đang `🚫 blocked` chờ `FOUND-RN-SETUP`) và chưa có test case (`TC` task chưa chạy). Cập nhật tiếp khi `FE`/`TC` tasks approve.

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-6.1-SPEC | AI (approve flow) |
