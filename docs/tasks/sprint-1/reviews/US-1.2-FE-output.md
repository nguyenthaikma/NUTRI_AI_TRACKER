# US-1.2-FE Output — Log bữa ăn bằng giọng nói (Frontend RN)

> **Task**: US-1.2-FE | **Type**: Code (FE) | **Mode**: AI | **Sprint**: Sprint 1
> **Spec**: `docs/spec/US-spec/US-1.2_spec.md` (v1.0, approved 2026-07-25)
> **Skill**: `frontend-feature` | **Date**: 2026-07-26

## 1. Scope Delivered

Implement luồng thu âm mô tả bữa ăn (`SCR_MEAL_002`) và entry point giọng nói trên `SCR_MEAL_001`,
tới đúng ranh giới spec: bản ghi âm sẵn sàng làm đầu vào cho US-2.1, không ghi DB (BR-US1.2-2).

| Layer | File | Ghi chú |
| --- | --- | --- |
| Data Source | `frontend/src/data/datasources/AudioRecordingDataSource.ts` | Mới — microphone qua `expo-av`; start/stop/cancel + xoá file tạm khi hủy |
| Error contract | `frontend/src/lib/errors.ts` | Mới — `AppError` + `ERROR_CODES` map theo `docs/common/error-catalog.md` (MEAL-004, MEAL-005, SYS-001) |
| Util | `frontend/src/lib/duration.ts` | Mới — format `mm:ss` cho timer |
| Types | `frontend/src/features/meals/types.ts` | `RECORDING_STATUS` (object `as const`), `VoiceRecordingDraft` |
| Constants | `frontend/src/features/meals/constants.ts` | `MIN_RECORDING_DURATION_MS` — giả định 1s cho `[TBD]` của spec §10 |
| Store | `frontend/src/features/meals/store.ts` | `useMealDraftStore` — draft in-memory (BR-US1.2-2), không persist |
| Repository | `frontend/src/features/meals/repositories/MealVoiceCaptureRepository.ts` | Hiện thực `MealVoiceCaptureService` (spec §3) — seam duy nhất tới Data Source (ADR-004) |
| Hook | `frontend/src/features/meals/hooks/useVoiceRecorder.ts` | 3 mutation (start/finish/cancel) + duration + error code + cleanup khi unmount |
| Components | `frontend/src/features/meals/components/RecordingIndicator.tsx`, `VoiceRecordingControls.tsx` | Chỉ báo trạng thái + timer; nút Kết thúc/Hủy |
| Screens | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx`, `VoiceRecordingScreen.tsx` | `SCR_MEAL_001` (chỉ voice entry point), `SCR_MEAL_002` |
| Routes | `frontend/app/index.tsx` (sửa), `frontend/app/log-meal/voice.tsx` (mới) | Route mỏng, chỉ render Screen |
| i18n | `frontend/src/i18n/locales/{vi,en}.json` | +14 key mỗi locale (namespace `meal.*` + `errors.*`) |
| Native config | `frontend/app.json` | Thêm plugin `expo-av` + `microphonePermission` (bắt buộc để xin quyền iOS/Android) |

Không tạo `schemas.ts` — spec §9 xác nhận US này không có form/validation field-level.

## 2. AC Mapping (implementation level)

| AC | Implement tại | Cách hoạt động |
| --- | --- | --- |
| AC-1 | `VoiceRecordingScreen` + `useVoiceRecorder.finish()` | Kết thúc thu âm → `finishRecording()` trả `VoiceRecordingDraft` → lưu vào `useMealDraftStore` → Snackbar `meal.voice.readyForAi` → quay lại `SCR_MEAL_001` |
| AC-2 | `handleCancel` + `cancelMutation` + `AudioRecordingDataSource.cancel()` | Hủy → stop + `FileSystem.deleteAsync` file tạm + clear draft → `router.back()` ngay, không hiển thị lỗi |
| AC-3 | `AudioRecordingDataSource.start()` → `AppError(MEAL-004)` | `Audio.requestPermissionsAsync()` denied → throw MEAL-004 → Snackbar message + action "Mở Settings" (`Linking.openSettings()`), không start recording, không tạo bữa ăn |
| AC-4 | `handlers.onFailure` (`mediaServicesDidReset`) + `catch` trong `start`/`stop` | Lỗi hardware/OS giữa chừng → MEAL-005 → Snackbar → dismiss → quay lại `SCR_MEAL_001` |

Fallback: mọi lỗi không xác định → `toAppErrorCode()` trả `SYS-001` (spec §6 dòng 3).

## 3. Manual Verification

⚠️ **Phase 8 exit gate CHƯA hoàn tất — không thực hiện được bởi AI trong môi trường này.**
Session này không có iOS simulator/Android emulator và không thao tác được UI, nên 4 AC chưa được
verify trên thiết bị thật. Đây là phần bàn giao cho `US-1.2-IT` (Mode = Manual) chạy trên
environment thật, theo TC sẽ thiết kế ở `US-1.2-TC`.

Những gì AI đã verify được (static + bundle level):

```text
- [x] Bundle thành công (không lỗi resolve module/import) — `npx expo export --platform ios`
      → iOS Bundled 4623ms (1406 modules), 1 hbc bundle 4.37 MB
- [x] `pnpm typecheck` (tsc --noEmit strict) — Pass
- [x] `pnpm lint` (eslint) — Pass, 0 warning
- [x] `pnpm format:check` (prettier) — Pass
- [ ] AC-1 thu âm → nhận bản ghi âm — CHƯA (cần thiết bị thật, US-1.2-IT)
- [ ] AC-2 hủy giữa chừng — CHƯA (cần thiết bị thật, US-1.2-IT)
- [ ] AC-3 từ chối quyền Microphone — CHƯA (cần thiết bị thật, US-1.2-IT)
- [ ] AC-4 lỗi hardware giữa lúc thu âm — CHƯA (cần thiết bị thật, US-1.2-IT)
```

## 4. Compliance Gate Results

### 9a. UI Rules Verification

| UI Rule (spec §10) | Implement | Evidence |
| --- | --- | --- |
| Không có Figma — design theo mô tả `screen-list.md` | Yes | UI dựng theo `SCR_MEAL_002` (chỉ báo đang ghi âm + Kết thúc + Hủy); brand color lấy từ `src/theme/tokens.ts` (`bg-brand`, `BRAND_COLOR`), không hardcode hex |
| Hiển thị rõ trạng thái "đang ghi âm" (waveform/timer chạy) | Yes | `RecordingIndicator` — timer `mm:ss` cập nhật mỗi 200ms (`PROGRESS_INTERVAL_MS`) + icon mic đổi sang nền brand + label `meal.voice.statusRecording` |
| Nút "Kết thúc" chỉ enable sau ngưỡng thời lượng tối thiểu | Yes (giả định 1s) | `canFinish = status === recording && durationMillis >= MIN_RECORDING_DURATION_MS`; `disabled={!canFinish \|\| isBusy}` + `HelperText` hint. Xem Uncertain Areas |
| Nút "Hủy" luôn hiển thị và enable trong suốt thu âm | Yes | `VoiceRecordingControls` render nút Hủy ngoài nhánh điều kiện; `disabled={isBusy}` chỉ true trong lúc mutation đang bay (khi đang recording = false) |
| Hủy → quay lại `SCR_MEAL_001` ngay, không hiển thị lỗi | Yes | `handleCancel` gọi `cancel()` rồi `router.back()`; `cancelMutation.onSettled` reset state, KHÔNG `setErrorCode` |
| Lỗi permission/thu âm → banner/toast rồi quay lại `SCR_MEAL_001` | Yes | Paper `Snackbar` (không `Alert.alert`); `onDismiss={returnToLogMealHome}` |

Error case coverage (spec §6): MEAL-004 có UI riêng (message + action "Mở Settings"), MEAL-005 và
SYS-001 dùng message riêng theo catalog — không gộp về `t('common.error')` generic.

### 9b. Data Completeness Check

`N/A — không có domain model DB nào liên quan.` US-1.2 không đọc/ghi `docs/database/schema.md`
(BR-US1.2-2: bản ghi âm là input tạm thời). Kiểm tra tương đương ở mức type nội bộ:

- `VoiceRecordingDraft` có 3 field: `uri`, `durationMillis`, `recordedAt` — tất cả được set trong
  `MealVoiceCaptureRepository.finishRecording()` và tiêu thụ bởi `useMealDraftStore` (input cho US-2.1).
  `durationMillis` cũng được render qua `RecordingIndicator` timer.
- `RECORDING_STATUS` dùng object `as const` (không dùng keyword `enum`) — cả 3 giá trị (`idle`,
  `recording`, `completed`) đều có nhánh render trong `STATUS_LABEL_KEYS` + `VoiceRecordingControls`.
- Enum/status của DB: không áp dụng (không có bảng nào).

### 9c. Form Rules Self-Audit

`N/A — US này không có form.` Spec §9 xác nhận không có validation rule field-level, không có input
field nào; chỉ có action thu âm. Không tạo `schemas.ts`, không dùng React Hook Form/`Controller`.
Scan `register(` trả 0 match (xem 9f).

### 9d. Layout & Interaction Audit

- Layout ngang cần `flex-row`: Yes — không có layout ngang tự dựng trong feature này (Indicator và
  Controls đều xếp dọc mặc định); `Appbar.Header` tự lo layout ngang của Paper.
- Mọi text bọc trong `<Text>`: Yes — mọi string đi qua Paper `Text`, `HelperText`, `Snackbar`
  children hoặc `Appbar.Content title` (Paper tự render `Text`). Không có text node trần trong `View`.
- Error state hiển thị rõ ràng: Yes — `errorCode !== null` → Snackbar; không ẩn UI.
  Không có TanStack `useQuery` trong feature này (chỉ mutation), nên không có `isError` của query.
- Phần tử tương tác có handler: Yes — `voice-start-btn` → `start`, `voice-finish-btn` → `finish`,
  `voice-cancel-btn` + `voice-recording-back-btn` → `handleCancel`, `log-meal-voice-btn` → `router.push`.
- SafeAreaView/insets: Yes — `LogMealHomeScreen` dùng `useSafeAreaInsets()` cho top + bottom;
  `VoiceRecordingScreen` dùng `Appbar.Header` (Paper tự áp status bar inset) + `insets.bottom` cho
  vùng content, tránh double padding top.
- Shadow 2 platform: N/A — feature không tự set shadow; chỉ dùng elevation mặc định của Paper.

### 9e. Mandatory Gate — common-mistakes-frontend.md Cross-Reference

| Subsection đã scan | Kết quả | Evidence |
| --- | --- | --- |
| Flex layouts | Yes | Không có layout ngang thiếu `flex-row`; text bọc `<Text>`; error state có Snackbar |
| Dropdowns / Menu | N/A | Feature không có dropdown/picker |
| Filters / List screens | N/A | Không có `FlatList`/filter |
| Forms | N/A | Không có form (xem 9c) |
| Navigation | Yes | `SCR_MEAL_002` reachable từ `log-meal-voice-btn` (`router.push('/log-meal/voice')`); không có Dialog/Portal nào cần mount — cả 2 component đều có consumer (xem 9f) |
| i18n | Yes | 12 lời gọi `t(...)` trong feature; parity vi/en = 28/28 key (xem 9f) |
| Repository / Data layer (ADR-004) | Yes | Screen/Store/Component không import Data Source (scan 9f trả 0 match); chỉ Repository import `audioRecordingDataSource`. Nén ảnh trước khi gửi AI: N/A (không có ảnh, không gọi AI ở US này). Network check trước khi gọi AI: N/A — US-1.2 không gọi network (spec §8.1: xử lý hoàn toàn on-device); NFR1 check thuộc US-2.1 |
| Environment vars | Yes | Không thêm `EXPO_PUBLIC_*` var nào → `.env.example` không đổi; không có API key mới |
| TypeScript & Code Quality | Yes | `interface` cho object shape, object `as const` thay `enum`, path alias `@/`, không có `any`, version pin exact (không thêm dependency mới — `expo-av` đã có trong `package.json`) |
| Styling & Design System | Yes | Brand color qua `tokens.ts`/`bg-brand`, spacing theo scale Tailwind 4px, không hardcode `#FF7F50` |
| React Native Platform-specific | Yes | Không dùng `Alert.alert` (dùng Snackbar); không thêm bottom-sheet lib; không dùng `TouchableOpacity`; không dùng RN `Image`; không lạm dụng memoization |

### 9f. Automated Code Violation Scan

```text
$ grep -rn "console\.\(log\|error\|warn\)" src/features/meals/ src/data/datasources/AudioRecordingDataSource.ts
--- no match = clean

$ grep -Prn "[\x{0080}-\x{FFFF}]" src/features/meals/components/ src/features/meals/screens/ | grep -v "i18n" | grep -v "// "
src/features/meals/components/RecordingIndicator.tsx:9:/** US-1.2_spec.md §10: SCR_MEAL_002 must clearly show the "recording" state (running timer). */
src/features/meals/components/VoiceRecordingControls.tsx:17: * Recording actions for SCR_MEAL_002 (US-1.2_spec.md §8.5 items 2-3, §10 UI Rules):
src/features/meals/components/VoiceRecordingControls.tsx:18: * "Kết thúc" only enables past the minimum duration; "Hủy" stays visible and enabled throughout.
src/features/meals/screens/LogMealHomeScreen.tsx:8: * SCR_MEAL_001 — LogMealHome, the meal logging entry point (PRD §6.3, screen-list.md).
src/features/meals/screens/VoiceRecordingScreen.tsx:17: * SCR_MEAL_002 — VoiceRecording (US-1.2).
src/features/meals/screens/VoiceRecordingScreen.tsx:19: * Main Flow: ready → record → finish, then the recording is handed over as input for AI processing
src/features/meals/screens/VoiceRecordingScreen.tsx:21: * recording failures show MEAL-004 / MEAL-005 / SYS-001 and then return to SCR_MEAL_001 (§10).

# Toàn bộ hit là JSDoc block comment (trích thuật ngữ spec), KHÔNG phải string hiển thị.
# Scan lại sau khi loại dòng block comment:
$ grep -Prn "[\x{0080}-\x{FFFF}]" src/features/meals/components/ src/features/meals/screens/ | grep -v "i18n" | grep -vE "^[^:]+:[0-9]+: *(\*|/\*)"
src/features/meals/screens/VoiceRecordingScreen.tsx:34:    // §10: cancelling returns to SCR_MEAL_001 immediately, with no error shown.
--- chỉ còn 1 line comment `//` → 0 hardcoded UI string

$ grep -rn "DataSource\|AIServiceClient" src/features/meals/screens/ src/features/meals/components/ src/features/meals/hooks/ src/features/meals/store.ts
--- no match = clean (ADR-004 tôn trọng)

$ grep -rn "register(" src/features/meals/components/ src/features/meals/screens/
--- no match = clean

$ grep -rn "import.*RecordingIndicator\|import.*VoiceRecordingControls\|import.*VoiceRecordingScreen\|import.*LogMealHomeScreen" app src
app/index.tsx:1:import { LogMealHomeScreen } from '@/features/meals/screens/LogMealHomeScreen';
app/log-meal/voice.tsx:1:import { VoiceRecordingScreen } from '@/features/meals/screens/VoiceRecordingScreen';
src/features/meals/screens/VoiceRecordingScreen.tsx:9:import { RecordingIndicator } from '../components/RecordingIndicator';
src/features/meals/screens/VoiceRecordingScreen.tsx:10:import { VoiceRecordingControls } from '../components/VoiceRecordingControls';
--- mọi component/screen đều có consumer = không có code unreachable

$ grep -rn "router.push\|router.back" src/features/meals
src/features/meals/screens/LogMealHomeScreen.tsx:33:          onPress={() => router.push('/log-meal/voice')}
src/features/meals/screens/VoiceRecordingScreen.tsx:30:  const returnToLogMealHome = () => router.back();
--- navigation wired 2 chiều

$ node -e "i18n key parity vi.json vs en.json"
vi keys: 28 | en keys: 28
missing in en.json: (none)
missing in vi.json: (none)
```

Actor Coverage: spec có 1 actor duy nhất (Người dùng cuối, ADR-008 không có role/auth) → code không
có nhánh phân quyền nào. 1/1 khớp.

### Pre-commit gates

```text
$ pnpm lint && pnpm format:check && pnpm typecheck
> eslint .
> prettier --check "**/*.{ts,tsx,json}"
Checking formatting...
All matched files use Prettier code style!
> tsc --noEmit
ALL GATES PASS
```

## 5. AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 70%
- **Lý do**: Toàn bộ 4 AC đã có đường code tương ứng và mọi static gate (typecheck/lint/format/bundle)
  pass; nhưng (1) chưa verify được trên thiết bị thật — hành vi `expo-av` khi permission denied và khi
  hardware interrupt chỉ đúng theo tài liệu, chưa quan sát thực tế; (2) ngưỡng thời lượng tối thiểu là
  giả định (spec `[TBD]`); (3) bước hand-off sang US-2.1 hiện là seam (draft in-memory + `TODO(US-2.1)`),
  chưa có màn hình đích thật.
- **Self-Check**:
  - [x] Output matches acceptance criteria (4/4 AC có implementation path — xem mục 2)
  - [x] Referenced correct source documents (US-1.2_spec.md, screen-list.md, error-catalog.md, SAD ADR-002/004/008)
  - [x] Repository Pattern (ADR-004) tôn trọng — scan 9f xác nhận
  - [x] i18n đầy đủ 2 locale, không hardcode string
  - [ ] Manual device verification (Phase 8) — CHƯA thực hiện, bàn giao `US-1.2-IT`
  - [x] Pre-commit gates pass
- **Uncertain Areas**:
  - `MIN_RECORDING_DURATION_MS = 1000` — giả định cho `[TBD: ngưỡng thời lượng tối thiểu]` (spec §10).
    Đã tách thành constant có comment để đổi 1 chỗ khi BA chốt.
  - Không có giới hạn thời lượng tối đa (spec ghi "chưa xác nhận") — hiện thu âm không giới hạn.
  - `expo-av` đã deprecated từ Expo SDK 53 (sẽ bị xoá ở SDK 54) và được thay bằng `expo-audio`.
    Dự án đang ở SDK 52 nên `expo-av` vẫn đúng theo spec §8.1 + `frontend-tech-stack.md`; nhưng đây là
    nợ kỹ thuật cần lên kế hoạch trước khi upgrade SDK. `AudioRecordingDataSource` là seam duy nhất
    chạm `expo-av`, nên migration sau này chỉ sửa 1 file.
- **Questions for Reviewer**:
  - Chốt ngưỡng thời lượng tối thiểu (đang giả định 1s) và có cần giới hạn tối đa không?
  - `SCR_MEAL_001` hiện chỉ có entry point "Giọng nói" (US-1.1/US-1.3 sẽ thêm ảnh/text vào cùng
    `LogMealHomeScreen`) — xác nhận cách chia này thay vì để mỗi US tự dựng 1 home riêng?
  - Sau khi thu âm xong, hiện quay lại `SCR_MEAL_001` kèm Snackbar xác nhận. Đúng ý cho tới khi US-2.1
    có `SCR_AI_001` (`TODO(US-2.1)` đã đánh dấu chỗ nối)?
- **Recommendation**: Review code + chốt 3 câu hỏi trên, sau đó unblock `US-1.2-TC` để thiết kế IT
  test case, rồi `US-1.2-IT` chạy manual verify 4 AC trên thiết bị thật.

## 6. Ghi chú ngoài phạm vi task

- `frontend/tsconfig.json`: format lại bằng Prettier (thuần whitespace). File này do
  `FOUND-RN-SETUP` để lại ở trạng thái fail `pnpm format:check` — sửa để gate xanh, không đổi
  compiler option nào.
- `frontend/app/index.tsx`: thay placeholder skeleton của `FOUND-RN-SETUP` bằng `SCR_MEAL_001`
  (PRD §6.3 định nghĩa Home = màn hình log bữa ăn). Nếu Phase sau muốn Home = Dashboard (US-4.1),
  route này sẽ được đổi lại ở US đó.
- `frontend/app.json`: thêm plugin `expo-av` với `microphonePermission` — bắt buộc, không có
  usage description thì iOS crash khi xin quyền mic. Cần `npx expo prebuild`/EAS build mới (Expo Go
  không cần).

## 7. Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-26 | Implement US-1.2-FE theo skill `frontend-feature` (Phase 0 → 10). Phase 8 device verification bàn giao `US-1.2-IT`. | AI (frontend-feature) |
