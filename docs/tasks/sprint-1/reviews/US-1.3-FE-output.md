# US-1.3-FE Output — Log bữa ăn bằng nhập text (Frontend RN)

> **Task**: US-1.3-FE | **Type**: Code (FE) | **Mode**: AI | **Sprint**: Sprint 1
> **Spec**: `docs/spec/US-spec/US-1.3_spec.md` (v1.0, approved 2026-07-25)
> **Skill**: `frontend-feature` | **Date**: 2026-07-26

## 1. Scope Delivered

Implement màn hình nhập mô tả bữa ăn bằng chữ (`SCR_MEAL_003`) và bật entry point "Nhập bằng chữ"
trên `SCR_MEAL_001`, dừng đúng ranh giới spec: nội dung text sẵn sàng làm đầu vào cho US-2.1, không
ghi DB (BR-US1.3-2). US-1.3 **mở rộng** feature module `meals` đã có từ US-1.1/US-1.2 — không dựng
lại home screen, không tạo store/error contract song song.

| Layer | File | Ghi chú |
| --- | --- | --- |
| Error contract | `frontend/src/lib/errors.ts` (sửa) | Thêm `MEAL_TEXT_DESCRIPTION_EMPTY: 'VAL-001'` vào `ERROR_CODES` đã có — không tạo contract mới |
| Types | `frontend/src/features/meals/types.ts` (sửa) | Thêm `TextMealDraft` (`description`, `enteredAt`) |
| Constants | `frontend/src/features/meals/constants.ts` (sửa) | `MEAL_TEXT_MAX_LENGTH = 500` — spec gap, xem mục 5 |
| Schemas | `frontend/src/features/meals/schemas.ts` | Mới — `mealTextDescriptionSchema` (Zod, `.trim().min(1)` cho BR-US1.3-1) |
| Repository | `frontend/src/features/meals/repositories/MealTextCaptureRepository.ts` | Mới — hiện thực `MealTextCaptureService` (spec §3); seam duy nhất, đối xứng với `MealVoiceCaptureRepository` (ADR-004) |
| Store | `frontend/src/features/meals/store.ts` (sửa) | Thêm slice `textDraft` / `setTextDraft` / `clearTextDraft` vào `useMealStore` đã có |
| Hook | `frontend/src/features/meals/hooks/useSubmitMealText.ts` | Mới — `useMutation` wrap Repository, parking draft vào store |
| Components | `frontend/src/features/meals/components/MealTextDescriptionForm.tsx` | Mới — RHF + Zod + `Controller` + Paper `TextInput` multiline + `HelperText` inline |
| Components | `frontend/src/features/meals/components/MealInputMethodActions.tsx` (sửa) | Bật nút "Nhập bằng chữ" (`onEnterText`), gỡ hint "chưa khả dụng" |
| Screens | `frontend/src/features/meals/screens/TextMealInputScreen.tsx` | Mới — `SCR_MEAL_003` |
| Screens | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` (sửa) | Wire `router.push('/log-meal/text')` |
| Routes | `frontend/app/log-meal/text.tsx` | Mới — route mỏng, chỉ render Screen (khớp `app/log-meal/voice.tsx`) |
| i18n | `frontend/src/i18n/locales/{vi,en}.json` (sửa) | +6 key mỗi locale (`meal.text.*`, `errors.VAL-001`); −1 key (`meal.logHome.textInputUnavailable`, đã lỗi thời) |

Không thêm dependency mới (`pnpm audit` không áp dụng), không thêm `EXPO_PUBLIC_*` var, không đổi
`app.json` — US này chạy hoàn toàn on-device, không cần quyền thiết bị nào (spec §6).

### 1.1 Phase 0.5 — Cross-Layer Verification

| Kiểm tra | Kết quả |
| --- | --- |
| Repository method sẵn có chưa | Chưa — `MealTextCaptureRepository` được tạo trong task này (SAD §5.3: không có team BE riêng) |
| Data Source cần mở rộng không | Không — US-1.3 **không có Data Source nào**. Spec §3 xác nhận không có participant `Database`; nội dung text chỉ tồn tại in-memory (BR-US1.3-2) |
| AI provider contract | N/A — spec §8.1: không có API, không gọi network. Lời gọi AI thuộc US-2.1 |
| Spec gap phát hiện | 1 gap — giới hạn độ dài tối đa của mô tả (xem mục 5, Uncertain Areas) |

## 2. AC Mapping (implementation level)

| AC | Implement tại | Cách hoạt động |
| --- | --- | --- |
| AC-1 | `MealTextDescriptionForm` → `TextMealInputScreen.handleSubmit` → `useSubmitMealText` → `mealTextCaptureRepository.captureDescription()` | Nhập mô tả → nút "Gửi" enable → submit → Repository trả `TextMealDraft` (đã `trim`) → lưu vào `useMealStore.textDraft` → Snackbar `meal.text.readyForAi` → quay lại `SCR_MEAL_001`. Không có lời gọi SQLite nào trong đường đi này (BR-US1.3-2) |
| AC-2 | `mealTextDescriptionSchema` + `HelperText` inline trong `MealTextDescriptionForm` | Nội dung rỗng/chỉ khoảng trắng → `.trim().min(1)` fail → `isValid = false` → nút "Gửi" disabled (không điều hướng đi đâu) VÀ `HelperText type="error"` hiển thị `errors.VAL-001` ngay dưới ô nhập. Không dùng modal/popup (§10) |

Fallback: mọi lỗi không xác định → `toAppErrorCode()` trả `SYS-001` → Snackbar, giữ nguyên nội dung
đã nhập để người dùng gửi lại (spec §6 dòng 2).

### 2.1 Cách giải quyết mâu thuẫn giữa §10 (nút disabled) và AC-2 (hiện lỗi khi cố gửi)

Spec §10 yêu cầu nút "Gửi" **disabled mặc định**, còn AC-2 yêu cầu **hiển thị VAL-001 khi cố xác
nhận gửi với nội dung rỗng**. Hai yêu cầu này căng nhau: nếu nút luôn disabled thì `onPress` không
bao giờ chạy và thông báo VAL-001 sẽ là code chết. Cách xử lý đã chọn — giữ nút disabled đúng §10,
đồng thời làm cho VAL-001 **thực sự hiển thị** qua validation của chính ô nhập:

| Đường đi tới VAL-001 inline | Reachable | Cơ chế |
| --- | --- | --- |
| Gõ nội dung rồi xóa hết | Có | `mode: 'onChange'` → resolver chạy mỗi keystroke → `fieldState.error` |
| Gõ chỉ toàn khoảng trắng | Có | `.trim()` chạy trước `.min(1)` → fail → `fieldState.error` |
| Chạm vào ô nhập rồi rời đi mà không gõ gì | Có | `onBlur` gọi thêm `form.trigger('description')` — `mode: 'onChange'` một mình KHÔNG validate field chưa từng thay đổi, nên nếu thiếu dòng này AC-2 sẽ im lặng |
| Bấm nút "Gửi" khi đang rỗng | Không | Nút disabled theo §10 — đây là chủ đích, không phải thiếu sót |
| Repository ném `AppError(VAL-001)` | Không (từ UI) | Guard defence-in-depth theo `security.md`; UI đã chặn trước. Vẫn được render inline qua prop `submitErrorMessageKey` nếu có caller khác trong tương lai |

Kết luận: VAL-001 **không phải code chết** — 3/5 đường đi trên là thao tác người dùng thật và đều
hiển thị lỗi inline dưới ô nhập, đúng câu chữ §10. Chỉ đường đi thứ 4 (bấm nút disabled) là không
reachable, và đó chính là điều §10 yêu cầu. Đề nghị reviewer xác nhận cách diễn giải này (xem mục 5).

## 3. Manual Verification

⚠️ **Phase 8 exit gate CHƯA hoàn tất — không thực hiện được bởi AI trong môi trường này.**
Session này không có iOS simulator/Android emulator và không thao tác được UI, nên 2 AC chưa được
verify trên thiết bị thật. Đây là phần bàn giao cho `US-1.3-IT` (Mode = Manual) chạy trên
environment thật, theo TC sẽ thiết kế ở `US-1.3-TC`. **Không claim AC nào đã pass trên device.**

Những gì AI đã verify được (static + bundle level):

```text
- [x] Bundle thành công (không lỗi resolve module/import) — `npx expo export --platform ios`
      → iOS Bundled 3447ms (1452 modules), 1 hbc bundle 4.65 MB
- [x] `pnpm lint` (eslint) — Pass, 0 warning
- [x] `pnpm format:check` (prettier) — Pass
- [x] `pnpm typecheck` (tsc --noEmit strict) — Pass
- [x] i18n parity vi/en — 47/47 key, 0 lệch
- [ ] AC-1 nhập mô tả → gửi → nhận làm đầu vào — CHƯA (cần thiết bị thật, US-1.3-IT)
- [ ] AC-2 rỗng/khoảng trắng → chặn gửi + lỗi inline VAL-001 — CHƯA (cần thiết bị thật, US-1.3-IT)
```

Ghi chú cho `US-1.3-IT`: bàn phím che ô nhập multiline là rủi ro platform-specific đã xử lý bằng
`KeyboardAvoidingView` nhưng chưa quan sát thực tế — cần verify trên CẢ iOS và Android.

## 4. Compliance Gate Results

### 9a. UI Rules Verification

| UI Rule (spec §10) | Implement | Evidence |
| --- | --- | --- |
| Không có Figma — design theo mô tả `screen-list.md` | Yes | UI dựng theo `SCR_MEAL_003` (ô nhập mô tả + nút gửi + validate rỗng inline); màu thương hiệu lấy qua Paper theme từ `src/theme/tokens.ts`, không hardcode hex (scan 9f mục 6) |
| Nút "Gửi" disabled cho tới khi có ≥1 ký tự không phải khoảng trắng | Yes | `disabled={!isDirty \|\| !isValid \|\| isSubmitting}` + `mode: 'onChange'` + `.trim().min(1)` trong Zod schema |
| Lỗi rỗng hiển thị inline ngay dưới ô nhập, không điều hướng khỏi màn hình | Yes | Paper `HelperText type="error"` đặt ngay sau `TextInput` trong cùng `View`; `handleSubmit` không gọi `router` ở nhánh lỗi |
| Không dùng modal/popup riêng cho lỗi này | Yes | Không có `Dialog`/`Portal`/`Alert.alert` trong feature (scan 9f mục 6). VAL-001 đi vào `HelperText`, KHÔNG vào Snackbar |
| Ô nhập là multi-line (spec §8.5 item 1) | Yes | `multiline` + `numberOfLines={4}` + `minHeight: 120` |

Thuật ngữ spec ↔ code: spec dùng từ "inline", không dùng "modal"/"dialog" → code dùng `HelperText`
trong luồng bố cục thường, đúng thuật ngữ. `testID` đặt theo danh từ spec: `meal-text-description-input`,
`meal-text-description-error`, `meal-text-submit-btn`, `text-meal-input-screen`.

Error case coverage (spec §6): VAL-001 có UI riêng (inline `HelperText`, message lấy từ
`errors.VAL-001` khớp `UserMessage` trong error catalog). SYS-001 dùng message riêng theo catalog
qua Snackbar và **giữ nguyên nội dung đã nhập** — không gộp về `t('common.error')` generic.

### 9b. Data Completeness Check

`N/A cho domain model DB — không có bảng nào liên quan.` US-1.3 không đọc/ghi
`docs/database/schema.md` (BR-US1.3-2: nội dung text là input tạm thời). Kiểm tra tương đương ở mức
type nội bộ:

- `TextMealDraft` có 2 field. `description` được set trong `MealTextCaptureRepository` (đã `trim`)
  và là giá trị người dùng gõ trong `MealTextDescriptionForm`.
- `enteredAt` được set trong Repository nhưng **chưa render ở component nào** — đây là chủ đích, không
  phải bug: nó là metadata hand-off cho US-2.1, sẽ map sang cột `meals.logged_at`
  (`docs/database/schema.md` §meals — cột này Not Null, ISO-8601 UTC). Đối xứng với `recordedAt`
  của `VoiceRecordingDraft` (US-1.2). Nếu reviewer muốn tuyệt đối "0 field không dùng", có thể bỏ
  `enteredAt` và để US-2.1 tự sinh timestamp — xem Questions for Reviewer.
- Enum/status: không áp dụng — US này không có state machine (khác US-1.2 có `RECORDING_STATUS`).

### 9c. Form Rules Self-Audit

Đây là form đầu tiên của dự án. Đối chiếu `common-mistakes-frontend.md` §Forms & Validation:

| Rule | Kết quả | Evidence |
| --- | --- | --- |
| `isDirty` + `isValid` guard | Yes | `disabled={!isDirty \|\| !isValid \|\| isSubmitting}` (`MealTextDescriptionForm` dòng 92) |
| `mode: 'onChange'` để `isValid` cập nhật real-time | Yes | `useForm({ resolver: zodResolver(...), mode: 'onChange' })` |
| Paper input dùng `Controller`, không `register()` | Yes | `<Controller name="description" control={form.control}>`; scan `register(` trả 0 match (9f mục 4) |
| Validation error qua `formState.errors`, không `useState<string>` | Yes | `fieldState.error?.message`. `useState` trong screen chỉ giữ error code của **submit/Snackbar**, không phải validation field-level |
| Field nullable + `.regex()` cần `.or(z.literal(''))` | N/A | Field bắt buộc, không nullable, không dùng `.regex()` |
| `key` prop trên form nhận data động | N/A | Form không nhận data động — luôn khởi tạo rỗng (`defaultValues: { description: '' }`), không có chế độ edit |
| `useWatch()` thay vì `form.watch()` | N/A | Không có field nào cần reactive UI phụ; scan `form.watch(` trả 0 match (9f mục 6) |
| `form.reset()` sau submit thành công | Không áp dụng có chủ đích | Sau khi gửi thành công màn hình điều hướng về `SCR_MEAL_001` và unmount; reset ngay sẽ làm nội dung biến mất trong lúc Snackbar xác nhận còn hiển thị |
| Hint text từ spec | N/A | Spec §10 không định nghĩa hint text nào ngoài thông báo lỗi |

### 9d. Layout & Interaction Audit

- Layout ngang cần `flex-row`: Yes — hàng nút "Giọng nói"/"Nhập bằng chữ" trên `SCR_MEAL_001` đã có
  `flex-row` tường minh (`MealInputMethodActions`); `SCR_MEAL_003` xếp dọc hoàn toàn nên không cần.
- Mọi text bọc trong `<Text>`: Yes — mọi string đi qua Paper `TextInput label/placeholder`,
  `HelperText`, `Button` children, `Snackbar` children hoặc `Appbar.Content title` (Paper tự render
  `Text`). Không có text node trần trong `View`.
- Error state hiển thị rõ ràng: Yes — lỗi validation → `HelperText` inline; lỗi submit → Snackbar.
  Không ẩn UI ở bất kỳ nhánh lỗi nào. Không có `useQuery` trong feature (chỉ mutation) nên không có
  `isError` của query cần xử lý.
- Phần tử tương tác có handler: Yes — `meal-text-input-btn` → `router.push('/log-meal/text')`,
  `meal-text-submit-btn` → `form.handleSubmit(...)`, `text-meal-input-back-btn` → `router.back()`.
  Không còn nút `disabled` cứng nào (hint "chưa khả dụng" đã gỡ).
- SafeAreaView/insets: Yes — `TextMealInputScreen` dùng `Appbar.Header` (Paper tự áp status bar
  inset) + `useSafeAreaInsets().bottom` cho vùng content, tránh double padding top — cùng cách với
  `VoiceRecordingScreen`.
- Shadow 2 platform: N/A — feature không tự set shadow; chỉ dùng elevation mặc định của Paper.
- Keyboard che input: đã xử lý — `KeyboardAvoidingView` với `behavior="padding"` trên iOS
  (`undefined` trên Android vì Android tự adjust). Chưa verify thực tế, xem mục 3.

### 9e. Mandatory Gate — common-mistakes-frontend.md Cross-Reference

| Subsection đã scan | Kết quả | Evidence |
| --- | --- | --- |
| Flex layouts | Yes | Không có layout ngang thiếu `flex-row`; mọi text bọc `<Text>`; error state có UI (xem 9d) |
| Dropdowns / Menu | N/A | Feature không có dropdown/picker |
| Filters / List screens | N/A | Không có `FlatList`/filter trong US này |
| Forms | Yes | `isDirty`+`isValid` guard, `Controller` cho Paper input, không có nullable field — chi tiết đầy đủ ở 9c |
| Navigation | Yes | `SCR_MEAL_003` reachable từ `meal-text-input-btn` (`router.push('/log-meal/text')`, scan 9f mục 7); không có Dialog/modal nào cần mount; mọi file mới đều có consumer (scan 9f mục 5) |
| i18n | Yes | 5 lời gọi `t(...)` trong code US-1.3, 0 string hardcode (scan 9f mục 2); parity vi/en = 47/47 |
| Repository / Data layer (ADR-004) | Yes | Screen/Component/Hook/Store không import Data Source nào (scan 9f mục 3) — thực tế US này không có Data Source. Nén ảnh trước khi gửi AI: N/A (không có ảnh). Network check trước khi gọi AI: N/A — spec §8.1 xác nhận US-1.3 không gọi network; NFR1 check thuộc US-2.1 |
| Environment vars | Yes | Không thêm `EXPO_PUBLIC_*` var → `.env.example` không đổi; không có API key mới (`git diff` trên `.env.example`/`app.json`/`package.json` rỗng) |
| TypeScript & Code Quality | Yes | `interface` cho object shape, không dùng keyword `enum`, path alias `@/`, không có `any` (scan 9f mục 6), không thêm dependency |
| Styling & Design System | Yes | Không hardcode `#FF7F50` (scan 9f mục 6); spacing theo scale Tailwind 4px (`gap-4`, `px-4`, `pt-4`) |
| React Native Platform-specific | Yes | Không dùng `Alert.alert`/`TouchableOpacity` (scan 9f mục 6); `KeyboardAvoidingView` cho form; style object của input đặt ở module scope, không tạo mới mỗi render; không lạm dụng memoization |

### 9f. Automated Code Violation Scan

```text
$ grep -rn "console\.\(log\|error\|warn\)" src/features/meals/ app/log-meal/
(no output — clean)

$ grep -Prn "[\x{0080}-\x{FFFF}]" src/features/meals/components/ src/features/meals/screens/ \
    app/log-meal/ | grep -v "i18n" | grep -vE "^[^:]+:[0-9]+: *(\*|/\*|//)"
(no output — clean)
# Ghi chú: chạy KHÔNG lọc comment thì có hit, toàn bộ là JSDoc/line comment trích thuật ngữ spec
# (§10, "Kết thúc", SCR_MEAL_003...) — không phải string hiển thị. Lệnh trên loại các dòng đó.

$ grep -rn "SqliteMealDataSource\|ImageFileDataSource\|ImagePickerDataSource\
\|AudioRecordingDataSource\|AIServiceClient" src/features/meals/screens/ \
    src/features/meals/components/ src/features/meals/hooks/ src/features/meals/store.ts app/
(no output — clean, ADR-004 tôn trọng)

$ grep -rn "register(" src/features/meals/components/ src/features/meals/screens/
(no output — clean)

$ grep -rn "import.*MealTextDescriptionForm\|import.*TextMealInputScreen\
\|import.*useSubmitMealText\|import.*MealTextCaptureRepository\
\|import.*mealTextDescriptionSchema" src/ app/
src/features/meals/screens/TextMealInputScreen.tsx:9:import { MealTextDescriptionForm } from '../components/MealTextDescriptionForm';
src/features/meals/screens/TextMealInputScreen.tsx:10:import { useSubmitMealText } from '../hooks/useSubmitMealText';
src/features/meals/components/MealTextDescriptionForm.tsx:7:import { mealTextDescriptionSchema, type MealTextDescriptionFormData } from '../schemas';
src/features/meals/hooks/useSubmitMealText.ts:2:import { mealTextCaptureRepository } from '../repositories/MealTextCaptureRepository';
app/log-meal/text.tsx:1:import { TextMealInputScreen } from '@/features/meals/screens/TextMealInputScreen';
--- mọi file mới đều có consumer = không có code unreachable

$ grep -rn "Alert.alert\|TouchableOpacity\|#FF7F50\|: any\b\|form.watch(" src/features/ app/
(no output — clean)

$ grep -rn "onEnterText\|/log-meal/text" src/ app/
src/features/meals/screens/LogMealHomeScreen.tsx:57:            onEnterText={() => router.push('/log-meal/text')}
src/features/meals/components/MealInputMethodActions.tsx:11:  onEnterText: () => void;
src/features/meals/components/MealInputMethodActions.tsx:26:  onEnterText,
src/features/meals/components/MealInputMethodActions.tsx:68:          onPress={onEnterText}
--- entry point wired từ SCR_MEAL_001, không tạo home screen thứ hai

$ node -e "i18n key parity vi.json vs en.json"
vi keys: 47 | en keys: 47
missing in en.json: (none)
missing in vi.json: (none)
US-1.3 keys: errors.VAL-001 | meal.text.descriptionLabel | meal.text.descriptionPlaceholder
             | meal.text.errors.tooLong | meal.text.readyForAi | meal.text.title

$ grep -rn "textInputUnavailable" src/ app/
(no output — key lỗi thời đã gỡ khỏi cả code lẫn 2 locale, không để lại orphan key)

$ git diff --name-only -- frontend/.env.example frontend/app.json frontend/package.json
(no output — không đổi env/dependency/native config)
```

Actor Coverage: spec §3 có 1 actor duy nhất (Người dùng cuối, ADR-008 không có role/auth) → code
không có nhánh phân quyền nào. 1/1 khớp. Không có external actor (US này không cần quyền thiết bị).

### 9g. Pre-commit gates

```text
$ cd frontend && pnpm lint && pnpm format:check && pnpm typecheck
> nutriaitracker@0.1.0 lint /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> eslint .

> nutriaitracker@0.1.0 format:check /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> prettier --check "**/*.{ts,tsx,json}"

Checking formatting...
All matched files use Prettier code style!

> nutriaitracker@0.1.0 typecheck /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> tsc --noEmit

$ npx expo export --platform ios
Starting Metro Bundler
iOS Bundled 3447ms node_modules/expo-router/entry.js (1452 modules)

› ios bundles (1):
_expo/static/js/ios/entry-2416ed1d6b6d57594eb21c9ea2942017.hbc (4.65 MB)

› Files (1):
metadata.json (1.84 kB)

Exported: dist

ALL GATES PASS
```

Thư mục `dist/` sinh ra bởi lệnh export đã được xóa sau khi verify (đã có trong `.gitignore`).

## 5. AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 82% _(cập nhật 2026-07-26 từ 78% — xem lý do)_
- **Lý do**: Cả 2 AC đều có đường code tương ứng, form tuân thủ đầy đủ pattern bắt buộc
  (RHF + Zod + `Controller` + `isDirty`/`isValid` guard), Repository Pattern giữ nguyên và mọi static
  gate (lint/format/typecheck/bundle) pass. Hai rủi ro giả định lớn nhất đã được gỡ bằng quyết định
  của human ngày 2026-07-26 (giữ nút disabled + chốt 500 ký tự) và ghi vào spec v1.1, nên code không
  còn chạy trên diễn giải riêng của AI — đây là lý do tăng từ 78% lên 82%. Điểm trừ còn lại:
  (1) chưa verify được trên thiết bị thật — đặc biệt hành vi bàn phím với ô multiline khác nhau giữa
  iOS/Android; (2) bước hand-off sang US-2.1 vẫn là seam (draft in-memory + `TODO(US-2.1)`), chưa có
  màn hình đích thật nên không chứng minh được đầu-cuối rằng "hệ thống nhận nội dung làm đầu vào".
- **Self-Check**:
  - [x] Output matches acceptance criteria (2/2 AC có implementation path — xem mục 2)
  - [x] Referenced correct source documents (US-1.3_spec.md, screen-list.md, error-catalog.md, SAD ADR-002/004/008, US-1.2-FE-output.md làm precedent)
  - [x] Repository Pattern (ADR-004) tôn trọng — scan 9f xác nhận
  - [x] i18n đầy đủ 2 locale (47/47), không hardcode string
  - [x] Mở rộng feature module có sẵn, không tạo home screen/store/error contract song song
  - [x] Không viết automated test (ADR-009), không commit, không sửa tracking file
  - [ ] Manual device verification (Phase 8) — CHƯA thực hiện, bàn giao `US-1.3-IT`
  - [x] Pre-commit gates pass
- **Uncertain Areas**:
  - ~~**Spec gap — giới hạn độ dài tối đa**~~ — **ĐÃ CHỐT 2026-07-26**: giữ 500 ký tự, cưỡng chế tại
    ô nhập, không phát sinh error path. Ghi vào spec v1.1 §9. Code không đổi; đã gỡ nhãn "SPEC GAP /
    pending BA confirmation" khỏi comment của `MEAL_TEXT_MAX_LENGTH`.
  - ~~**Diễn giải §10 ↔ AC-2**~~ — **ĐÃ CHỐT 2026-07-26**: giữ nút "Gửi" disabled; VAL-001 hiển thị
    qua validation của ô nhập. Ghi vào spec v1.1 §10.1 kèm bảng 4 thao tác để `US-1.3-TC` bám theo.
    Code không đổi.
  - **`enteredAt` chưa được render** ở component nào (xem 9b) — hợp lệ theo thiết kế hand-off nhưng
    là ngoại lệ của rule "mọi field trong `types.ts` phải được dùng".
  - **Repository async cho thao tác thuần in-memory**: `captureDescription` trả `Promise` dù không có
    I/O. Chủ đích để seam khớp hình dạng US-2.1 sẽ thay thế (lời gọi AI bất đồng bộ) và đồng nhất với
    `MealVoiceCaptureRepository`. Có thể bị coi là over-engineering nếu reviewer muốn tối giản.
- **Questions for Reviewer**:
  - ~~Xác nhận cách giải quyết mâu thuẫn §10 ↔ AC-2~~ — **ĐÃ TRẢ LỜI 2026-07-26**: giữ disabled.
  - ~~Chốt giới hạn độ dài tối đa~~ — **ĐÃ TRẢ LỜI 2026-07-26**: 500 ký tự. Câu hỏi phụ "có cần bộ
    đếm ký tự không" chưa được trả lời — hiện KHÔNG hiển thị bộ đếm.
  - Giữ `enteredAt` trong `TextMealDraft` (map sang `meals.logged_at` ở US-2.1) hay bỏ để US-2.1 tự
    sinh timestamp lúc lưu?
  - Sau khi gửi thành công, hiện quay lại `SCR_MEAL_001` kèm Snackbar xác nhận — giống cách US-1.2 đã
    làm. Đúng ý cho tới khi US-2.1 có `SCR_AI_001` (`TODO(US-2.1)` đã đánh dấu chỗ nối)?
  - Đã gỡ hint `meal.logHome.textInputUnavailable` và `testID="meal-other-methods-hint"` trên
    `SCR_MEAL_001` vì nhập text nay đã khả dụng. Xác nhận không có TC nào đang dựa vào testID đó
    (grep toàn repo hiện trả 0 match ngoài chính component).
- **Recommendation**: 2/5 câu hỏi đã chốt (xem trên) và đã ghi vào spec v1.1 — 3 câu còn lại đều
  không chặn. Review code, sau đó unblock `US-1.3-TC` để thiết kế IT test case **bám theo bảng 4
  thao tác ở spec §10.1**, rồi `US-1.3-IT` chạy manual verify 2 AC trên thiết bị thật (iOS + Android).

## 6. Ghi chú ngoài phạm vi task

- `frontend/src/features/meals/components/MealInputMethodActions.tsx`: gỡ `HelperText`
  "Nhập bằng chữ sẽ có ở bản cập nhật sau." (`testID="meal-other-methods-hint"`) và key i18n
  `meal.logHome.textInputUnavailable` ở cả 2 locale. Đây là placeholder do US-1.2 để lại cho đúng
  US-1.3; giữ lại sẽ mâu thuẫn với UI mới. Ảnh hưởng tới `SCR_MEAL_001` (thuộc US-1.1/US-1.2) nên ghi
  nhận ở đây.
- `frontend/src/lib/errors.ts`: mở rộng `ERROR_CODES` thêm `VAL-001` thay vì tạo contract mới. File
  `src/features/meals/errors.ts` (contract riêng của US-1.1 với `MealCaptureError`) **không đụng tới**
  — hiện dự án đang tồn tại song song 2 error contract do US-1.1 và US-1.2 tạo độc lập. Không hợp
  nhất trong task này vì sẽ chạm code ngoài phạm vi US-1.3; đề xuất tạo 1 CR/refactor riêng để gộp
  về `AppError` duy nhất. **Quyết định 2026-07-26: chấp nhận nợ kỹ thuật, xử lý sau** — không chặn
  US-1.3. Cần tạo CR trước khi có US thứ 3 chạm vào error handling để tránh contract thứ 3.
- `frontend/src/features/meals/schemas.ts`: file này lần đầu được tạo cho feature `meals` (US-1.1 và
  US-1.2 đều không có form). Các US sau (vd. re-prompt US-2.2) nên thêm schema vào cùng file này.

## 7. Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-26 | Implement US-1.3-FE theo skill `frontend-feature` (Phase 0 → 10). Phase 8 device verification bàn giao `US-1.3-IT`. | AI (frontend-feature) |
| 1.1 | 2026-07-26 | Ghi nhận quyết định của human cho 2 câu hỏi chặn: giữ nút "Gửi" disabled, chốt 500 ký tự → đưa vào spec v1.1 (§9, §10.1). Gộp error contract: chấp nhận nợ kỹ thuật, xử lý sau. Code không đổi ngoài comment `MEAL_TEXT_MAX_LENGTH`. Confidence 78% → 82%. | AI |
