# CR-001-FE Implementation Checklist

> **CR**: CR-001 | **Task**: CR-001-FE | **Date**: 2026-07-26
> **CR-SPEC**: `docs/tasks/changes/CR-spec/CR-001-SPEC.md`
> **Scope constraint**: Chỉ implement các items trong checklist này. KHÔNG touch files không có trong danh sách.

## Checklist

| # | File | Layer | Change Type | Delta Reference | Status |
| --- | --- | --- | --- | --- | --- |
| 1 | `frontend/src/lib/errors.ts` | Error contract (đích) | Update | D1: thêm `CAMERA_PERMISSION_DENIED: 'MEAL-001'`, `PHOTO_LIBRARY_PERMISSION_DENIED: 'MEAL-002'`, `IMAGE_COMPRESSION_FAILED: 'MEAL-003'` vào `ERROR_CODES`. D3: thêm `RecoveryAction` (`OPEN_OS_SETTINGS` \| `NONE`) + lookup toàn phần cho 10 code (`error-catalog.md` mục 4.1) | ✅ done |
| 2 | `frontend/src/features/meals/errors.ts` | Error contract (nguồn) | Delete | D1: xoá cả file — `MealCaptureError`, `MEAL_ERROR_CODES`, `toMealCaptureError`, `getMealErrorMessageKey`, `isPermissionError` | ✅ done |
| 3 | `frontend/src/features/meals/repositories/MealRepository.ts` | Repository | Update | D1: 3 chỗ `throw new MealCaptureError(...)` → `throw new AppError(ERROR_CODES...)`; sửa JSDoc `@throws` | ✅ done |
| 4 | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` | Screen (SCR_MEAL_001) | Update | D1: `toMealCaptureError`→`toAppErrorCode`, `getMealErrorMessageKey`→`errorMessageKey`, `MealErrorCode`→`AppErrorCode`. D3: `isPermissionError(code)` → check `RecoveryAction`. D2: nhãn `meal.errors.openSettings`→`common.openSettings` | ✅ done |
| 5 | `frontend/src/features/meals/screens/VoiceRecordingScreen.tsx` | Screen (SCR_MEAL_002) | Update | D3: bỏ hardcode `errorCode === ERROR_CODES.MICROPHONE_PERMISSION_DENIED` (dòng 71) → check `RecoveryAction`. D2: nhãn `meal.errors.openSettings`→`common.openSettings`. **Consumer thứ 3 — không có trong CR-001 mục 1**, xem Ghi chú phạm vi | ✅ done |
| 6 | `frontend/src/i18n/locales/vi.json` | i18n | Update | D2: thêm `errors.MEAL-001/002/003`; chuyển `meal.errors.openSettings`→`common.openSettings`; xoá `meal.errors.*` (4 message key) + namespace rỗng. D4: xoá `meal.errors.unknown` | ✅ done |
| 7 | `frontend/src/i18n/locales/en.json` | i18n | Update | D2 + D4: như item 6, giữ nguyên văn bản tiếng Anh hiện có | ✅ done |

## Change Type Legend

- **Update**: Sửa logic/code hiện có
- **Add**: Thêm code mới vào file đã tồn tại
- **New**: Tạo file mới
- **Delete**: Xóa code/file

## Ghi chú phạm vi — vì sao có 3 consumer, không phải 2

`CR-001.md` mục 1 liệt kê **2 consumer** của contract B (`MealRepository.ts`, `LogMealHomeScreen.tsx`)
— đúng, nhưng chỉ đúng cho `instanceof MealCaptureError`. Hai delta khác của CR chạm thêm một file:

- **D2** chuyển `meal.errors.openSettings` → `common.openSettings`. Khóa này có **2** nơi gọi:
  `LogMealHomeScreen.tsx:89` và `VoiceRecordingScreen.tsx:73`.
- **D3** thay tri thức "mã lỗi nào cần mở Settings" bằng thuộc tính khai báo. Tri thức này hiện có
  **3** bản sao: cột `UIBehavior` trong catalog, `isPermissionError()` trong contract B, và điều kiện
  hardcode `errorCode === ERROR_CODES.MICROPHONE_PERMISSION_DENIED` tại `VoiceRecordingScreen.tsx:71`.

Nếu bỏ `VoiceRecordingScreen.tsx` khỏi scope: build vỡ ở nhãn i18n đã bị xoá, và D3 chỉ hoàn thành 2/3
— đúng loại nợ mà CR-001 được tạo ra để xử lý.

## Scope Guard

Các file dùng contract A nhưng **KHÔNG** bị delta nào của CR-001 chạm tới — đừng touch:

```text
frontend/src/features/meals/screens/TextMealInputScreen.tsx
frontend/src/features/meals/repositories/MealTextCaptureRepository.ts
frontend/src/features/meals/hooks/useVoiceRecorder.ts
frontend/src/features/meals/hooks/useCaptureMealImage.ts
frontend/src/features/meals/schemas.ts
frontend/src/features/meals/constants.ts
frontend/src/features/meals/store.ts
frontend/src/features/meals/types.ts
frontend/src/features/meals/components/*        (4 component)
frontend/src/features/settings/**               (US-6.1, US-6.2 — VAL-002, SETTINGS-001/002)
frontend/src/data/datasources/AudioRecordingDataSource.ts
frontend/src/data/datasources/ImagePickerDataSource.ts
frontend/src/data/datasources/ImageFileDataSource.ts
```

Lý do: các file này dùng `errors.<CODE>` (khóa không đổi) và không tham chiếu contract B, không dùng
`meal.errors.*`, không hardcode logic permission.

Ngoài ra **không** sửa: `docs/common/error-catalog.md` (đã xong ở bước approve OQ-1),
`docs/spec/US-spec/*` (đã xong ở `CR-001-SPEC`), `package.json` (không thêm dependency).

## Completion Criteria

- [x] Tất cả items trạng thái `✅ done` hoặc `❌ skipped (reason)`
- [x] Không có file ngoài checklist bị modify
- [x] `npx tsc --noEmit` sạch — đây là verification chính: xoá contract B làm vỡ compile ở mọi chỗ còn sót
- [x] Grep xác nhận 0 hit còn lại: `MealCaptureError`, `MEAL_ERROR_CODES`, `toMealCaptureError`, `getMealErrorMessageKey`, `isPermissionError`, `meal.errors.`
- [x] Mọi code trong `ERROR_CODES` có đúng 1 khóa i18n `errors.<CODE>` ở **cả** `vi.json` và `en.json`
- [x] Compliance Gate passed (FE — Phase 9 của skill `frontend-feature`)

## Implementation Summary

- **Completed**: 7 items ✅
- **Skipped**: 0 items
- **Compliance Gate**: ✅ Passed (evidence trong output file mục 4)
- **Verification**: `tsc --noEmit` exit 0; grep 6 symbol cũ = 0 hit; 10/10 code có khóa i18n ở 2 locale; scope check `git status` = không có file ngoài checklist
- **Chưa verify**: hành vi trên thiết bị thật (Gap 3 trong output file)
- **Completed date**: 2026-07-26
