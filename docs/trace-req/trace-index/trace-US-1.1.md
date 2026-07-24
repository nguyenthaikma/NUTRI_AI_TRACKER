# Trace Index – US-1.1

## Requirement Information

| ReqID | Name | Type | Parent Requirement | Specification |
| :--- | :--- | :--- | :--- | :--- |
| US-1.1 | Log bữa ăn bằng ảnh | Functional | FR1 | [US-1.1_spec.md](../../spec/US-spec/US-1.1_spec.md) |

## Acceptance Criteria

| AC ID | Description |
| :--- | :--- |
| AC-1 | Chụp ảnh trực tiếp |
| AC-2 | Tải ảnh từ thư viện |
| AC-3 | Hủy thao tác chọn ảnh |
| AC-4 | Từ chối quyền truy cập Camera |
| AC-5 | Từ chối quyền truy cập Thư viện ảnh |
| AC-6 | Nén ảnh thất bại |

## UI Trace

| Screen | Flow |
| :--- | :--- |
| SCR_MEAL_001 (LogMealHome) | Chụp ảnh hoặc chọn ảnh từ thư viện → nén ảnh → chuyển sang xử lý AI (US-2.1) |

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
| N/A — US không ghi dữ liệu xuống DB (ảnh chỉ là input tạm thời, xem US-1.1_spec.md §2 BR-US1.1-3) | — | — |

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
| SCR_MEAL_001 | TODO | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-1.1 đã có US-spec (`docs/spec/US-spec/US-1.1_spec.md`, approved 2026-07-25). Chưa có code (FE task đang `🚫 blocked` chờ `FOUND-RN-SETUP`) và chưa có test case (`TC` task chưa chạy). Cập nhật tiếp khi `FE`/`TC` tasks approve.

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-1.1-SPEC | AI (approve flow) |
