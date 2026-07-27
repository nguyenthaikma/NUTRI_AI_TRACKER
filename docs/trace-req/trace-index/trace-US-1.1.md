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
| Expo Router screen | `/` | `frontend/app/index.tsx` |

### Components

| Component | File |
| :--- | :--- |
| `LogMealHomeScreen` (SCR_MEAL_001) | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` |
| `MealInputMethodActions` (4 entry action theo spec §8.5) | `frontend/src/features/meals/components/MealInputMethodActions.tsx` |
| `PendingCapturePreview` (ảnh đã nén, chờ US-2.1) | `frontend/src/features/meals/screens/components/PendingCapturePreview.tsx` |

### FE Services / API Clients

| Purpose | File | Function |
| :--- | :--- | :--- |
| Chụp/chọn ảnh + nén (ADR-004 — seam duy nhất tới Data Source) | `frontend/src/features/meals/repositories/MealRepository.ts` | `captureMealImage` |
| Camera / photo library + permission | `frontend/src/data/datasources/ImagePickerDataSource.ts` | `requestCameraPermission`, `requestMediaLibraryPermission`, `launchCamera`, `launchMediaLibrary` |
| Nén ảnh (BR-US1.1-1) | `frontend/src/data/datasources/ImageFileDataSource.ts` | `compressImage` |

### State / Hooks

| Type | File | Symbol |
| :--- | :--- | :--- |
| TanStack Query — mutation | `frontend/src/features/meals/hooks/useCaptureMealImage.ts` | `useCaptureMealImage` |
| Zustand store (draft in-memory, BR-US1.1-3) | `frontend/src/features/meals/store.ts` | `useMealStore.pendingImage` |
| Types | `frontend/src/features/meals/types.ts` | `MealImageSource`, `CapturedMealImage` |
| Error codes (catalog dùng chung — sau CR-001) | `frontend/src/lib/errors.ts` | `AppError`, `toAppErrorCode`, `errorMessageKey`, `recoveryActionFor`; MEAL-001/002/003 |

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
| SCR_MEAL_001 | TODO (chờ `US-1.1-TC` — 🆕 new sau khi FE approve 2026-07-26) | — | — |

### End-to-End Tests (E2E)

| Scenario | Tool | Test Case ID | Flow | AC |
| :--- | :--- | :--- | :--- | :--- |
| — | — | — | — | — |

## Trace Summary

US-1.1 đã có US-spec (approved 2026-07-25) và FE code (approved 2026-07-26). Còn thiếu: test case (`US-1.1-TC` đã unblock, `🆕 new`) và thực thi manual IT. ⚠️ Manual verification của FE task chỉ đóng được phần render tĩnh — **6/6 AC tương tác (camera, thư viện ảnh, hủy, 2 permission denied, nén lỗi) chưa chạy trên device thật**, xem `US-1.1-FE-output.md` §5.2. Đây là US có độ phủ verification thấp nhất sprint vì phụ thuộc quyền thiết bị. Cập nhật cột File của UI-IT khi `US-1.1-TC` approve. ✅ CR-001 đã đóng (2026-07-27): `frontend/src/features/meals/errors.ts` **đã bị xoá**, MEAL-001/002/003 nay nằm ở `frontend/src/lib/errors.ts` — Frontend Code Trace ở trên đã phản ánh contract sau khi gộp. Điều kiện hiện nút "Mở Cài đặt" của AC-4/AC-5 nay đọc từ thuộc tính khai báo `recoveryActionFor(code) === 'OPEN_OS_SETTINGS'` thay vì `isPermissionError()`; hành vi người dùng không đổi (xem `CR-001-FE-output.md` §5). ⚠️ Refactor này **chưa verify trên device** — TechLead chấp nhận rủi ro khi approve (CR-001 mục 6, Gap 3).

## Change Log

| Date | Version | Description | Author |
| :--- | :--- | :--- | :--- |
| 2026-07-25 | 1.0 | Khởi tạo trace index sau khi approve US-1.1-SPEC | AI (approve flow) |
| 2026-07-26 | 1.1 | Điền Frontend Code Trace + FE-UT (N/A theo ADR-009) sau khi approve US-1.1-FE | AI (approve flow) |
| 2026-07-26 | 1.2 | CR-001-SPEC approved: spec thêm BR-US1.1-4/5 và cập nhật nội dung AC-4, AC-5 (affordance "Mở Cài đặt" theo `RecoveryAction`). **Không** đổi AC ID nào và không đổi Screen → 2 section do task type SPEC sở hữu (Acceptance Criteria, UI Trace) giữ nguyên. Dòng Error codes ở Frontend Code Trace sẽ đổi khi approve `CR-001-FE` | AI (approve flow) |
| 2026-07-27 | 1.3 | `CR-001-FE` approved: dòng Error codes ở Frontend Code Trace chuyển từ `features/meals/errors.ts` (đã xoá) sang `lib/errors.ts` + 4 symbol thực tế. Cập nhật Trace Summary. Không đổi AC, UI Trace, DB, Test Trace | AI (approve flow) |
