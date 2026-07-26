# US-1.1-FE — Frontend Implementation Output

> **Task**: US-1.1-FE | **Sprint**: 1 | **Agent**: frontend-developer (skill `frontend-feature`)
> **Date**: 2026-07-26 | **Spec**: `docs/spec/US-spec/US-1.1_spec.md`
> **Reviewer**: TechLead

## 1. Scope Implemented

Màn hình `SCR_MEAL_001` (LogMealHome) — entry point ghi nhận bữa ăn bằng ảnh: chụp ảnh / chọn ảnh từ thư viện, nén ảnh (BR-US1.1-1), chuyển ảnh đã nén sang điểm bàn giao cho US-2.1. Không ghi dữ liệu xuống DB (BR-US1.1-3).

## 2. Files Changed

### New files

| File | Layer | Purpose |
| --- | --- | --- |
| `frontend/src/data/datasources/ImagePickerDataSource.ts` | Data Source | Camera / photo library + permission request qua `expo-image-picker` |
| `frontend/src/features/meals/types.ts` | Types | `MealImageSource`, `CapturedMealImage` |
| `frontend/src/features/meals/errors.ts` | Types | Error code MEAL-001/002/003/SYS-001 + map code → i18n key |
| `frontend/src/features/meals/repositories/MealRepository.ts` | Repository | `captureMealImage(source)` — compose picker + compression (ADR-004) |
| `frontend/src/features/meals/store.ts` | Store | `useMealStore` — giữ `pendingImage` in-memory (SAD §6.1 `MealStore`) |
| `frontend/src/features/meals/hooks/useCaptureMealImage.ts` | Hook | `useMutation` wrap Repository call |
| `frontend/src/features/meals/components/MealInputMethodActions.tsx` | Component | 4 entry action theo spec §8.5 |
| `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` | Screen | `SCR_MEAL_001` — loading, error Snackbar, compose |
| `frontend/src/features/meals/screens/components/PendingCapturePreview.tsx` | Component | Hiển thị ảnh đã nén ở trạng thái chờ US-2.1 |

### Modified files

| File | Change |
| --- | --- |
| `frontend/src/data/datasources/ImageFileDataSource.ts` | Thêm `compressImage()` qua `expo-image-manipulator` (BR1.1) |
| `frontend/app/index.tsx` | Route mỏng render `LogMealHomeScreen` (thay placeholder scaffold) |
| `frontend/app.json` | Thêm plugin `expo-image-picker` + permission string iOS/Android |
| `frontend/src/i18n/locales/vi.json`, `en.json` | Thêm namespace `meal.*` (20 key mới, parity 31/31) |
| `frontend/package.json`, `pnpm-lock.yaml` | Thêm `expo-image` `~2.0.7` (hiển thị ảnh — bắt buộc theo `common-mistakes-frontend.md`) |
| `frontend/tsconfig.json` | Chỉ format lại bằng Prettier — file này fail `format:check` từ trước task này (di sản `FOUND-RN-SETUP`), không đổi nội dung config |

## 3. AC → Implementation Mapping

| AC | Implementation |
| --- | --- |
| AC-1 Chụp ảnh | `MealRepository.captureMealImage('camera')` → `imagePickerDataSource.launchCamera()` → `imageFileDataSource.compressImage()` |
| AC-2 Chọn từ thư viện | `MealRepository.captureMealImage('library')` → `launchMediaLibrary()` → `compressImage()` |
| AC-3 Hủy thao tác | Picker trả `canceled` → `PickedImage = null` → Repository trả `null` → hook không set `pendingImage`, không hiện lỗi |
| AC-4 Từ chối quyền Camera | `requestCameraPermission()` false → throw `MealCaptureError('MEAL-001')` → Snackbar + action "Mở Cài đặt" |
| AC-5 Từ chối quyền Thư viện ảnh | `requestMediaLibraryPermission()` false → throw `MealCaptureError('MEAL-002')` → Snackbar + action "Mở Cài đặt" |
| AC-6 Nén ảnh thất bại | `compressImage()` throw → catch → `MealCaptureError('MEAL-003')` → Snackbar, ở lại `SCR_MEAL_001` |

## 4. Spec Gaps & Decisions Needed From Reviewer

Ba điểm phải suy luận vì spec không định nghĩa — cần reviewer xác nhận hoặc bác bỏ.

### 4.1 Điểm bàn giao sang US-2.1 chưa tồn tại

Spec Main Flow bước 5 kết thúc bằng "chuyển ảnh đã nén sang luồng xử lý AI (US-2.1)", nhưng US-2.1 đang `🚫 blocked`, chưa có màn hình `SCR_AI_001` để điều hướng tới.

**Đã làm**: ảnh nén được đưa vào `useMealStore.pendingImage` (in-memory, đúng SAD §6.1) và màn hình hiển thị card `PendingCapturePreview` — ảnh + nguồn ảnh + dòng chữ nói rõ bước AI sẽ có ở bản cập nhật sau và bữa ăn chưa được lưu. Khi US-2.1 vào sprint, thay card này bằng `router.push()` sang `SCR_AI_001` và đọc `pendingImage` ở đó.

**Cần xác nhận**: card tạm này có chấp nhận được cho bản Sprint 1 không, hay muốn bỏ hẳn UI phản hồi và chỉ giữ store?

### 4.2 Tham số nén ảnh chưa có ngưỡng chính thức

PRD BR1.1 + SAD §7 yêu cầu nén nhưng không cho con số (PRD §10 open item, và chính spec US-1.1 §AI Confidence Report cũng nêu "thời gian chờ tối đa khi nén ảnh" là uncertain area).

**Đã làm**: cap chiều rộng 1024px (không upscale ảnh nhỏ hơn), JPEG quality 0.7, khai báo là hằng số có comment tại `ImageFileDataSource.ts`.

**Cần xác nhận**: 2 giá trị này có phù hợp với chi phí/chất lượng mong muốn khi gửi AI (NFR2, NFR4) không.

### 4.3 Entry point sang US-1.2 / US-1.3

Spec §8.5 liệt kê 2 tab/link chuyển sang nhập giọng nói và nhập text nhưng ghi rõ "không xử lý chi tiết trong spec này". Màn hình `SCR_MEAL_002`/`SCR_MEAL_003` chưa tồn tại.

**Đã làm**: render 2 nút ở trạng thái `disabled` kèm `HelperText` giải thích, thay vì gắn `onPress` giả hoặc điều hướng tới route không tồn tại.

**Cần xác nhận**: giữ nút disabled, hay ẩn hẳn cho tới khi US-1.2/US-1.3 done.

### 4.4 Câu hỏi còn treo từ SPEC task

Spec §AI Confidence Report có câu hỏi chưa được trả lời: _"Có cần phân biệt UI giữa permission denied và permission denied + không hỏi lại (Android) không?"_ — implementation hiện dùng **chung một thông báo** cho cả 2 trường hợp, đúng như spec §6 đang mô tả (coi là cùng 1 error path). Nếu reviewer muốn phân biệt, cần CR.

## 5. Manual Verification

> ⚠️ **Phase 8 exit gate CHƯA đóng hoàn toàn.** Chỉ verify được phần render tĩnh. Toàn bộ AC tương tác cần human chạy trên thiết bị thật — xem mục 5.2.

### 5.1 Đã verify

- [x] **Bundle sạch** — `npx expo export --platform ios`: `iOS Bundled 12294ms node_modules/expo-router/entry.js (1406 modules)`, không warning/error
- [x] **`SCR_MEAL_001` render đúng trên iOS Simulator (iPhone 17 Pro, iOS booted)** qua Metro dev server đang chạy — screenshot xác nhận: tiêu đề + subtitle, nút "Take a photo" (contained, brand coral `#FF7F50` từ `theme/tokens.ts`), nút "Choose from library" (contained-tonal) — 2 hành động ngang hàng đúng UI rule; 2 nút voice/text disabled nằm cùng hàng (`flex-row` hoạt động); HelperText hiển thị
- [x] **i18n hoạt động thật** — simulator locale `en` → toàn bộ text render từ `en.json`, không có chuỗi hardcode lọt ra
- [x] **Safe area** — nội dung không bị Dynamic Island che (padding từ `useSafeAreaInsets()`)

### 5.2 Chưa verify — cần human trên thiết bị thật

Không thể tự động hóa trong môi trường này: iOS Simulator **không có camera** (AC-1, AC-4 không thể chạy trên simulator), và không có công cụ tap automation (`idb` chưa cài, `osascript` không có assistive access).

- [ ] AC-1: Chụp ảnh bằng camera → nhận ảnh + nén — **cần device thật**
- [ ] AC-2: Chọn ảnh từ thư viện → nhận ảnh + nén
- [ ] AC-3: Hủy picker → quay lại màn hình ban đầu, không hiện lỗi, không tạo draft
- [ ] AC-4: Từ chối quyền Camera → Snackbar MEAL-001 + nút "Mở Cài đặt" mở đúng Settings — **cần device thật**
- [ ] AC-5: Từ chối quyền Thư viện ảnh → Snackbar MEAL-002 + nút "Mở Cài đặt"
- [ ] AC-6: Nén ảnh thất bại → Snackbar MEAL-003, ở lại `SCR_MEAL_001`
- [ ] Loading state hiển thị trong lúc nén (sau khi picker đóng)
- [ ] Verify trên Android (chưa có emulator/device Android trên máy này — `adb devices` rỗng)

## 6. Compliance Gate Results

### 9a. UI Rules Verification

| UI rule (spec §10) | Component | Kết quả |
| --- | --- | --- |
| Không có Figma — thiết kế theo mô tả `screen-list.md` | `LogMealHomeScreen` | Yes — dùng Paper + brand token, không bịa design system |
| 2 hành động chính ngang hàng: "Chụp ảnh" và "Chọn từ thư viện" | `MealInputMethodActions` | Yes — 2 Paper `Button` cùng cấp, cùng full-width, không nút nào bị hạ cấp thành link |
| Có lối chuyển sang 2 phương thức còn lại (voice, text) | `MealInputMethodActions` | Yes (có mặt, `disabled` — xem mục 4.3) |
| Khi picker OS đang mở — không hiện loading riêng của app | `LogMealHomeScreen` | Yes trên thực tế — picker OS trình bày modal phủ toàn màn hình nên overlay của app nằm phía sau, không nhìn thấy. Lưu ý: `capture.isPending` bật từ lúc bấm nút, không tách riêng phase "đang nén" |
| Trong lúc nén — hiện loading ngắn | `LogMealHomeScreen` | Yes — `capture.isPending` → `ActivityIndicator` + `meal.logHome.compressing` |
| Hủy picker — quay lại trạng thái ban đầu, KHÔNG hiện lỗi | `useCaptureMealImage` + Repository | Yes — Repository trả `null`, `onSuccess` bỏ qua, `errorCode` giữ `null` |
| Lỗi permission / nén — banner/toast trên `SCR_MEAL_001`, không điều hướng | `LogMealHomeScreen` | Yes — Paper `Snackbar`, không có `router.push()` nào trong error path |

Error case (spec §6) — mỗi code có UI riêng, không gộp về `common.error`:

- [x] MEAL-001 → `meal.errors.cameraPermissionDenied` + action "Mở Cài đặt" (`Linking.openSettings()`) — đúng UIBehavior error-catalog
- [x] MEAL-002 → `meal.errors.photoLibraryPermissionDenied` + action "Mở Cài đặt"
- [x] MEAL-003 → `meal.errors.imageCompressionFailed` (không có action Settings — đúng, không phải lỗi quyền)
- [x] SYS-001 → `meal.errors.unknown` qua `toMealCaptureError()` fallback

Text i18n copy từ nguyên văn cột `UserMessage` của `docs/common/error-catalog.md` §4.

### 9b. Data Completeness Check

- [x] **So với `docs/database/schema.md`**: US-1.1 KHÔNG ghi bảng `meals` (BR-US1.1-3) nên không có field-by-field mapping. Field duy nhất có liên hệ là `meals.image_uri` ↔ `CapturedMealImage.uri` — cùng ngữ nghĩa local file URI, nullable ở DB vì voice/text không kèm ảnh.
- [x] **Mọi field trong `types.ts` được render**: `uri` → `PendingCapturePreview.tsx` (`<Image source={{ uri }}>`); `source` → `LogMealHomeScreen.tsx` (chọn nhánh camera/library) + `PendingCapturePreview.tsx` (label nguồn ảnh). 0 field chết.
- [x] **Enum/status value**: N/A — `meal_type` (`breakfast`/`lunch`/`dinner`/`snack`) không thuộc phạm vi US này. `MealImageSource` là type nội bộ FE, không map xuống DB.

### 9c. Form Rules Self-Audit

**N/A — US-1.1 không có form.** Spec §9 ghi rõ: _"Không có validation rule field-level trong US này — không có form nhập liệu"_. Không có `useForm`, không có `schemas.ts`, không có input field nào. Xác nhận bằng scan `register(` (mục 9f) — 0 kết quả.

### 9d. Layout & Interaction Audit

- [x] **`flex-row` tường minh cho layout ngang** — `View className="mt-2 flex-row gap-3"` (hàng voice/text), `View className="flex-row items-center gap-3"` (hàng loading). Xác nhận bằng screenshot: 2 nút nằm cạnh nhau, không xếp dọc.
- [x] **Mọi text bọc trong `<Text>`** — toàn bộ chuỗi hiển thị đi qua Paper `Text` / `Button` children / `HelperText`. Không có text node trần trong `View`.
- [x] **Error state hiển thị rõ ràng** — mutation error → `errorCode` → Snackbar. Không có nhánh nào ẩn UI khi lỗi; màn hình entry vẫn đầy đủ để user thử lại.
- [x] **Phần tử tương tác có handler thật** — `meal-take-photo-btn` → `handleCapture('camera')`; `meal-pick-library-btn` → `handleCapture('library')`; `meal-discard-capture-btn` → `clearPendingImage`; Snackbar action → `Linking.openSettings()`. 2 nút voice/text cố ý `disabled` (mục 4.3), không gắn handler giả.
- [x] **SafeAreaView / safe area insets** — `useSafeAreaInsets()` áp `paddingTop`/`paddingBottom` cho screen root.
- [x] **Shadow 2 platform** — N/A: không tự viết shadow, chỉ dùng Paper `Card` (elevation do Paper quản lý cho cả iOS/Android).

### 9e. Mandatory Gate — common-mistakes-frontend.md Cross-Reference

| Section | Kết quả | Evidence |
| --- | --- | --- |
| Flex layouts | Yes | `flex-row` tường minh ở 2 chỗ cần; text bọc `<Text>`; error state có fallback (9d) |
| Dropdowns / Menu | N/A | Không có dropdown/picker trong US này |
| Filters / List screens | N/A | Không có `FlatList`/filter — màn hình chỉ có action + 1 card |
| Forms | N/A | Không có form (9c) |
| Navigation | Yes | `app/index.tsx` render `LogMealHomeScreen` → screen reachable (scan 9f có 1 import từ `app/`). Không có Dialog/modal nào trong US này nên không có component unreachable |
| i18n | Yes | 20 key referenced trong code, 0 key thiếu ở locale nào; vi/en parity 31/31 (script check ở 9f) |
| Repository / Data layer (ADR-004) | Yes | Screen/Store/Hook/Component: 0 import Data Source (scan 9f). Ảnh nén TRƯỚC khi rời Repository (BR1.1) — `compressImage()` chạy trong `captureMealImage()`, không có đường nào trả ảnh gốc ra ngoài |
| Repository — network check trước khi gọi AI | N/A | US-1.1 KHÔNG gọi AI. Ranh giới US dừng ở ảnh đã nén (spec §8.1: "không gọi network"). Check network (NFR1) thuộc US-2.1 khi `AIServiceClient` được implement thật |
| Environment vars | Yes | Không thêm env var mới; `.env.example` không đổi. API key AI vẫn qua `app.config.ts` (chưa dùng ở US này) |
| `{value && <Text>}` với số falsy | Yes | Mọi conditional render dùng boolean tường minh: `pendingImage !== null`, `errorCode !== null`, `capture.isPending` |
| Zustand selector thay vì subscribe cả store | Yes | `useMealStore((state) => state.pendingImage)`, `useMealStore((state) => state.clearPendingImage)` |
| Server/AI data trong Zustand | Yes (không vi phạm) | Zustand chỉ giữ draft in-memory của flow đang chạy (đúng SAD §6.1 `MealStore`); thao tác async đi qua TanStack Query `useMutation` |
| `ErrorBoundary` chỉ ở root | Yes | Bọc thêm `ErrorBoundary` quanh `LogMealHomeScreen` ngoài root layout |
| Ảnh hiển thị bằng `expo-image` | Yes | `PendingCapturePreview` import `Image` từ `expo-image` (đã cài `~2.0.7`), không phải từ `react-native` |
| `Alert.alert()` cho thông báo nhẹ | Yes (không vi phạm) | Dùng Paper `Snackbar`, không có `Alert.alert()` nào |
| Memoization không có bằng chứng | Yes | 0 `useMemo`/`useCallback`/`React.memo` |
| `type` thay vì `interface` cho object shape | Yes | `CapturedMealImage`, props đều là `interface`; `MealImageSource` là union type (đúng chỗ) |
| `enum` keyword | Yes | Dùng object `as const` (`MEAL_ERROR_CODES`) |
| `any` type | Yes | 0 `any`; `toMealCaptureError(error: unknown)` |
| Path alias `@/` | Yes | Import cross-layer dùng `@/data/...`, `@/components/...`; chỉ dùng relative trong nội bộ feature |
| Pin exact version | Yes | `expo-image: ~2.0.7` — cùng convention `~` với các expo package sẵn có, không dùng `^` |
| Brand color hardcode | Yes | 0 hex `#FF7F50` trong feature code; màu đến từ `paperTheme` (screenshot xác nhận nút coral) |

### 9f. Automated Code Violation Scan

```text
$ grep -rn "console\.\(log\|error\|warn\)" src/features/meals/
(no output — clean ✓)

$ grep -Prn '[\x{0080}-\x{FFFF}]' src/features/meals/components/ src/features/meals/screens/ | grep -v "i18n" | grep -v "// "
src/features/meals/components/MealInputMethodActions.tsx:13: * Entry actions of SCR_MEAL_001 (US-1.1 spec §8.5).
src/features/meals/components/MealInputMethodActions.tsx:17: * until those stories ship — no screen exists to navigate to yet.
src/features/meals/screens/LogMealHomeScreen.tsx:16: * SCR_MEAL_001 — LogMealHome. Entry point of the meal logging flow (US-1.1).
→ 3 hit đều là ký tự "§" và em-dash trong JSDoc block comment (filter `grep -v "// "` không bắt dòng `* `).
   KHÔNG có chuỗi hiển thị hardcode. ✓

$ grep -rn "SqliteMealDataSource\|ImageFileDataSource\|ImagePickerDataSource\|AIServiceClient" \
    src/features/meals/screens/ src/features/meals/store.ts src/features/meals/hooks/ src/features/meals/components/
(no output — clean ✓ — ADR-004 respected)

$ grep -rn "register(" src/features/meals/components/ src/features/meals/screens/
(no output — clean ✓)

$ grep -rn "import.*MealInputMethodActions\|import.*PendingCapturePreview\|import.*LogMealHomeScreen" src/ app/
src/features/meals/screens/LogMealHomeScreen.tsx:7:import { MealInputMethodActions } from '../components/MealInputMethodActions';
src/features/meals/screens/LogMealHomeScreen.tsx:13:import { PendingCapturePreview } from './components/PendingCapturePreview';
app/index.tsx:1:import { LogMealHomeScreen } from '@/features/meals/screens/LogMealHomeScreen';
→ Mọi component đều có consumer. Không có component unreachable. ✓
```

i18n parity check (script bổ sung ngoài danh sách lệnh chuẩn):

```text
$ node -e "<flatten + so sánh key tree vi.json vs en.json>"
vi keys: 31 | en keys: 31
only in vi: []
only in en: []

$ node -e "<grep mọi key 'meal.*'/'common.*' dùng trong src/ + app/ rồi đối chiếu 2 locale>"
keys referenced in code: 20
missing in a locale: (none)
```

## 7. Pre-commit Verification (Phase 10)

```text
$ pnpm typecheck
> tsc --noEmit
(exit 0 — no output)

$ pnpm lint
> eslint .
(exit 0 — no output)

$ pnpm format:check
> prettier --check "**/*.{ts,tsx,json}"
Checking formatting...
All matched files use Prettier code style!
```

- [x] No circular imports — chiều import một hướng: `app/` → `screens/` → `components/`, `hooks/` → `repositories/` → `@/data/datasources/`
- [x] Env sync — không thêm `EXPO_PUBLIC_*` var mới
- [ ] Test thủ công trên CẢ iOS và Android — **chưa** (xem mục 5.2)

## AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 70%
- **Lý do**: Kiến trúc, layer boundary, i18n, error mapping và toàn bộ gate tĩnh (typecheck/lint/format/bundle/scan) đều pass và có evidence. Điểm trừ nằm ở 2 chỗ: (1) manual verification mới đóng được phần render tĩnh, 6/6 AC tương tác chưa chạy trên thiết bị thật; (2) 3 quyết định phải suy luận vì spec không định nghĩa (điểm bàn giao US-2.1, tham số nén ảnh, cách xử lý entry point US-1.2/1.3) — xem mục 4.
- **Self-Check**:
  - [x] Output matches acceptance criteria (6/6 AC có đường code tương ứng — mục 3)
  - [x] Layer boundary đúng ADR-004 (scan 9f xác nhận)
  - [x] Mọi string qua i18n, key đủ ở cả 2 locale
  - [x] Compliance Gate 9a–9f hoàn tất, có pasted output
  - [ ] Manual verification đầy đủ theo AC — **chưa đóng** (mục 5.2)
- **Uncertain Areas**:
  - Loading state không tách riêng phase "picker đang mở" vs "đang nén" — thực tế picker OS che màn hình nên không thấy khác biệt, nhưng nếu reviewer muốn đúng chữ trong spec thì cần tách state
  - Chưa test được hành vi permission trên Android (denied vĩnh viễn vs tạm thời) — máy dev hiện không có Android emulator
  - `expo-image` là dependency mới thêm trong task này; nếu team muốn giữ dependency tối thiểu ở Sprint 1 thì có thể bỏ preview card và gỡ package
- **Questions for Reviewer**:
  - Xác nhận 3 điểm ở mục 4 (điểm bàn giao US-2.1, tham số nén 1024px/0.7, nút voice/text disabled)
  - Ai chạy manual verification trên device thật — dev tự chạy trước khi approve, hay chuyển thẳng cho QC ở task US-1.1-IT?
- **Recommendation**: Ready for review — nhưng **KHÔNG approve trước khi chạy xong checklist mục 5.2 trên thiết bị thật**
