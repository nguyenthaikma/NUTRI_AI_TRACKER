# Trace Index – US-1.2

## Requirement Information

| ReqID | Name | Type | Parent Requirement | Specification |
| :--- | :--- | :--- | :--- | :--- |
| US-1.2 | Log bữa ăn bằng giọng nói | Functional | FR1 | [US-1.2_spec.md](../../spec/US-spec/US-1.2_spec.md) |

## Acceptance Criteria

| AC ID | Description |
| :--- | :--- |
| AC-1 | Thu âm và gửi mô tả |
| AC-2 | Hủy thu âm giữa chừng |
| AC-3 | Từ chối quyền truy cập Microphone |
| AC-4 | Lỗi hệ thống giữa lúc thu âm |

## UI Trace

| Screen | Flow |
| :--- | :--- |
| SCR_MEAL_001 (LogMealHome) | Chọn phương thức "Giọng nói" → chuyển sang SCR_MEAL_002 |
| SCR_MEAL_002 (VoiceRecording) | Thu âm mô tả bữa ăn → kết thúc/hủy → chuyển sang xử lý AI (US-2.1) |

## Frontend Code Trace

### Pages / Routes

| Type | Path | File |
| :--- | :--- | :--- |
| Expo Router screen | `/log-meal/voice` | `frontend/app/log-meal/voice.tsx` |
| Expo Router screen (entry point) | `/` | `frontend/app/index.tsx` |

### Components

| Component | File |
| :--- | :--- |
| `VoiceRecordingScreen` (SCR_MEAL_002) | `frontend/src/features/meals/screens/VoiceRecordingScreen.tsx` |
| `RecordingIndicator` (trạng thái + timer `mm:ss`) | `frontend/src/features/meals/components/RecordingIndicator.tsx` |
| `VoiceRecordingControls` (nút Bắt đầu / Kết thúc / Hủy) | `frontend/src/features/meals/components/VoiceRecordingControls.tsx` |
| `LogMealHomeScreen` (SCR_MEAL_001 — voice entry point) | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` |

### FE Services / API Clients

| Purpose | File | Function |
| :--- | :--- | :--- |
| Thu âm mô tả bữa ăn — hiện thực participant `MealVoiceCaptureService` (spec §3), seam duy nhất tới Data Source (ADR-004) | `frontend/src/features/meals/repositories/MealVoiceCaptureRepository.ts` | start / finish / cancel recording |
| Microphone qua `expo-av` + xoá file tạm khi hủy | `frontend/src/data/datasources/AudioRecordingDataSource.ts` | request permission, start, stop, cancel |

### State / Hooks

| Type | File | Symbol |
| :--- | :--- | :--- |
| TanStack Query — 3 mutation + duration + cleanup | `frontend/src/features/meals/hooks/useVoiceRecorder.ts` | `useVoiceRecorder` |
| Zustand store (draft in-memory, BR-US1.2-2) | `frontend/src/features/meals/store.ts` | `useMealStore` — voice draft |
| Types | `frontend/src/features/meals/types.ts` | `RECORDING_STATUS`, `VoiceRecordingDraft` |
| Constants | `frontend/src/features/meals/constants.ts` | `MIN_RECORDING_DURATION_MS` (1s — chốt ở spec §10 v1.1) |
| Util | `frontend/src/lib/duration.ts` | format `mm:ss` |
| Error codes (catalog dùng chung — contract đích của CR-001) | `frontend/src/lib/errors.ts` | `AppError`, `toAppErrorCode`, `errorMessageKey`, `recoveryActionFor`; MEAL-004, MEAL-005, SYS-001 |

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
| N/A — US không ghi dữ liệu xuống DB (bản ghi âm chỉ là input tạm thời, xem US-1.2_spec.md §2 BR-US1.2-2) | — | — |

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
| SCR_MEAL_002 | TODO (chờ `US-1.2-TC` — 🆕 new sau khi FE approve 2026-07-26) | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-1.2 đã có US-spec (approved 2026-07-25) và FE code (approved 2026-07-26). Còn thiếu: test case (`US-1.2-TC` đã unblock, `🆕 new`) và thực thi manual IT trên thiết bị thật (toàn bộ 4 AC chưa verify trên device — cần microphone thật, xem `US-1.2-FE-output.md`). Code ↔ spec đã đồng bộ: ngưỡng `MIN_RECORDING_DURATION_MS = 1s` và việc **không** có giới hạn thời lượng tối đa đều đã được ghi vào spec §10 v1.1 (chốt 2026-07-26), nên `US-1.2-TC` thiết kế test case bám thẳng spec được. Cập nhật cột File của UI-IT khi `US-1.2-TC` approve. ✅ CR-001 đã đóng (2026-07-27): affordance "Mở Cài đặt" của MEAL-004 trong `VoiceRecordingScreen.tsx` đã bỏ điều kiện hardcode `errorCode === MICROPHONE_PERMISSION_DENIED`, nay đọc thuộc tính khai báo `recoveryActionFor(code) === 'OPEN_OS_SETTINGS'`, nhãn chuyển sang `common.openSettings`. Hành vi người dùng thấy không đổi → AC-3 vẫn verify được như thiết kế. ⚠️ Refactor này **chưa verify trên device** — TechLead chấp nhận rủi ro khi approve (CR-001 mục 6, Gap 3). Ghi chú thêm: lệch 2 nguồn `Linking` giữa SCR_MEAL_001 và SCR_MEAL_002 **đã đóng** cùng ngày — cả 2 màn nay dùng `expo-linking`, cưỡng chế bằng `no-restricted-imports` (xem `.claude/rules/content-conventions.md` §One module, one source).

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-1.2-SPEC | AI (approve flow) |
| 2026-07-26 | 1.1 | Điền Frontend Code Trace + FE-UT (N/A theo ADR-009) sau khi approve US-1.2-FE | AI (approve flow) |
| 2026-07-26 | 1.2 | Cập nhật ghi chú `MIN_RECORDING_DURATION_MS` sau quyết định A3-1: ngưỡng 1s đã được ghi vào spec §10 v1.1, không còn là giả định | Human decision (ghi nhận bởi AI) |
| 2026-07-26 | 1.3 | CR-001-SPEC approved: spec thêm BR-US1.2-3/4 và cập nhật nội dung AC-3 (affordance "Mở Cài đặt" cho MEAL-004 theo `RecoveryAction`). **Không** đổi AC ID nào và không đổi Screen → 2 section do task type SPEC sở hữu giữ nguyên | AI (approve flow) |
| 2026-07-27 | 1.4 | `CR-001-FE` approved: bổ sung 4 symbol thực tế của contract đích vào dòng Error codes (`lib/errors.ts` nay chứa cả MEAL-001/002/003 sau khi gộp). Cập nhật Trace Summary + ghi nhận gap `Linking` chưa đồng bộ. Không đổi AC, UI Trace, DB, Test Trace | AI (approve flow) |
