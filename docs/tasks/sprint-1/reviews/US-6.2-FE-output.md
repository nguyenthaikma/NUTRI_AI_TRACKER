# US-6.2-FE Output — Thiết lập DailyGoal thủ công (Frontend RN)

> **Task**: US-6.2-FE | **Type**: Code (FE) | **Mode**: AI | **Sprint**: Sprint 1
> **Spec**: `docs/spec/US-spec/US-6.2_spec.md` (v1.0, 2026-07-25)
> **Skill**: `frontend-feature` | **Date**: 2026-07-26

## 1. Scope Delivered

Dựng màn hình `SCR_SETTINGS_002` (DailyGoalForm) cho phép nhập/chỉnh sửa 4 chỉ số Calories, Protein,
Fat, Carbs và ghi xuống bảng `daily_goals` của `expo-sqlite`, cùng entry point từ `SCR_SETTINGS_001`.

Đây là **US đầu tiên ghi dữ liệu thật xuống bảng SQL** trong `docs/database/schema.md` (US-1.1/1.2/1.3
chỉ giữ draft trong memory, US-6.1 dùng key-value store). Vì vậy phạm vi bao gồm cả việc dựng kết nối
SQLite dùng chung và tạo bảng `daily_goals` — trước task này chưa có bảng nào tồn tại.

| Layer | File | Ghi chú |
| --- | --- | --- |
| DB connection | `frontend/src/data/datasources/SqliteDatabase.ts` | Mới — 1 handle `nutriaitracker.db` dùng chung cho mọi SQLite Data Source |
| Data Source | `frontend/src/data/datasources/SqliteDailyGoalDataSource.ts` | Mới — DDL `daily_goals`, `findGoal()`, `upsertGoal()` (UPSERT theo `id = 1`) |
| Data Source | `frontend/src/data/datasources/SqliteMealDataSource.ts` (sửa) | Bỏ `openDatabaseSync` cục bộ + `export { db }`, trỏ sang `SqliteDatabase` — vẫn là skeleton của US-2.x |
| Error contract | `frontend/src/lib/errors.ts` (sửa) | Thêm `DAILY_GOAL_INVALID_VALUE: 'VAL-002'`, `DAILY_GOAL_SAVE_FAILED: 'SETTINGS-002'` |
| Types | `frontend/src/features/goals/types.ts` | Mới — `DailyGoal`, `DailyGoalMacro`, `DailyGoalMacroField` |
| Constants | `frontend/src/features/goals/constants.ts` | Mới — `DAILY_GOAL_MACRO_FIELDS` (4 field theo thứ tự §8.5), `DAILY_GOAL_INPUT_MAX_LENGTH` |
| Schemas | `frontend/src/features/goals/schemas.ts` | Mới — `dailyGoalFormSchema` (string → number, VAL-002), `dailyGoalRowSchema` (boundary cho row đọc từ DB) |
| Repository | `frontend/src/features/goals/repositories/DailyGoalRepository.ts` | Mới — participant `DailyGoalService` (spec §3); seam duy nhất tới Data Source (ADR-004) |
| Hooks | `frontend/src/features/goals/hooks/useDailyGoal.ts` | Mới — `useQuery` đọc goal + `goalKeys` factory |
| Hooks | `frontend/src/features/goals/hooks/useSaveDailyGoal.ts` | Mới — `useMutation` UPSERT + cập nhật/invalidate cache |
| Components | `frontend/src/features/goals/components/DailyGoalForm.tsx` | Mới — RHF + Zod + `Controller`, 4 numeric input, VAL-002 inline |
| Screens | `frontend/src/features/goals/screens/DailyGoalFormScreen.tsx` | Mới — `SCR_SETTINGS_002` |
| Routes | `frontend/app/settings/daily-goal.tsx` | Mới — route mỏng, chỉ render Screen |
| Entry point | `frontend/src/features/settings/screens/SettingsHomeScreen.tsx` (sửa) | Thêm section "Mục tiêu hằng ngày" + nút `open-daily-goal-btn` → `router.push('/settings/daily-goal')` |
| i18n | `frontend/src/i18n/locales/{vi,en}.json` (sửa) | +12 key mỗi locale (`settings.dailyGoal.*`, `errors.VAL-002`, `errors.SETTINGS-002`) |

Không thêm dependency (`package.json` không đổi), không thêm `EXPO_PUBLIC_*` var, không đổi
`app.json`/`app.config.ts`. US này chạy hoàn toàn on-device, không gọi network (spec §8.1), không cần
quyền thiết bị nào (spec §6).

### 1.1 Phase 0.5 — Cross-Layer Verification

| Kiểm tra | Kết quả |
| --- | --- |
| Repository method sẵn có chưa | Chưa — `DailyGoalRepository` tạo trong task này (SAD §5.3: không có team BE riêng) |
| Data Source cần mở rộng không | Có — chưa có Data Source SQL nào chạy thật. `SqliteMealDataSource` là skeleton rỗng và thuộc domain `meals`, nên tạo `SqliteDailyGoalDataSource` riêng và tách handle DB dùng chung ra `SqliteDatabase` |
| Bảng `daily_goals` đã tồn tại trên thiết bị chưa | Chưa — chưa có migration/init nào từng chạy. Data Source tự `CREATE TABLE IF NOT EXISTS` (idempotent, lazy) — xem quyết định #2 mục 2.2 |
| Dependency mới có cần không | Không — `expo-sqlite ~15.1.4` đã cài từ `FOUND-RN-SETUP`; dùng async API (`execAsync`/`getFirstAsync`/`runAsync`) có sẵn |
| AI provider contract | N/A — spec §8.1: không có API, không gọi network |
| Spec gap phát hiện | 2 gap — giới hạn độ dài input và hành vi khi ĐỌC goal thất bại. Đã quyết định, xem mục 2.2 |

## 2. AC Mapping (implementation level)

| AC | Implement tại | Cách hoạt động |
| --- | --- | --- |
| AC-1 (thiết lập lần đầu) | `DailyGoalForm.tsx:14-33` (form trống) → `DailyGoalFormScreen.tsx:57-67` → `useSaveDailyGoal.ts:17` → `DailyGoalRepository.ts:52-77` → `SqliteDailyGoalDataSource.ts:88-116` | `daily_goals` rỗng → `useDailyGoal` trả `null` → form mở trống (không bịa default) → submit → nhánh INSERT của UPSERT ghi row `id = 1` với `created_at = updated_at = now` |
| AC-2 (cập nhật goal đã có) | `DailyGoalForm.tsx:22-32` (pre-fill) + `DailyGoalFormScreen.tsx:31-42` (`formKeyOf`) → cùng đường ghi như AC-1 | `useDailyGoal` trả goal → `toFormValues()` đổ 4 giá trị vào `defaultValues` → submit → nhánh `ON CONFLICT(id) DO UPDATE` ghi đè 4 macro + `updated_at`, **giữ nguyên `created_at`**. Không có nhánh if/else "tạo hay sửa" ở code — DB lo (BR-US6.2-1) |
| AC-3 (giá trị không hợp lệ) | `schemas.ts:19-33` (rule) → `DailyGoalForm.tsx:66-98` (hiển thị) + `:104` (chặn lưu) | Zod bắt rỗng/whitespace/không phải số/âm/`Infinity`, tất cả trả về đúng 1 key `errors.VAL-002`; `HelperText` render inline ngay dưới đúng field lỗi (không modal); nút Lưu `disabled={!isDirty \|\| !isValid \|\| isSubmitting}` nên không thể submit khi còn field sai. Bảng kết quả 12 case thật ở mục 4 (9f) |
| AC-4 (lưu thất bại) | `DailyGoalRepository.ts:66-72` (throw) → `DailyGoalFormScreen.tsx:60-66` (Snackbar) | Data Source throw → Repository bọc thành `AppError('SETTINGS-002')` → `onError` set `errorCode` → Snackbar hiện message SETTINGS-002. Form **không** bị unmount/reset ở nhánh lỗi (chỉ `key` đổi khi `storedGoal` đổi, mà lưu thất bại thì cache không đổi) → giá trị user vừa nhập còn nguyên để thử lại |

### 2.1 BR Mapping

| BR | Implement tại | Bằng chứng |
| --- | --- | --- |
| BR-US6.2-1 (singleton, insert lần đầu / update các lần sau) | `SqliteDailyGoalDataSource.ts:28-38` (`CHECK (id = 1)`) + `:44-55` (UPSERT) | Test SQLite thật ở mục 4 (9f): sau 2 lần lưu `COUNT(*) = 1`, `created_at` giữ nguyên, `updated_at` đổi; `INSERT` với `id = 2` bị DB từ chối |
| BR-US6.2-2 (số và không âm) | 3 lớp: `schemas.ts:19-33` (UI) → `DailyGoalRepository.ts:56-63` (Repository) → `CHECK (x >= 0)` (DB) | 12 case Zod + case DB từ chối `calories = -1`, cả hai paste ở mục 4 (9f) |
| BR-US6.2-3 (áp dụng từ thời điểm lưu, không hồi tố) | `useSaveDailyGoal.ts:19-23` | Mutation `setQueryData` + `invalidateQueries(goalKeys.all)` → mọi reader sau này (Dashboard US-4.1) đọc goal mới. Không có code nào đọc lại `meals` đã log để tính lại — không thể hồi tố |

### 2.2 Bốn quyết định đã chốt (giả định của task này)

| # | Vấn đề | Quyết định | Ghi ở đâu trong code |
| --- | --- | --- | --- |
| 1 | Feature module đặt ở đâu — `settings` (đã có) hay `goals` (mới) | Tạo `src/features/goals/`. Lý do: `daily_goals` là domain entity riêng sẽ được **Dashboard (US-4.1)** đọc, không chỉ Settings — để trong `settings` sẽ buộc Dashboard import chéo feature. `form-patterns.md` của chính skill cũng dùng `features/goals/` cho form này. Screen vẫn nằm dưới route `app/settings/daily-goal.tsx` đúng nhóm điều hướng | Cấu trúc thư mục; xem câu hỏi cho reviewer mục 5 |
| 2 | Tạo bảng `daily_goals` lúc nào — migration lúc boot hay lazy | Lazy: `ensureSchema()` chạy `CREATE TABLE IF NOT EXISTS` 1 lần/session, được await trong mỗi thao tác. Không thêm bước init ở `app/_layout.tsx` vì dự án chưa có cơ chế migration nào và US này là US đầu tiên chạm bảng SQL | `SqliteDailyGoalDataSource.ts:57-67` |
| 3 | Giới hạn độ dài input — spec §9 không nêu max | `maxLength = 7` ký tự (tới 9.999.999) trên cả 4 input. Lý do: `.claude/rules/security.md` yêu cầu max length cho mọi string input; 7 chữ số cao hơn mọi mục tiêu thực tế nhưng chặn được chuỗi dán 500 chữ số | `constants.ts:38-44` (JSDoc nêu rõ đây là quyết định ngoài spec) |
| 4 | ĐỌC goal thất bại — spec §6 chỉ định nghĩa lỗi GHI | Vẫn render form (trống) + Snackbar SYS-001, không chặn màn hình. Lý do: ẩn form khi đọc lỗi sẽ khiến user không thể thiết lập goal — đúng tinh thần `common-mistakes-frontend.md` ("component ẩn hoàn toàn khi lỗi") và §6 dòng SYS-001 | `DailyGoalFormScreen.tsx:28-29` (JSDoc), `:53-56` |

Quyết định #1 và #3 cần reviewer xác nhận — xem mục 5.

### 2.3 Vì sao VAL-002 không thể lọt qua

Ba lớp độc lập, không lớp nào phụ thuộc quy ước của lớp khác:

1. **UI** — `dailyGoalFormSchema` với `mode: 'onChange'`; nút Lưu disabled khi `!isValid`. Thứ tự
   check trong schema có chủ đích: `.trim().min(1)` chạy TRƯỚC `.coerce.number()`, vì `Number('')` và
   `Number('   ')` đều bằng `0` — coerce trước sẽ biến ô trống thành mục tiêu hợp lệ bằng 0 và phá vỡ
   nửa "bắt buộc" của §9. `.finite()` chặn `Infinity` (mà `.nonnegative()` sẽ cho qua).
2. **Repository** — `dailyGoalRowSchema.safeParse()` trước khi ghi, throw `AppError('VAL-002')` nếu
   sai. Đây là defence-in-depth cho caller không phải form (`.claude/rules/security.md`).
3. **DB** — `CHECK (calories >= 0)` … trên cả 4 cột theo `schema.md`.

Hệ quả: đường VAL-002 qua UI luôn là inline; nếu VAL-002 nổi lên tới Snackbar thì nghĩa là lớp 1 và
lớp 2 bất đồng — một bug, và nó vẫn hiện **đúng message VAL-002 của catalog**, không phải thông báo
generic.

## 3. Manual Verification

⚠️ **Phase 8 exit gate CHƯA hoàn tất — không thực hiện được bởi AI trong môi trường này.**
Session này không có iOS simulator/Android emulator và không thao tác được UI, nên 4 AC chưa được
verify trên thiết bị thật. Bàn giao cho `US-6.2-IT` (Mode = Manual) theo TC sẽ thiết kế ở
`US-6.2-TC`. **Không claim AC nào đã pass trên device.**

Những gì AI đã verify được (static + SQL + bundle level):

```text
- [x] Bundle thành công — `npx expo export --platform ios`
      → ios bundles (1): entry-8980d1a8b1a30fd4280a86b3392d88d8.hbc (4.74 MB)
- [x] DDL + UPSERT chạy thật trên SQLite 3.50.4 — singleton giữ đúng, created_at bảo toàn
- [x] 12 case validation VAL-002 chạy thật qua Zod — đúng kỳ vọng 12/12
- [x] Code US-6.2 thực sự vào được bundle (DDL, UPSERT, testID, route, i18n key, error code)
- [x] `pnpm lint` (eslint) — Pass, 0 warning
- [x] `pnpm format:check` (prettier) — Pass
- [x] `pnpm typecheck` (tsc --noEmit strict) — Pass
- [x] i18n parity vi/en — 66/66 key, thứ tự giống nhau, 0 value rỗng
- [ ] AC-1 lần đầu: form trống → nhập → lưu → goal được tạo — CHƯA (cần thiết bị thật, US-6.2-IT)
- [ ] AC-2 lần sau: form pre-fill → sửa → lưu → goal cập nhật — CHƯA (cần thiết bị thật)
- [ ] AC-3 nhập âm/không phải số → VAL-002 inline + nút Lưu disabled — CHƯA (cần thiết bị thật)
- [ ] AC-4 ghi DB thất bại → SETTINGS-002 + form giữ nguyên giá trị — CHƯA (cần thiết bị thật)
```

Ghi chú cho `US-6.2-TC`/`US-6.2-IT`:

- **AC-2 cần chạy SAU AC-1 trên cùng thiết bị** (không xoá app giữa 2 lần) — nếu gỡ app thì
  `nutriaitracker.db` mất và AC-2 lại thành AC-1.
- **AC-3**: bàn phím numeric trên iOS **không có dấu trừ**, nên nhập số âm bằng cách gõ tay khó
  trigger. Cách chắc chắn: **dán** (paste) chuỗi `-5` vào ô, hoặc dán `abc`. Android numeric keyboard
  có thể khác — verify cả 2 platform. Case ô để trống rồi bấm ra ngoài (blur) cũng phải hiện VAL-002.
- **AC-4** khó trigger tự nhiên (spec §6 ghi "hiếm — lỗi storage"). Cách gợi ý: tạm sửa
  `SqliteDailyGoalDataSource.upsertGoal` thành `throw new Error('forced')` trong 1 lần chạy dev, xác
  nhận Snackbar hiện SETTINGS-002 **và 4 ô vẫn giữ nguyên giá trị vừa nhập**, rồi revert.
- Kiểm tra thêm giá trị `0` là **hợp lệ** (spec nói `≥ 0`, không phải `> 0`) — dễ bị hiểu nhầm thành
  lỗi khi test.
- Verify trên CẢ iOS và Android: `KeyboardAvoidingView` chỉ bật `behavior="padding"` trên iOS, nên
  hành vi bàn phím che ô Carbs (ô cuối) khác nhau giữa 2 platform.

## 4. Compliance Gate Results

### 9a. UI Rules Verification

| UI Rule (spec §10) | Implement | Evidence |
| --- | --- | --- |
| Không có Figma — design theo mô tả `screen-list.md` (`SCR_SETTINGS_002`) | Yes | Màn hình dựng theo mô tả "Form nhập/chỉnh sửa DailyGoal; ngăn lưu khi giá trị không hợp lệ". Màu thương hiệu qua Paper theme, không hardcode hex (scan 9f) |
| 4 ô nhập số, dùng numeric keyboard trên mobile | Yes | `keyboardType="numeric"` trên cả 4 `TextInput` (`DailyGoalForm.tsx:89`), render từ `DAILY_GOAL_MACRO_FIELDS` đúng thứ tự §8.5: Calories → Protein → Fat → Carbs |
| Pre-fill giá trị hiện tại nếu đã từng thiết lập | Yes | `toFormValues(storedGoal)` (`DailyGoalForm.tsx:22-33`) + `key={formKeyOf(...)}` ở screen để pre-fill không bị "đóng băng" ở lần render đầu |
| Form trống nếu chưa từng thiết lập, không có default giả định | Yes | `EMPTY_FORM_VALUES` = 4 chuỗi rỗng (`DailyGoalForm.tsx:14-19`). Không có số 0 mặc định — khác với ví dụ trong `form-patterns.md` (`{ calories: 0, ... }`), cố ý lệch vì §10 cấm default giả định |
| Nút "Lưu" disabled cho tới khi cả 4 field hợp lệ | Yes | `disabled={!isDirty \|\| !isValid \|\| isSubmitting}` (`DailyGoalForm.tsx:104`) + `mode: 'onChange'` (`:57`) để `isValid` cập nhật real-time |
| Validation lỗi inline ngay dưới field, KHÔNG modal/popup | Yes | Paper `HelperText type="error"` ngay dưới mỗi input (`DailyGoalForm.tsx:95-97`). Không có `Dialog`/`Portal`/`Alert.alert` trong feature (scan 9f) |

Thuật ngữ spec ↔ code: spec §10 và §6 dùng từ "inline" cho VAL-002 và không dùng từ
"modal"/"dialog" ở bất kỳ đâu → code không có overlay nào. `testID` đặt theo danh từ spec dùng
(`daily-goal-*`).

Error case coverage (spec §6):

| Error case | Xử lý UI cụ thể | Không phải generic |
| --- | --- | --- |
| VAL-002 | `HelperText` inline dưới đúng field lỗi + nút Lưu disabled | Message riêng `errors.VAL-002` khớp cột `UserMessage` của `error-catalog.md` dòng 46 |
| SETTINGS-002 | Snackbar `daily-goal-error-snackbar`, form giữ nguyên giá trị | Message riêng `errors.SETTINGS-002` khớp catalog dòng 47 |
| SYS-001 | Cùng Snackbar, là fallback của `toAppErrorCode()` | Message riêng theo catalog — KHÔNG gộp về `t('common.error')` |

### 9b. Data Completeness Check

Repository method của task này đọc/ghi bảng `daily_goals` — đây là US đầu tiên có DB thật, nên
so khớp từng cột:

| Cột `schema.md` | Trong `types.ts` | Trong `DailyGoalRow` (Data Source) | Được render | Ghi chú |
| --- | --- | --- | --- | --- |
| `id` | Không | Có | Không | Hằng số `SINGLETON_ID = 1`, không phải dữ liệu người dùng (BR-US6.2-1) — §8.5 không liệt kê là screen field |
| `calories` | Có | Có | `daily-goal-calories-input` | |
| `protein` | Có | Có | `daily-goal-protein-input` | |
| `fat` | Có | Có | `daily-goal-fat-input` | |
| `carbs` | Có | Có | `daily-goal-carbs-input` | |
| `created_at` | Không | Có | Không | Do Data Source ghi (`new Date().toISOString()`), §8.5 không liệt kê là screen field — cố ý KHÔNG đưa vào `types.ts` để không tạo field định nghĩa mà không render |
| `updated_at` | Không | Có | Không | Như trên |

Ngược lại — mọi field trong `types.ts` đều được dùng:

| Type/field | Được dùng ở đâu | Kết quả |
| --- | --- | --- |
| `DailyGoal.calories/protein/fat/carbs` | `DailyGoalForm` (4 input), Repository, hook, `formKeyOf` | Dùng |
| `DailyGoalMacro` | `DailyGoalMacroField.name` — buộc tên field khớp key của `DailyGoal` | Dùng |
| `DailyGoalMacroField.name` | `Controller name` + `key` + `form.trigger()` (`DailyGoalForm.tsx:68-69, 92`) | Dùng |
| `DailyGoalMacroField.labelKey` | `TextInput label` (`DailyGoalForm.tsx:81`) | Dùng |
| `DailyGoalMacroField.testID` | `TextInput testID` (`DailyGoalForm.tsx:90`) | Dùng |
| `DailyGoalMacroField.errorTestID` | `HelperText testID` (`DailyGoalForm.tsx:95`) | Dùng |

Enum/status: không có cột enum nào trong `daily_goals`. Kiểu dữ liệu khớp `schema.md`: 4 cột `REAL`
→ `number` ở FE (chấp nhận số thập phân, ví dụ `150.5` — đã test ở 9f), 2 cột timestamp `TEXT` →
ISO-8601 UTC qua `toISOString()`.

### 9c. Form Rules Self-Audit

| Rule | Kết quả | Evidence |
| --- | --- | --- |
| `isDirty` + `isValid` guard trên submit | Yes | `disabled={!isDirty \|\| !isValid \|\| isSubmitting}` (`DailyGoalForm.tsx:104`) |
| Paper input dùng `Controller`, không `register()` | Yes | 4 input đều bọc `Controller` (`DailyGoalForm.tsx:66-100`); scan `register(` trả 0 match (9f) |
| Field nullable + `.regex()` cần `.or(z.literal(''))` | N/A | Không có field nullable và không dùng `.regex()`. Cả 4 field bắt buộc (§9); rỗng bị `.trim().min(1)` chặn với đúng key VAL-002, không phải message mặc định của Zod |
| `key` prop trên component nhận data động | Yes | `key={formKeyOf(storedGoal.data ?? null)}` (`DailyGoalFormScreen.tsx:88`). Key derive từ **giá trị** goal chứ không phải `dataUpdatedAt`, để refetch nền trả về cùng dữ liệu không xoá mất chữ user đang gõ |
| `useWatch()` thay `form.watch()` | N/A | Không có field nào cần reactive UI phụ thuộc field khác. Scan `form.watch(` trả 0 match (9f) |
| Validation error qua `formState.errors`, không `useState<string>` | Yes | Lỗi field đọc từ `fieldState.error` của `Controller` (`DailyGoalForm.tsx:71`). `useState` trong screen chỉ giữ **error code của mutation/query** cho Snackbar, không phải lỗi validation field-level |
| `mode: 'onChange'` | Yes | `DailyGoalForm.tsx:57` |
| `form.reset()` sau submit thành công | N/A có chủ đích | Màn hình `router.back()` sau khi lưu; reset về rỗng sẽ mâu thuẫn §10 (form phải pre-fill giá trị hiện tại). Sau khi lưu, `formKeyOf` đổi → form remount với giá trị mới, `isDirty` về `false` — hiệu ứng đúng như reset-về-giá-trị-đã-lưu |

Thêm 1 guard không thuộc form: `onBlur` gọi `form.trigger(field)` (`DailyGoalForm.tsx:85-92`) — vì
`mode: 'onChange'` không validate field mà user chỉ focus rồi rời đi, nên ô trống chưa chạm sẽ không
bao giờ hiện VAL-002. Cùng cách xử lý với `MealTextDescriptionForm` của US-1.3.

### 9d. Layout & Interaction Audit

- **Layout ngang cần `flex-row` tường minh**: N/A — cả `SCR_SETTINGS_002` lẫn phần thêm mới trên
  `SCR_SETTINGS_001` đều xếp dọc hoàn toàn (4 input chồng nhau + 1 nút). Không có hàng nào cần
  `flex-row`, nên không có chỗ nào để quên.
- **Mọi text bọc trong `<Text>`**: Yes — text đi qua Paper `Text` (`bodyMedium`/`titleMedium`),
  `Appbar.Content title`, `TextInput label`, `HelperText`, `Button` children hoặc `Snackbar`
  children (Paper tự render `Text`). Scan JSX text node trả 0 match (9f).
- **Error state hiển thị rõ ràng**: Yes — 3 trạng thái đều có UI riêng: query lỗi → form vẫn render
  (trống) + Snackbar SYS-001 (`DailyGoalFormScreen.tsx:53-56`); mutation lỗi → Snackbar
  SETTINGS-002; validation lỗi → `HelperText` inline. Không có nhánh nào ẩn hẳn component khi lỗi.
- **Phần tử tương tác có handler**: Yes — `open-daily-goal-btn` → `router.push('/settings/daily-goal')`;
  `daily-goal-back-btn` → `router.back()`; `daily-goal-submit-btn` → `form.handleSubmit`;
  4 input → `field.onChange`/`field.onBlur`; 2 Snackbar → `onDismiss` thật (Snackbar lỗi reset state,
  Snackbar thành công điều hướng về). Không có nút `disabled` cứng nào — `disabled` duy nhất là guard
  hợp lệ của nút Lưu.
- **SafeAreaView/insets**: Yes — `Appbar.Header` (Paper tự áp status bar inset) + `insets.bottom + 16`
  cho `contentContainerStyle` của `ScrollView` (`DailyGoalFormScreen.tsx:82`), cùng cách với
  `TextMealInputScreen`.
- **Shadow đủ 2 platform**: N/A — không tự set shadow ở đâu; chỉ dùng elevation mặc định của Paper
  (`Appbar`, `Snackbar`).
- **Keyboard che input**: Đã xử lý — `KeyboardAvoidingView` với `behavior="padding"` trên iOS
  (`DailyGoalFormScreen.tsx:75-78`) + `keyboardShouldPersistTaps="handled"` trên `ScrollView`
  (`:83`) để bấm nút Lưu khi bàn phím đang mở không bị nuốt mất 1 lần chạm. Đây là màn hình đầu tiên
  của app có 4 input dọc nên rủi ro che ô cuối (Carbs) là thật — cần verify trên device.

### 9e. Mandatory Gate — common-mistakes-frontend.md Cross-Reference

| Subsection đã scan | Kết quả | Evidence |
| --- | --- | --- |
| Flex layouts | Yes | Không có layout ngang nào (N/A `flex-row`); mọi text bọc `<Text>`; error state có UI riêng (chi tiết 9d) |
| Dropdowns / Menu | N/A | Không có dropdown/picker — 4 ô nhập số tự do theo §10 |
| Filters / List screens | N/A | Không có `FlatList`/filter. 4 field render qua `.map()` trên mảng 4 phần tử tĩnh ở module scope, không phải list dài |
| Forms | Yes | Chi tiết đầy đủ ở 9c — `isDirty`+`isValid`, `Controller`, `key` prop, không `register()` |
| Navigation | Yes | `SCR_SETTINGS_002` reachable từ `open-daily-goal-btn` trên `SCR_SETTINGS_001` (scan 9f); không có Dialog/modal nào cần mount; mọi file mới đều có consumer (scan 9f) |
| i18n | Yes | 12 key mới ở CẢ 2 locale, parity 66/66, thứ tự key giống nhau; 0 string hardcode; không có hằng số phụ thuộc locale |
| Repository / Data layer (ADR-004) | Yes | Screen/Component/Hook không import Data Source (scan 9f) — chỉ `DailyGoalRepository.ts:1`. Nén ảnh trước khi gửi AI: N/A (không có ảnh). Network check trước khi gọi AI: N/A — spec §8.1 xác nhận không gọi network |
| Environment vars | Yes | Không thêm `EXPO_PUBLIC_*` var → `.env.example` không đổi; không có API key mới; `package.json` không đổi |
| TypeScript & Code Quality | Yes | `interface` cho object shape, không `enum`, path alias `@/` cho cross-module, 0 `any` (scan 9f), version pin nguyên trạng |
| Styling & Design System | Yes | Không hardcode `#FF7F50` (scan 9f); spacing theo scale Tailwind 4px (`gap-1`, `gap-4`, `px-4`, `pt-4`) |
| React Native Platform-specific | Yes | Không `Alert.alert`/`TouchableOpacity` (scan 9f); `DAILY_GOAL_MACRO_FIELDS` ở module scope nên không tạo mới mỗi render; không thêm bottom-sheet library; không lạm dụng `useMemo`/`useCallback`/`React.memo` (0 lời gọi — scan 9f); không dùng `Intl` |
| Architecture & Data Layer — Zustand vs TanStack Query | Yes | Goal đến từ Repository nên do TanStack Query quản lý; KHÔNG tạo `goals/store.ts`. Không có Zustand store nào cho US này |
| Architecture & Data Layer — `{value && <Component/>}` với falsy | Yes | Đây là rủi ro thật của US này vì 4 giá trị là **số và `0` là hợp lệ**. Mọi điều kiện render đều so sánh tường minh: `goal === null`, `errorKey !== undefined`, `visibleErrorCode !== null`, `storedGoal.isPending` — không chỗ nào dựa vào truthiness của số |
| Architecture & Data Layer — `setState` dựa state cũ | Yes | Không có `setState` nào phụ thuộc giá trị cũ; cả 2 `useState` đều set giá trị tuyệt đối |
| Forms — input type nhất quán cho cùng field | Yes | `calories` mới chỉ xuất hiện ở form này; đăng ký `keyboardType="numeric"` làm chuẩn cho các màn hình sau (Dashboard US-4.1 chỉ hiển thị, không nhập) |

### 9f. Automated Code Violation Scan

```text
$ grep -rn "console\.\(log\|error\|warn\)" src/features/goals/ app/settings/ \
    src/data/datasources/SqliteDailyGoalDataSource.ts src/data/datasources/SqliteDatabase.ts
(no output — clean)

$ grep -Prn '[\x{0080}-\x{FFFF}]' src/features/goals/ app/settings/ \
    | grep -vE '^[^:]+:[0-9]+: *(\*|/\*|//|\{/\*)'
(no output — clean)

$ grep -rn "DataSource\|kv-store\|expo-sqlite" src/features/goals/screens/ \
    src/features/goals/components/ src/features/goals/hooks/ app/
(no output — clean, ADR-004 tôn trọng)

$ grep -rn "register(" src/features/goals/
(no output — clean)

$ grep -rn "Alert.alert\|TouchableOpacity\|#FF7F50\|: any\b\|form.watch(\|gap-0\
\|useMemo\|useCallback\|React.memo" src/features/goals/ app/settings/
(no output — clean)
```

Reachability — mọi file mới đều có consumer (không có code unreachable):

```text
$ grep -rn "import.*DailyGoalForm\|import.*DailyGoalFormScreen\|import.*useDailyGoal\
\|import.*useSaveDailyGoal\|import.*dailyGoalRepository\|import.*sqliteDailyGoalDataSource\
\|import.*SqliteDatabase\|import.*DAILY_GOAL_MACRO_FIELDS\|import.*dailyGoalRowSchema" src/ app/
src/features/goals/screens/DailyGoalFormScreen.tsx:9:import { DailyGoalForm } from '../components/DailyGoalForm';
src/features/goals/screens/DailyGoalFormScreen.tsx:10:import { useDailyGoal } from '../hooks/useDailyGoal';
src/features/goals/screens/DailyGoalFormScreen.tsx:11:import { useSaveDailyGoal } from '../hooks/useSaveDailyGoal';
src/features/goals/repositories/DailyGoalRepository.ts:1:import { sqliteDailyGoalDataSource } from '@/data/datasources/SqliteDailyGoalDataSource';
src/features/goals/repositories/DailyGoalRepository.ts:3:import { dailyGoalRowSchema } from '../schemas';
src/features/goals/components/DailyGoalForm.tsx:6:import { DAILY_GOAL_INPUT_MAX_LENGTH, DAILY_GOAL_MACRO_FIELDS } from '../constants';
src/features/goals/hooks/useDailyGoal.ts:2:import { dailyGoalRepository } from '../repositories/DailyGoalRepository';
src/features/goals/hooks/useSaveDailyGoal.ts:2:import { dailyGoalRepository } from '../repositories/DailyGoalRepository';
src/features/goals/hooks/useSaveDailyGoal.ts:4:import { goalKeys } from './useDailyGoal';
src/data/datasources/SqliteDailyGoalDataSource.ts:1:import { db } from './SqliteDatabase';
app/settings/daily-goal.tsx:1:import { DailyGoalFormScreen } from '@/features/goals/screens/DailyGoalFormScreen';

$ grep -rn "from '../schemas'" src/features/goals/
src/features/goals/repositories/DailyGoalRepository.ts:3:import { dailyGoalRowSchema } from '../schemas';
src/features/goals/components/DailyGoalForm.tsx:11:} from '../schemas';
--- dailyGoalFormSchema import trên nhiều dòng nên không khớp grep 1 dòng ở trên

$ grep -rn "settings/daily-goal" src/ app/
src/features/settings/screens/SettingsHomeScreen.tsx:84:            onPress={() => router.push('/settings/daily-goal')}
--- entry point wired từ SCR_SETTINGS_001; route file app/settings/daily-goal.tsx tồn tại
```

Audit hardcoded string toàn app (giữ nguyên chuẩn của US-6.1):

```text
$ grep -rnE '(label|title|placeholder|accessibilityLabel)="[^"]+"' app/ src/ --include='*.tsx'
(no output — clean, mọi prop dạng này đều là t(...))

$ grep -rnE '>[A-Za-z][A-Za-z0-9 ,.!?:%-]{2,}<' app/ src/ --include='*.tsx'
(no output — clean, không có text node hardcode)

$ node -e "i18n key parity vi.json vs en.json"
vi keys: 66 | en keys: 66
missing in en: (none)
missing in vi: (none)
key order identical: true
empty values: (none)
US-6.2 keys: settings.dailyGoal.sectionTitle | settings.dailyGoal.description
             | settings.dailyGoal.openBtn | settings.dailyGoal.title
             | settings.dailyGoal.formIntro | settings.dailyGoal.caloriesLabel
             | settings.dailyGoal.proteinLabel | settings.dailyGoal.fatLabel
             | settings.dailyGoal.carbsLabel | settings.dailyGoal.savedMessage
             | errors.VAL-002 | errors.SETTINGS-002
```

Validation VAL-002 — chạy schema thật qua Zod 3.24.1 (12/12 đúng kỳ vọng):

```text
$ node val.cjs
"2000"     OK   -> 2000
"0"        OK   -> 0                  <- ≥ 0, không phải > 0 (§9)
"150.5"    OK   -> 150.5              <- cột REAL chấp nhận thập phân
""         FAIL -> errors.VAL-002     <- bắt buộc
"   "      FAIL -> errors.VAL-002     <- Number('   ') === 0, phải chặn TRƯỚC coerce
"abc"      FAIL -> errors.VAL-002     <- không phải số
"-5"       FAIL -> errors.VAL-002     <- âm (BR-US6.2-2)
"-0.1"     FAIL -> errors.VAL-002
"Infinity" FAIL -> errors.VAL-002     <- .nonnegative() một mình sẽ CHO QUA
"1e3"      OK   -> 1000
"12,5"     FAIL -> errors.VAL-002
"  80  "   OK   -> 80                 <- .trim() trước khi parse
--- mọi nhánh fail đều trả đúng key catalog, không rơi về message mặc định của Zod
```

Schema `daily_goals` — chạy DDL/UPSERT thật trên SQLite 3.50.4:

```text
$ sqlite3 dg.db < ddl_and_upsert.sql
after AC-1:|1|2000.0|120.0|60.0|250.0|2026-07-26T01:00:00.000Z|2026-07-26T01:00:00.000Z
after AC-2:|1|1800.0|140.0|50.0|200.0|2026-07-26T01:00:00.000Z|2026-07-26T09:30:00.000Z
row count:|1
Runtime error near line 24: CHECK constraint failed: id = 1 (19)
--- AC-2 giữ nguyên created_at, chỉ đổi updated_at; vẫn đúng 1 row; id=2 bị từ chối (BR-US6.2-1)

$ sqlite3 dg.db "INSERT ... VALUES (1,-1,1,1,1,...) ON CONFLICT(id) DO UPDATE SET calories=excluded.calories;"
Error: stepping, CHECK constraint failed: calories >= 0 (19)
--- lớp phòng thủ thứ 3 của BR-US6.2-2 hoạt động
```

Bundle — code US-6.2 thực sự vào được bundle, không chỉ pass tsc:

```text
$ npx expo export --platform ios
› ios bundles (1):
_expo/static/js/ios/entry-8980d1a8b1a30fd4280a86b3392d88d8.hbc (4.74 MB)

$ for s in ...; do strings dist/_expo/static/js/ios/*.hbc | grep -cF "$s"; done
CREATE TABLE IF NOT EXISTS daily_goals        1
ON CONFLICT(id) DO UPDATE SET                 1
settings.dailyGoal.caloriesLabel              1
daily-goal-submit-btn                         1
/settings/daily-goal                          1
VAL-002                                       1
SETTINGS-002                                  1
--- "errors.VAL-002" (chuỗi ghép) không xuất hiện vì key được dựng lúc chạy bằng
    errorMessageKey(): `errors.${code}` — đúng thiết kế của error contract US-6.1

$ git diff --name-only -- frontend/package.json frontend/.env.example frontend/app.json
(no output — không thêm dependency, không đổi env/native config)
```

Actor Coverage: spec §3 có 1 actor duy nhất (Người dùng cuối, ADR-008 không có role/auth) → code
không có nhánh phân quyền nào. 1/1 khớp. Không có external actor, không cần quyền thiết bị.

### 9g. Pre-commit gates

```text
$ pnpm typecheck && pnpm lint && pnpm format:check && echo "ALL GATES PASS"
> nutriaitracker@0.1.0 typecheck /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> tsc --noEmit

> nutriaitracker@0.1.0 lint /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> eslint .

> nutriaitracker@0.1.0 format:check /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> prettier --check "**/*.{ts,tsx,json}"

Checking formatting...
All matched files use Prettier code style!
ALL GATES PASS
```

`pnpm format` đã chạy trước `format:check` và không phải sửa file nào. Thư mục `dist/` sinh ra bởi
lệnh export đã xóa sau khi verify (đã có trong `.gitignore`).

### FE Integration Check

| Mục | Kết quả | Evidence |
| --- | --- | --- |
| Component reachability (grep import) | Pass | 11 dòng import ở scan 9f + 2 dòng cho `schemas` — mọi file mới có ít nhất 1 consumer ngoài chính nó |
| Navigation entry point tồn tại | Pass | `router.push('/settings/daily-goal')` từ `open-daily-goal-btn` (`SettingsHomeScreen.tsx:84`); route file `app/settings/daily-goal.tsx` tồn tại; chuỗi `/settings/daily-goal` có trong bundle |
| Component có prop `visible`/`onDismiss` được mount | Pass | 2 `Snackbar`, cả hai mount trực tiếp trong `DailyGoalFormScreen` cùng `visible`/`onDismiss` thật. Không có Dialog/Portal nào |
| Không có `gap-0` vô lý | Pass | Scan `gap-0` trả 0 match (9f). Spacing dùng `gap-1/gap-4` |
| Provider bọc đúng thứ tự | Pass | `DailyGoalFormScreen` dùng `useQuery`/`useMutation` nên phải nằm dưới `QueryClientProvider`, dùng Paper component nên phải dưới `PaperProvider` — cả hai đã có ở `app/_layout.tsx:17-23`, route mới nằm trong `<Stack>` nên kế thừa |

## 5. AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 82%
- **Lý do**: Cả 4 AC đều có đường code tương ứng, và 2 điểm dễ sai nhất của US này được chứng minh
  bằng **chạy thật** chứ không bằng suy luận: (1) hành vi insert-rồi-update giữ `created_at`
  (BR-US6.2-1) đã chạy trên SQLite thật với kết quả paste ở 9f; (2) toàn bộ 12 case validation
  VAL-002 đã chạy qua chính schema Zod của code — trong đó 2 case (`'   '` và `'Infinity'`) là bẫy
  thật sự mà cách viết `z.coerce.number().nonnegative()` mặc định trong `form-patterns.md` sẽ CHO
  QUA. Toàn bộ static gate (lint/format/typecheck/bundle) pass, i18n parity 66/66, DDL khớp từng
  dòng với `schema.md`. Điểm trừ: (1) chưa verify được trên thiết bị thật — cả 4 AC đều là hành vi
  runtime; (2) đây là US đầu tiên tạo bảng SQL thật nên cơ chế `ensureSchema()` lazy chưa từng chạy
  trên `expo-sqlite` runtime (mới chỉ chứng minh SQL hợp lệ trên sqlite3 CLI + code vào được bundle);
  (3) vị trí feature module (`goals` thay vì `settings`) là quyết định kiến trúc của AI, chưa có
  người xác nhận.
- **Self-Check**:
  - [x] Output matches acceptance criteria (4/4 AC có implementation path — xem mục 2)
  - [x] Referenced correct source documents (US-6.2_spec.md, screen-list.md `SCR_SETTINGS_002`,
        schema.md bảng `daily_goals`, error-catalog.md `VAL-002`/`SETTINGS-002`/`SYS-001`,
        SAD ADR-002/004/008/009, US-6.1-FE-output.md làm precedent)
  - [x] DDL khớp `docs/database/schema.md` từng cột, từng constraint (đối chiếu ở 9b)
  - [x] Repository Pattern (ADR-004) tôn trọng — scan 9f xác nhận Screen/Hook/Component không import
        Data Source
  - [x] i18n đầy đủ 2 locale (66/66, thứ tự key giống nhau), không hardcode string
  - [x] Mở rộng error contract `src/lib/errors.ts` có sẵn, không tạo contract song song mới
  - [x] Không thêm dependency mới
  - [x] Không viết automated test (ADR-009), không commit, không tạo branch/PR, không sửa tracking
        file khác ngoài `us-tasks/US-6.2.md` (status theo yêu cầu của command `execute`)
  - [x] Pre-commit gates pass (lint + format:check + typecheck + bundle)
  - [ ] Manual device verification (Phase 8) — CHƯA thực hiện, bàn giao `US-6.2-IT`
- **Uncertain Areas**:
  - **Feature module `goals` hay `settings`** (quyết định #1 mục 2.2). Nếu reviewer muốn gộp vào
    `settings`, chi phí là đổi tên thư mục + sửa 2 dòng import — nhưng nên chốt TRƯỚC khi US-4.1
    (Dashboard) bắt đầu, vì Dashboard sẽ là consumer thứ hai của `dailyGoalRepository`.
  - **`maxLength = 7`** (quyết định #3) là ràng buộc AI tự thêm, không có trong spec §9. Nếu BA
    thấy không phù hợp, xoá 1 dòng ở `DailyGoalForm.tsx:90` và hằng số ở `constants.ts`.
  - **Không hiển thị `updated_at`** ("đã cập nhật lúc…"). `schema.md` lập luận cột này "không phải
    dữ liệu chết", nhưng §8.5 và §10 không liệt kê nó là screen field nên cố ý không render. Nếu
    muốn hiển thị, cần bổ sung vào spec §8.5 trước.
  - **`ensureSchema()` lazy thay vì migration lúc boot** (quyết định #2). Cách này đủ cho 1 bảng,
    nhưng khi US-2.x tạo bảng `meals` thì nên chuyển sang 1 bước migration chung ở `app/_layout.tsx`
    thay vì mỗi Data Source tự lo — nếu không sẽ có 2 cơ chế init song song.
  - **Đọc goal thất bại** (quyết định #4) không nằm trong §6. Hiện xử lý là form trống + SYS-001.
    Rủi ro: user thấy form trống, tưởng chưa từng thiết lập, nhập lại và ghi đè goal cũ. Cách chặt
    hơn là disable nút Lưu khi đọc lỗi, nhưng như thế lại chặn hẳn người dùng lần đầu.
  - **`z.coerce.number()` chấp nhận `'1e3'` → 1000**. Không có rule nào trong spec cấm, nhưng đây là
    hành vi ít người dùng cuối mong đợi khi gõ vào ô "Calories".
- **Questions for Reviewer**:
  - **Xác nhận vị trí feature module**: `src/features/goals/` (hiện tại, vì Dashboard US-4.1 sẽ dùng
    chung) hay `src/features/settings/` (theo nhóm màn hình)? Cần chốt trước US-4.1.
  - **`maxLength = 7` cho 4 ô nhập** — chấp nhận, đổi số khác, hay bỏ hẳn? Đây là ràng buộc ngoài
    spec §9, thêm vào theo `.claude/rules/security.md`.
  - Đã sửa `SqliteMealDataSource.ts` (file thuộc US-2.x, ngoài phạm vi feature này) để dùng chung
    handle DB. Xác nhận chấp nhận thay đổi ngoài scope này — xem mục 6.
  - Entry point vào DailyGoal hiện là 1 section + nút `outlined` phía dưới mục Ngôn ngữ trên
    `SCR_SETTINGS_001`. `screen-list.md` chỉ nói "entry point sang DailyGoal Form" mà không mô tả
    hình thức — xác nhận đúng ý, hay muốn dạng `List.Item` có mũi tên điều hướng?
  - Sau khi lưu thành công, màn hình hiện Snackbar rồi tự `router.back()` về Settings. Xác nhận đúng
    ý, hay muốn ở lại form?
- **Recommendation**: Ready for standard review. Hai câu hỏi đầu (vị trí module, `maxLength`) không
  chặn việc review phần còn lại nhưng nên chốt trong review này. Sau review code, unblock
  `US-6.2-TC` (chú ý các gợi ý trigger AC-3/AC-4 ở mục 3) rồi `US-6.2-IT` verify 4 AC trên thiết bị
  thật (iOS + Android).

## 6. Ghi chú ngoài phạm vi task

- **`frontend/src/data/datasources/SqliteMealDataSource.ts`** — bỏ `SQLite.openDatabaseSync()` cục bộ
  và `export { db }`, chuyển sang `SqliteDatabase.ts` dùng chung. Lý do: `schema.md` định nghĩa
  `meals` và `daily_goals` là 2 bảng của **cùng một** database; nếu mỗi Data Source tự mở file DB
  riêng thì Dashboard (US-4.1) sẽ không thể đọc chéo 2 bảng. File vẫn là skeleton, `init()` vẫn là
  TODO của US-2.x — không thêm hành vi nào. Không file nào import `db` từ đó trước task này nên thay
  đổi không phá vỡ gì.
- **`frontend/src/features/settings/screens/SettingsHomeScreen.tsx`** — thêm `Divider` + section
  "Mục tiêu hằng ngày" + nút mở form. Ảnh hưởng tới `SCR_SETTINGS_001` (thuộc US-6.1) nên ghi nhận ở
  đây. Không đổi hành vi có sẵn; phần chọn ngôn ngữ giữ nguyên `testID` và vị trí. JSDoc của screen
  cũng được cập nhật (trước đó ghi "DailyGoal entry point … deliberately not built here").
- **Error contract vẫn song song** — `src/lib/errors.ts` (`AppError`) và
  `src/features/meals/errors.ts` (`MealCaptureError`) vẫn tồn tại cùng lúc, như nợ kỹ thuật đã ghi ở
  `US-1.3-FE-output.md` và `US-6.1-FE-output.md`. US-6.2 dùng `src/lib/errors.ts` và **không** đụng
  tới file kia. Đây là US thứ 4 chạm vào error handling — khuyến nghị tạo CR gộp 2 contract đã được
  nêu từ US-6.1 nay quá hạn.
- **`src/features/goals/` không có `store.ts`** — có chủ đích. Goal đến từ Repository nên thuộc
  TanStack Query; Zustand chỉ dành cho UI/client state thuần (SAD §6.1).
- **Chưa có cơ chế migration** — `ensureSchema()` chỉ `CREATE TABLE IF NOT EXISTS`, không xử lý thay
  đổi schema về sau (thêm cột, đổi kiểu). Chấp nhận được ở MVP vì `daily_goals` đã chốt trong
  `schema.md`, nhưng cần một quyết định kiến trúc trước khi có bảng thứ hai — xem Uncertain Areas.

## 7. Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-26 | Implement US-6.2-FE theo skill `frontend-feature` (Phase 0 → 10). Tạo feature module `goals` + bảng SQL đầu tiên của dự án (`daily_goals`). Chốt 4 giả định: vị trí module, lazy `CREATE TABLE`, `maxLength = 7`, hành vi khi đọc goal lỗi. Phase 8 device verification bàn giao `US-6.2-IT`. | AI (frontend-feature) |

## 8. Sửa đổi sau approve (2026-07-26)

Reviewer chốt 2 câu hỏi ở mục 5 sau khi task đã approve. Các mục 1–7 ở trên giữ nguyên làm lịch sử
của lần review; phần này ghi những gì đã thay đổi so với chúng.

| Câu hỏi (mục 5) | Quyết định | Thay đổi thực tế |
| --- | --- | --- |
| Vị trí feature module | Chuyển sang `src/features/settings/` | Toàn bộ 8 file của module `goals` chuyển vào `settings`; `types.ts` và `schemas.ts` **gộp** vào file cùng tên đã có của `settings` (1 file/loại/feature theo convention), `constants.ts` là file mới. `app/settings/daily-goal.tsx` đổi 1 dòng import. Thư mục `src/features/goals/` đã xoá |
| `maxLength = 7` | Bỏ, bám đúng spec §9 | Xoá `DAILY_GOAL_INPUT_MAX_LENGTH` khỏi `constants.ts` và prop `maxLength` khỏi `DailyGoalForm.tsx`. Spec v1.1 §9 bổ sung dòng ghi rõ **không** có giới hạn độ dài/giá trị tối đa, để `US-6.2-TC` không log bug giả |

Lưu ý cho `US-6.2-TC`: mọi đường dẫn file ở mục 1 và mục 4 (9f) nay đọc là `features/settings/` thay
vì `features/goals/`. `testID` **không đổi** (`daily-goal-*`), route **không đổi**
(`/settings/daily-goal`), hành vi validate **không đổi** ngoài việc bỏ giới hạn 7 ký tự.

Gate sau sửa đổi: `pnpm typecheck` + `pnpm lint` + `pnpm format:check` pass; 12/12 case validation
VAL-002 chạy lại vẫn đúng kỳ vọng (schema chỉ đổi vị trí file, không đổi logic).

## 9. Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.1 | 2026-07-26 | Bổ sung mục 8 — 2 sửa đổi post-approve: module `goals` → `settings`, bỏ `maxLength = 7`. Mục 1–7 giữ nguyên. | AI (post-approve) |
