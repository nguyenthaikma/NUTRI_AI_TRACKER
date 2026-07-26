# CR-001-FE Output

> **Task**: CR-001-FE | **Type**: FE | **Mode**: AI | **Reviewer**: TechLead
> **Date**: 2026-07-26 | **Agent**: `frontend-developer` | **Skill**: `implement-cr`
> **Checklist**: `docs/tasks/changes/CR-impl/CR-001-FE-checklist.md` — 7/7 ✅ done, 0 skipped
> **CR-SPEC**: `docs/tasks/changes/CR-spec/CR-001-SPEC.md` (v1.1)

## 1. Kết quả

Hai error contract song song đã gộp về một. `frontend/src/features/meals/errors.ts` bị xoá; MEAL-001/002/003 chuyển vào `frontend/src/lib/errors.ts`; tri thức "mã lỗi nào cần mở Settings" từ **3 bản sao** rút về **1 thuộc tính khai báo** `RecoveryAction` khớp `error-catalog.md` mục 4.1.

Hành vi người dùng **không đổi** — đây là refactor thuần. Chi tiết ở mục 5.

## 2. AI Confidence

| Change Group | Confidence | Lý do |
| --- | --- | --- |
| D1 — gộp contract, xoá contract B | 95% | `tsc --noEmit` sạch là bằng chứng mạnh: xoá contract B làm vỡ compile ở bất kỳ chỗ nào còn sót. Grep 6 symbol cũ = 0 hit |
| D2 — khóa i18n `errors.<CODE>` | 95% | Kiểm chứng bằng script: 10/10 code có khóa ở **cả** 2 locale, 0 orphan, cấu trúc khóa 2 file giống hệt nhau, message giữ nguyên từng chữ |
| D3 — `RecoveryAction` | 90% | Map `Record<AppErrorCode, RecoveryAction>` toàn phần — đã chứng minh guard hoạt động thật (thêm code giả → build fail). Trừ điểm vì chưa chạy trên device |
| D4 — xoá `meal.errors.unknown` | 95% | Namespace `meal.errors` biến mất khỏi cả 2 locale; `SYS-001` còn đúng 1 khóa |
| **Tổng** | **88%** | Rủi ro còn lại tập trung ở verification trên thiết bị thật, không ở tính đúng của refactor |

## 3. Verification — output thật

Orchestrator chạy lại độc lập toàn bộ, không dựa vào báo cáo của agent.

```text
$ npx tsc --noEmit
tsc exit: 0

$ grep -rn "MealCaptureError\|MEAL_ERROR_CODES\|toMealCaptureError\|getMealErrorMessageKey\|isPermissionError\|meal\.errors\." src/ app/
grep exit: 1   (không match — đúng như mong đợi)

$ ls src/features/meals/errors.ts
ls: src/features/meals/errors.ts: No such file or directory
```

Kiểm tra tính toàn phần của khóa i18n:

```text
ERROR_CODES in code: 10 ['MEAL-001','MEAL-002','MEAL-003','MEAL-004','MEAL-005',
                         'SETTINGS-001','SETTINGS-002','SYS-001','VAL-001','VAL-002']
vi.json: errors keys=10 missing=[] orphan=[] meal.errors=False common.openSettings='Mở Cài đặt'
en.json: errors keys=10 missing=[] orphan=[] meal.errors=False common.openSettings='Open Settings'
key structure identical: True | only-vi: [] | only-en: []
```

Guard toàn phần được chứng minh là **thật**, không phải chỉ khai báo — agent tạm thêm 1 code giả vào `ERROR_CODES`:

```text
src/lib/errors.ts(58,7): error TS2741: Property '"SYS-999"' is missing in type
'{...}' but required in type 'Record<AppErrorCode, RecoveryAction>'.
```

Lint/format: `npm run lint` sạch; `npm run format:check` → `All matched files use Prettier code style!`

### Scope check

`git status frontend/` so với snapshot đầu phiên: 4 file **mới** thay đổi — đúng 4 item của checklist chưa dirty từ trước (`errors.ts` deleted, `MealRepository.ts`, `LogMealHomeScreen.tsx`, `VoiceRecordingScreen.tsx`). 3 item còn lại (`lib/errors.ts`, `vi.json`, `en.json`) đã dirty sẵn từ US-6.2. **Không có file nào ngoài checklist bị chạm.**

## 4. Compliance Gate Results

Phase 9 (`frontend-feature`), scope giới hạn trong 7 file của checklist.

```text
=== 9f-1 console.* in touched files ===        (no output — clean)
=== 9f-3 Screen/Store → Data Source (ADR-004) === (no output — clean)
=== 9f-4 register() ===                         (no output — clean; no forms in scope)
=== 9f-5 component reachability ===
app/index.tsx:1:import { LogMealHomeScreen } from '@/features/meals/screens/LogMealHomeScreen';
app/index.tsx:5:  return <LogMealHomeScreen />;
app/log-meal/voice.tsx:1:import { VoiceRecordingScreen } from '@/features/meals/screens/VoiceRecordingScreen';
app/log-meal/voice.tsx:4:  return <VoiceRecordingScreen />;
```

| Check | Kết quả |
| --- | --- |
| 9a UI Rules | ✅ CR-SPEC mục 10: action "Mở Cài đặt" hiện ⟺ code có `OPEN_OS_SETTINGS`. Cùng một biểu thức ở cả 2 Snackbar. AC-4/AC-5 (US-1.1) và AC-3 (US-1.2) nay đi qua cùng một bảng |
| 9b Data completeness | ✅ 10/10 code có `RecoveryAction` và có khóa i18n ở 2 locale (evidence mục 3). Không có domain model trong scope |
| 9c Form rules | ➖ N/A — không có form trong 7 file (9f-4 sạch) |
| 9d Layout & interaction | ✅ Không đổi layout. `action.onPress` vẫn gọi `Linking.openSettings()` ở cả 2 màn |
| 9e Common mistakes | ✅ i18n: 0 chuỗi hardcode; Navigation: 2 screen vẫn được route import (9f-5); Repository: screen không gọi thẳng Data Source (9f-3) |
| 9f Automated scan | ✅ Output paste ở trên. 9f-2 (non-ASCII) có hit nhưng toàn bộ là `—`/`→`/`§` trong comment tiếng Anh — không phải chuỗi user-facing |

## 5. Vì sao đây là refactor không đổi hành vi

Điểm cần soi kỹ nhất khi review: điều kiện hiện nút "Mở Cài đặt" đã **rộng ra** (từ "đúng 2 code" / "đúng 1 code" thành "mọi code có `OPEN_OS_SETTINGS`", tức MEAL-001/002/**004**). Kiểm tra từng màn hình:

| Màn hình | Code có thể xuất hiện | Trước CR | Sau CR | Khác? |
| --- | --- | --- | --- | --- |
| `LogMealHomeScreen` (SCR_MEAL_001) | MEAL-001, MEAL-002, MEAL-003, SYS-001 — nguồn là `captureMealImage` | `isPermissionError` → MEAL-001, MEAL-002 | `OPEN_OS_SETTINGS` → MEAL-001, MEAL-002 | Không |
| `VoiceRecordingScreen` (SCR_MEAL_002) | MEAL-004, MEAL-005, SYS-001 — nguồn là `useVoiceRecorder` | `=== MEAL-004` | `OPEN_OS_SETTINGS` → MEAL-004 | Không |

MEAL-004 không thể phát sinh ở màn ảnh, MEAL-001/002 không thể phát sinh ở màn thu âm — nên tập code hiển thị nút ở mỗi màn giữ nguyên. Điều thay đổi là **nguồn của tri thức**, không phải kết quả.

## 6. Gaps / Cần reviewer confirm

### Gap 1 — `AppError` không mang `cause`, MEAL-003 mất chuỗi nguyên nhân

`MealCaptureError(code, cause)` cũ nhận `cause`; `AppError(code, message?: string)` thì không. Agent đã thử mở rộng constructor sang `ErrorOptions` rồi **revert**, vì `AudioRecordingDataSource.ts` và 3 repository đang truyền `message` dạng string — mà `AudioRecordingDataSource.ts` nằm trong Scope Guard.

Giải pháp tạm: giữ chẩn đoán dưới dạng internal message —
`new AppError(ERROR_CODES.IMAGE_COMPRESSION_FAILED, error instanceof Error ? error.message : String(error))`.

Mất mát thực tế: stack trace của lỗi gốc (chỉ còn message string). Không ảnh hưởng người dùng (`message` là internal, UI đọc `code`). **Cần TechLead quyết**: chấp nhận, hay mở CR riêng để thêm `cause` cho toàn bộ call site.

### Gap 2 — Hai import `Linking` khác nhau

`LogMealHomeScreen` dùng `Linking` của `react-native`; `VoiceRecordingScreen` dùng `expo-linking`. Cả hai đều có `openSettings()` và **đều có trước CR này**. Không nằm trong checklist nên agent không tự ý đồng bộ. Đề xuất: log thành việc riêng, không nhét vào CR-001.

### Gap 3 — Chưa verify trên thiết bị thật

Không chạy app, không simulator, không đi lại AC bằng tay. `tsc` + kiểm tra khóa i18n phủ được rủi ro cơ học, nhưng **chưa ai xác nhận trên device** rằng nút "Mở Cài đặt" vẫn hiện và vẫn mở đúng Settings cho MEAL-001/002/004, và 3 message MEAL-00X vừa đổi khóa hiển thị ra chữ chứ không phải raw key. Đây là rủi ro tồn dư lớn nhất của task — cần một lượt manual trên iOS + Android trước khi rời review. Dự án không có automated test theo ADR-009 nên không có lưới an toàn nào khác.

## 7. Files Changed

| # | File | Change |
| --- | --- | --- |
| 1 | `frontend/src/lib/errors.ts` | +MEAL-001/002/003 vào `ERROR_CODES`; +`RECOVERY_ACTIONS`, type `RecoveryAction`, map toàn phần `RECOVERY_ACTION_BY_CODE`, `recoveryActionFor()` |
| 2 | `frontend/src/features/meals/errors.ts` | **Deleted** |
| 3 | `frontend/src/features/meals/repositories/MealRepository.ts` | 3 × `throw MealCaptureError` → `throw AppError`; JSDoc `@throws` |
| 4 | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` | `toAppErrorCode` / `errorMessageKey` / `recoveryActionFor`; nhãn `common.openSettings` |
| 5 | `frontend/src/features/meals/screens/VoiceRecordingScreen.tsx` | Bỏ hardcode `=== MEAL-004` → `recoveryActionFor`; nhãn `common.openSettings` |
| 6 | `frontend/src/i18n/locales/vi.json` | +`errors.MEAL-001/002/003`, +`common.openSettings`; −namespace `meal.errors` (5 khóa) |
| 7 | `frontend/src/i18n/locales/en.json` | Như trên, văn bản tiếng Anh giữ nguyên |

## 8. Thiết kế API `RecoveryAction` — để reviewer đối chiếu

```ts
export const RECOVERY_ACTIONS = { OPEN_OS_SETTINGS: 'OPEN_OS_SETTINGS', NONE: 'NONE' } as const;
export type RecoveryAction = (typeof RECOVERY_ACTIONS)[keyof typeof RECOVERY_ACTIONS];
const RECOVERY_ACTION_BY_CODE: Record<AppErrorCode, RecoveryAction> = { /* 10 entries */ };
export function recoveryActionFor(code: AppErrorCode): RecoveryAction;
```

Hai lựa chọn có chủ đích:

- **Không** thêm helper boolean kiểu `opensOsSettings(code)` — đó chính là hình dạng `isPermissionError()` mà D3 sinh ra để loại bỏ. Màn hình đọc thuộc tính khai báo, không gọi bộ phân loại.
- Map để **private**, expose qua hàm (đặt tên đối xứng với `errorMessageKey`) → bảng không bị mutate từ ngoài.

Const-object + union thay vì `enum` để khớp idiom sẵn có của `ERROR_CODES` và thoả `erasableSyntaxOnly`.
