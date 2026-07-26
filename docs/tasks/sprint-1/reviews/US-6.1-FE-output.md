# US-6.1-FE Output — Chuyển đổi ngôn ngữ ứng dụng (Frontend RN)

> **Task**: US-6.1-FE | **Type**: Code (FE) | **Mode**: AI | **Sprint**: Sprint 1
> **Spec**: `docs/spec/US-spec/US-6.1_spec.md` (v1.0, 2026-07-25)
> **Skill**: `frontend-feature` | **Date**: 2026-07-26

## 1. Scope Delivered

Dựng feature module `settings` với màn hình `SCR_SETTINGS_001` (SettingsHome) cho phép đổi ngôn ngữ
Việt/Anh, lưu lựa chọn xuống key-value store on-device và áp dụng lại ở lần mở app sau. Đây cũng là
US đầu tiên hoàn thiện hạ tầng i18n dùng chung (spec §1 Ghi chú): scaffold i18n đã có sẵn được **mở
rộng**, không dựng lại.

Ba việc nằm ngoài màn hình Settings nhưng thuộc phạm vi US này: (1) chốt thứ tự ghi-rồi-áp-dụng để
AC-3 đúng; (2) chặn render frame đầu tiên cho tới khi ngôn ngữ đã lưu được áp dụng (chống nháy sai
ngôn ngữ); (3) audit toàn app theo BR-US6.1-1.

| Layer | File | Ghi chú |
| --- | --- | --- |
| i18n primitives | `frontend/src/i18n/appLocale.ts` | Mới — `APP_LOCALES`, `AppLocale`, `FALLBACK_APP_LOCALE`, `isAppLocale()`, `detectDeviceLocale()` |
| i18n runtime | `frontend/src/i18n/index.ts` (sửa) | Dùng `detectDeviceLocale()`/`FALLBACK_APP_LOCALE`, thêm `supportedLngs`, export `applyLocaleToRuntime()` |
| Data Source | `frontend/src/data/datasources/KeyValueStoreDataSource.ts` | Mới — `expo-sqlite/kv-store` (không thêm dependency mới) |
| Error contract | `frontend/src/lib/errors.ts` (sửa) | Thêm `LOCALE_SAVE_FAILED: 'SETTINGS-001'` vào `ERROR_CODES` đã có |
| Types | `frontend/src/features/settings/types.ts` | Mới — re-export `AppLocale` + `LanguageOption` |
| Schemas | `frontend/src/features/settings/schemas.ts` | Mới — `appLocaleSchema` (Zod enum, validate giá trị đọc từ storage) |
| Repository | `frontend/src/features/settings/repositories/LocaleSettingRepository.ts` | Mới — nửa "persist" của participant `LocaleService` (spec §3); seam duy nhất tới Data Source (ADR-004) |
| Hooks | `frontend/src/features/settings/hooks/useBootstrapLocale.ts` | Mới — `useQuery` giải ngôn ngữ khởi động + `settingsKeys` factory |
| Hooks | `frontend/src/features/settings/hooks/useActiveLocale.ts` | Mới — đọc ngôn ngữ đang hiển thị trực tiếp từ i18next runtime |
| Hooks | `frontend/src/features/settings/hooks/useChangeLocale.ts` | Mới — `useMutation`: ghi trước, áp dụng sau (AC-3) |
| Components | `frontend/src/features/settings/components/LanguageSelector.tsx` | Mới — Paper `SegmentedButtons` 2 option loại trừ + caption ngôn ngữ đang áp dụng |
| Components | `frontend/src/features/settings/components/LocaleBootGate.tsx` | Mới — chặn render đến khi locale đã lưu được áp dụng |
| Screens | `frontend/src/features/settings/screens/SettingsHomeScreen.tsx` | Mới — `SCR_SETTINGS_001` |
| Routes | `frontend/app/settings/index.tsx` | Mới — route mỏng, chỉ render Screen (khớp `app/log-meal/text.tsx`) |
| Root provider | `frontend/app/_layout.tsx` (sửa) | Bọc `<Stack>` bằng `LocaleBootGate` |
| Entry point | `frontend/src/features/meals/screens/LogMealHomeScreen.tsx` (sửa) | Thêm `IconButton` bánh răng → `router.push('/settings')` |
| Reactivity fix | `frontend/src/components/ErrorBoundary.tsx` (sửa) | Tách fallback thành function component dùng `useTranslation()` — xem mục 6 |
| i18n | `frontend/src/i18n/locales/{vi,en}.json` (sửa) | +7 key mỗi locale (`settings.*`, `errors.SETTINGS-001`) |

Không thêm dependency (`package.json` không đổi), không thêm `EXPO_PUBLIC_*` var, không đổi
`app.json`/`app.config.ts`. US này chạy hoàn toàn on-device, không gọi network, không cần quyền
thiết bị nào (spec §4, §8.1).

**Cố ý KHÔNG làm**: `SCR_SETTINGS_002` (DailyGoalForm) và entry point từ SettingsHome sang nó —
thuộc US-6.2. Màn hình Settings hiện chỉ có mục Ngôn ngữ.

### 1.1 Phase 0.5 — Cross-Layer Verification

| Kiểm tra | Kết quả |
| --- | --- |
| Repository method sẵn có chưa | Chưa — `LocaleSettingRepository` tạo trong task này (SAD §5.3: không có team BE riêng) |
| Data Source cần mở rộng không | Có — chưa có Data Source key-value nào. Tạo `KeyValueStoreDataSource` dùng `expo-sqlite/kv-store`; `SqliteMealDataSource` KHÔNG đụng tới (locale không phải bảng trong `schema.md`, xác nhận bởi spec §3 và §8.5) |
| Dependency mới có cần không | Không. Đã verify `expo-sqlite/kv-store` resolve được trong bản đã cài — xem bằng chứng ở mục 4 (9f), phần "kv-store resolution" |
| AI provider contract | N/A — spec §8.1: không có API, không gọi network |
| Spec gap phát hiện | 1 gap — ngôn ngữ mặc định lần đầu mở app (`[TBD]` trong spec §10). Đã quyết định, xem mục 2.2 |

## 2. AC Mapping (implementation level)

| AC | Implement tại | Cách hoạt động |
| --- | --- | --- |
| AC-1 | `LanguageSelector.tsx:42-56` → `SettingsHomeScreen.tsx:37-47` → `useChangeLocale.ts:22-25` → `applyLocaleToRuntime` (`src/i18n/index.ts:28-31`) | Chọn option → `onValueChange` (guard `isAppLocale`) → `handleSelectLocale` → mutation ghi storage rồi `i18n.changeLanguage()` → react-i18next phát `languageChanged` → mọi screen đang mount đọc text qua `useTranslation()` re-render. Không có dialog xác nhận (§10) |
| AC-2 | `LocaleBootGate.tsx:22-31` → `useBootstrapLocale.ts:23-24` → `LocaleSettingRepository.ts:35-48` → `KeyValueStoreDataSource.ts:14` | App start: đọc `settings.locale` từ key-value store → validate bằng `appLocaleSchema` → áp dụng vào i18next TRƯỚC khi `<Stack>` render (`app/_layout.tsx:21-23`). Giá trị lưu ở SQLite của `expo-sqlite/kv-store` nên sống qua restart |
| AC-3 | `useChangeLocale.ts:23-24` (thứ tự) + `LocaleSettingRepository.ts:50-59` (throw) + `SettingsHomeScreen.tsx:44-46, 74-81` (Snackbar) + `useActiveLocale.ts:13-17` (nguồn highlight) | `saveLocale()` throw `AppError('SETTINGS-001')` **trước khi** dòng `applyLocaleToRuntime` được chạy → i18next runtime không bị chạm → UI giữ nguyên ngôn ngữ cũ. `onError` → `toAppErrorCode()` → Snackbar hiển thị `errors.SETTINGS-001`. Highlight của `SegmentedButtons` lấy từ runtime nên cũng không nhảy sang option mới |

### 2.1 BR Mapping

| BR | Implement tại | Bằng chứng |
| --- | --- | --- |
| BR-US6.1-1 (toàn bộ UI text song ngữ) | `src/i18n/locales/{vi,en}.json` | Audit toàn `frontend/app/` + `frontend/src/`: 0 string hiển thị hardcode; 54/54 key khớp nhau ở 2 locale, thứ tự key giống nhau, 0 value rỗng. Scan đầy đủ ở mục 4 (9f) |
| BR-US6.1-2 (áp dụng ngay, không cần restart) | `src/i18n/index.ts:28-31`, mọi component dùng `useTranslation()` | Xem giải thích cơ chế ở mục 2.3 |
| BR-US6.1-3 (ghi nhớ qua các lần mở app) | `LocaleSettingRepository.ts:52` (ghi) + `useBootstrapLocale.ts:23` (đọc) + `LocaleBootGate` (áp dụng trước render) | Key `settings.locale` ghi vào bảng `storage` của `expo-sqlite/kv-store` (SQLite trên đĩa, không phải in-memory) |

### 2.2 Hai quyết định đã chốt (giả định của task này)

| # | Vấn đề | Quyết định | Ghi ở đâu trong code |
| --- | --- | --- | --- |
| 1 | Ngôn ngữ mặc định lần đầu mở app — spec §10 để `[TBD]` | Giữ hành vi scaffold hiện tại: detect locale thiết bị, dùng `en` nếu language code thiết bị là `en`, còn lại `vi`. `fallbackLng` vẫn là `vi`. Chỉ áp dụng khi CHƯA có lựa chọn nào được lưu | `src/i18n/appLocale.ts:18-29` (JSDoc `ASSUMPTION`) |
| 2 | Cơ chế lưu trữ — spec §3 nói "ví dụ `expo-secure-store`/`AsyncStorage`" | Dùng `expo-sqlite/kv-store` (API tương thích AsyncStorage, đi kèm `expo-sqlite ~15.1.4` đã cài). **Không** thêm package mới, **không** dùng `expo-secure-store` (locale không phải dữ liệu bí mật) | `src/data/datasources/KeyValueStoreDataSource.ts:1-12` |

Quyết định 1 do AI đưa ra và **cần BA/PM xác nhận** — xem `Open question for reviewer` ở mục 5.

### 2.3 Vì sao BR-US6.1-2 được bảo đảm (không cần restart)

Ba điều kiện phải đúng đồng thời; cả ba đều đã được kiểm tra bằng scan, không phải suy luận:

1. **Đổi ngôn ngữ đi qua i18next runtime**, không qua state riêng của component:
   `applyLocaleToRuntime()` gọi `i18n.changeLanguage()`, phát event `languageChanged`.
2. **Mọi text hiển thị được resolve trong render bằng `t()` của `useTranslation()`**, không đọc ở
   module scope. `useTranslation()` subscribe `languageChanged` (mặc định `bindI18n`), nên mọi
   component đang mount re-render. Scan xác nhận 11/11 file `.tsx` có text đều dùng
   `useTranslation()`; 0 hằng số string hiển thị ở module scope.
3. **Không còn nơi nào đọc text off-singleton**. Trước task này `ErrorBoundary` gọi `i18n.t()` trong
   `render()` của class component — không subscribe event, nên fallback lỗi sẽ "đóng băng" ở ngôn ngữ
   lúc bắt lỗi. Đã tách thành `ErrorBoundaryFallback` dùng `useTranslation()`
   (`src/components/ErrorBoundary.tsx:26-34`). Đây là vi phạm BR-US6.1-2 duy nhất tìm được trong
   code cũ.

Hệ quả có ích cho AC-3: vì highlight của `SegmentedButtons` cũng derive từ runtime
(`useActiveLocale()`), không có state cục bộ nào để rollback khi ghi thất bại — không thể xảy ra tình
trạng highlight nhảy trước UI.

## 3. Manual Verification

⚠️ **Phase 8 exit gate CHƯA hoàn tất — không thực hiện được bởi AI trong môi trường này.**
Session này không có iOS simulator/Android emulator và không thao tác được UI, nên 3 AC chưa được
verify trên thiết bị thật. Bàn giao cho `US-6.1-IT` (Mode = Manual) theo TC sẽ thiết kế ở
`US-6.1-TC`. **Không claim AC nào đã pass trên device.**

Những gì AI đã verify được (static + bundle level):

```text
- [x] Bundle thành công — `npx expo export --platform ios`
      → ios bundles (1): entry-3e42ba78febf5dc225d6d098a16fc089.hbc (4.73 MB)
- [x] `expo-sqlite/kv-store` được Metro resolve VÀ code vào được bundle
      (string "CREATE TABLE IF NOT EXISTS storage" xuất hiện trong .hbc)
- [x] Key storage + i18n key mới thực sự nằm trong bundle
      ("settings.locale", "settings.language.activeHint")
- [x] `pnpm lint` (eslint) — Pass, 0 warning
- [x] `pnpm format:check` (prettier) — Pass
- [x] `pnpm typecheck` (tsc --noEmit strict) — Pass
- [x] i18n parity vi/en — 54/54 key, thứ tự giống nhau, 0 value rỗng
- [ ] AC-1 chọn ngôn ngữ → toàn bộ UI đổi ngay — CHƯA (cần thiết bị thật, US-6.1-IT)
- [ ] AC-2 đóng/mở lại app → giữ ngôn ngữ đã chọn — CHƯA (cần thiết bị thật, US-6.1-IT)
- [ ] AC-3 ghi storage thất bại → SETTINGS-001 + giữ nguyên ngôn ngữ — CHƯA (cần thiết bị thật)
```

Ghi chú cho `US-6.1-TC`/`US-6.1-IT`:

- AC-3 khó trigger tự nhiên (spec §6 ghi "hiếm — lỗi storage"). Cách gợi ý để test: tạm thời sửa
  `KeyValueStoreDataSource.setItem` thành `throw new Error('forced')` trong 1 lần chạy dev, xác nhận
  Snackbar hiện đúng message SETTINGS-001 và ngôn ngữ KHÔNG đổi, rồi revert.
- AC-2 phải kill app hoàn toàn (không chỉ background) rồi mở lại; nếu dùng Expo Go, reload bundle
  cũng đủ vì `LocaleBootGate` chạy lại từ đầu.
- Verify trên CẢ iOS và Android: `LocaleBootGate` render 1 spinner trước `<Stack>`, thời gian hiển
  thị phụ thuộc tốc độ mở SQLite của từng platform.

## 4. Compliance Gate Results

### 9a. UI Rules Verification

| UI Rule (spec §10) | Implement | Evidence |
| --- | --- | --- |
| Không có Figma — design theo mô tả `screen-list.md` (`SCR_SETTINGS_001`) | Yes | Màn hình dựng theo mô tả "chuyển đổi ngôn ngữ Việt/Anh"; entry point sang DailyGoal Form thuộc US-6.2, cố ý chưa dựng. Màu thương hiệu lấy qua Paper theme (`src/theme/tokens.ts`), không hardcode hex (scan 9f) |
| 2 option loại trừ lẫn nhau (radio hoặc segmented control), chỉ chọn được 1 | Yes | Paper `SegmentedButtons` với `value={activeLocale}` (`LanguageSelector.tsx:42-43`) — controlled, single-value, KHÔNG bật `multiSelect`. `LANGUAGE_OPTIONS` đúng 2 phần tử (`LanguageSelector.tsx:12-15`) |
| Ngôn ngữ đang áp dụng phải được highlight rõ ràng | Yes | 3 tín hiệu: segment được chọn (Paper tự tô theo `primary` của theme), `showSelectedCheck: true` (dấu tick, `LanguageSelector.tsx:53`), và caption `settings.language.activeHint` = "Đang áp dụng: Tiếng Việt" (`LanguageSelector.tsx:58-62`). Nguồn highlight là i18next runtime, không phải state đoán trước |
| Không cần dialog xác nhận — áp dụng ngay khi chọn | Yes | Không có `Dialog`/`Portal`/`Alert.alert` trong feature (scan 9f). `onValueChange` gọi mutation trực tiếp (`SettingsHomeScreen.tsx:37-47`) |
| `[TBD]` ngôn ngữ mặc định lần đầu | Đã quyết định | Xem mục 2.2 #1 — detect locale thiết bị. Cần BA/PM xác nhận |

Thuật ngữ spec ↔ code: spec §10 dùng từ "radio button hoặc segmented control" → code dùng
`SegmentedButtons` (đúng 1 trong 2 lựa chọn spec cho phép), KHÔNG dùng `View` conditional tự vẽ.
Spec KHÔNG dùng từ "modal"/"dialog" ở US này → code không có overlay nào.

Error case coverage (spec §6): `SETTINGS-001` có message riêng đúng cột `UserMessage` của
`error-catalog.md` dòng 45, hiển thị qua Snackbar và giữ nguyên ngôn ngữ. `SYS-001` là fallback của
`toAppErrorCode()` với message riêng theo catalog — KHÔNG gộp về `t('common.error')` generic.

### 9b. Data Completeness Check

`N/A cho domain model DB` — spec §3 và §8.5 xác nhận locale KHÔNG lưu trong `docs/database/schema.md`
(file này chỉ định nghĩa `meals` và `daily_goals`); cột `DB Table`/`DB Column` trong §8.5 ghi `—`.
Không có Repository method nào của task này đọc/ghi bảng SQL của schema. Kiểm tra tương đương ở mức
type nội bộ:

| Type/field | Được dùng ở đâu | Kết quả |
| --- | --- | --- |
| `AppLocale` (`'vi' \| 'en'`) | `LanguageSelector`, `SettingsHomeScreen`, cả 3 hook, Repository, `appLocale.ts` | Dùng |
| `LanguageOption.value` | `LanguageSelector.tsx:43, 51` (so sánh với active + value của button) | Dùng |
| `LanguageOption.labelKey` | `LanguageSelector.tsx:52, 61` (label button + caption) | Dùng |
| `LanguageOption.testID` | `LanguageSelector.tsx:55` | Dùng |

Không có field nào định nghĩa mà không render (khác US-1.3, nơi `enteredAt` là ngoại lệ hand-off).
Enum/status: giá trị locale `'vi'`/`'en'` khớp đúng tên file locale (`vi.json`/`en.json`) và
`APP_LOCALES` là nguồn duy nhất cho cả Zod schema, i18next `supportedLngs` và type union — không có
danh sách trùng lặp nào có thể lệch nhau.

### 9c. Form Rules Self-Audit

`N/A — US-6.1 không có form.` Spec §9 xác nhận: "Không có validation rule field-level trong US này —
chỉ có 2 lựa chọn cố định (Việt/Anh), không có input tự do". Không có `useForm`/`Controller`/submit
button nào được thêm. Đối chiếu từng rule để chứng minh N/A chứ không phải bỏ sót:

| Rule | Kết quả | Lý do |
| --- | --- | --- |
| `isDirty` + `isValid` guard trên submit | N/A | Không có submit button. Hành động là chọn option → áp dụng ngay (§10 cấm dialog xác nhận, nên cũng không có bước "Lưu") |
| Paper input dùng `Controller` | N/A | Không có `TextInput` nào. Scan `register(` trả 0 match (9f) |
| Field nullable + `.regex()` cần `.or(z.literal(''))` | N/A | Không có field text; Zod chỉ dùng làm boundary validate giá trị đọc từ storage (`appLocaleSchema`) |
| `key` prop trên component nhận data động | N/A | `LanguageSelector` không giữ state nội bộ nào có thể leak — mọi lần render đều derive từ `activeLocale` |
| `useWatch()` thay `form.watch()` | N/A | Không có form. Scan `form.watch(` trả 0 match (9f) |
| Validation error qua `formState.errors`, không `useState<string>` | N/A cho validation | `useState` duy nhất trong screen giữ **error code của mutation** cho Snackbar (`SettingsHomeScreen.tsx:35`), không phải lỗi validation field-level |

Bù lại, có 2 guard input tuy không phải form: `appLocaleSchema.safeParse()` cho giá trị đọc từ
storage (`.claude/rules/security.md` — validate ở boundary) và `isAppLocale()` cho callback của
`SegmentedButtons` (Paper type value là `string`).

### 9d. Layout & Interaction Audit

- **Layout ngang cần `flex-row` tường minh**: Yes — hàng tiêu đề + nút bánh răng trên `SCR_MEAL_001`
  dùng `flex-row items-start justify-between gap-3`, cột text bọc `flex-1` để không đẩy icon ra
  ngoài (`LogMealHomeScreen.tsx:48-52`). `SegmentedButtons` tự xếp ngang bên trong Paper, không cần
  thêm class. `SCR_SETTINGS_001` còn lại xếp dọc hoàn toàn nên không cần `flex-row`.
- **Mọi text bọc trong `<Text>`**: Yes — text đi qua Paper `Text` (`titleMedium`/`bodyMedium`/
  `bodySmall`), `Appbar.Content title`, `SegmentedButtons` `label`, hoặc `Snackbar` children (Paper
  tự render `Text`). Không có text node trần trong `View`. Scan JSX text node trả 0 match (9f).
- **Error state hiển thị rõ ràng**: Yes — mutation lỗi → Snackbar `settings-error-snackbar`, UI không
  bị ẩn phần nào. `useBootstrapLocale` **không có nhánh error** một cách có chủ đích: Repository biến
  storage không đọc được thành `null` (= chưa có lựa chọn) nên query luôn resolve, app không bao giờ
  bị treo sau `LocaleBootGate` (`LocaleBootGate.tsx:16-20` giải thích).
- **Phần tử tương tác có handler**: Yes — `open-settings-btn` → `router.push('/settings')`;
  `settings-language-vi-btn`/`settings-language-en-btn` → `onValueChange` → mutation;
  `settings-back-btn` → `router.back()`. Không có nút `disabled` cứng nào; `disabled` duy nhất là
  tạm thời trong lúc đang ghi (`changeLocale.isPending`), chống double-tap.
- **SafeAreaView/insets**: Yes — `SettingsHomeScreen` dùng `Appbar.Header` (Paper tự áp status bar
  inset) + `useSafeAreaInsets().bottom` cho root View, tránh double padding top — cùng cách với
  `TextMealInputScreen`/`VoiceRecordingScreen`.
- **Shadow đủ 2 platform**: N/A — không tự set shadow ở đâu; chỉ dùng elevation mặc định của Paper
  (`Appbar`, `Snackbar`).
- **Keyboard che input**: N/A — không có input text nào trên màn hình này.

### 9e. Mandatory Gate — common-mistakes-frontend.md Cross-Reference

| Subsection đã scan | Kết quả | Evidence |
| --- | --- | --- |
| Flex layouts | Yes | Layout ngang có `flex-row` tường minh; mọi text bọc `<Text>`; error state có UI riêng (chi tiết 9d) |
| Dropdowns / Menu | N/A | Không có dropdown/picker. Dùng `SegmentedButtons` của Paper theo đúng §10, không tự viết custom picker |
| Filters / List screens | N/A | Không có `FlatList`/filter. `LANGUAGE_OPTIONS` là 2 phần tử tĩnh render qua `.map()` bên trong prop `buttons` của Paper — không phải list dài cần `FlatList` |
| Forms | N/A | Không có form — chi tiết đầy đủ ở 9c |
| Navigation | Yes | `SCR_SETTINGS_001` reachable từ `open-settings-btn` trên `SCR_MEAL_001` (scan 9f); `LocaleBootGate` được mount ở `app/_layout.tsx:21`; không có Dialog/modal nào cần mount; mọi file mới đều có consumer |
| i18n | Yes | 7 key mới ở CẢ 2 locale, parity 54/54, thứ tự key giống nhau; 0 string hardcode toàn app; không có hằng số phụ thuộc locale (tên thứ/tháng) |
| Repository / Data layer (ADR-004) | Yes | Screen/Component/Hook không import Data Source (scan 9f). Chỉ `LocaleSettingRepository.ts:1` import `keyValueStoreDataSource`. Nén ảnh trước khi gửi AI: N/A (không có ảnh). Network check trước khi gọi AI: N/A — spec §8.1 xác nhận US này không gọi network |
| Environment vars | Yes | Không thêm `EXPO_PUBLIC_*` var → `.env.example` không đổi; không có API key mới; `package.json` không đổi |
| TypeScript & Code Quality | Yes | `interface` cho object shape, `as const` thay `enum`, path alias `@/`, 0 `any` (scan 9f), version pin nguyên trạng |
| Styling & Design System | Yes | Không hardcode `#FF7F50` (scan 9f); spacing theo scale Tailwind 4px (`gap-1`, `gap-2`, `gap-3`, `gap-4`, `p-4`) |
| React Native Platform-specific | Yes | Không `Alert.alert`/`TouchableOpacity` (scan 9f); mảng `LANGUAGE_OPTIONS` ở module scope, không tạo mới mỗi render; không thêm bottom-sheet library; không lạm dụng `useMemo`/`useCallback`/`React.memo` (0 lời gọi trong feature); không dùng `Intl` |
| Architecture & Data Layer — Zustand vs TanStack Query | Yes | Locale đến từ Repository nên do TanStack Query quản lý (`useBootstrapLocale`), KHÔNG tạo `settings/store.ts`. Không có Zustand store nào cho US này; `useMealStore` không đụng tới |
| Architecture & Data Layer — `{value && <Component/>}` với falsy | Yes | Điều kiện render duy nhất là `activeOption !== undefined` (`LanguageSelector.tsx:58`) và `errorCode !== null` — so sánh tường minh, không dựa vào truthiness của số/chuỗi |

### 9f. Automated Code Violation Scan

```text
$ grep -rn "console\.\(log\|error\|warn\)" src/features/settings/ app/settings/ \
    src/data/datasources/KeyValueStoreDataSource.ts src/i18n/
(no output — clean)

$ grep -Prn "[\x{0080}-\x{FFFF}]" src/features/settings/ app/settings/ src/i18n/appLocale.ts \
    | grep -vE '^[^:]+:[0-9]+: *(\*|/\*|//|\{/\*)'
(no output — clean)

$ grep -rn "SqliteMealDataSource\|ImageFileDataSource\|ImagePickerDataSource\
\|AudioRecordingDataSource\|AIServiceClient\|KeyValueStoreDataSource\|kv-store" \
    src/features/settings/screens/ src/features/settings/components/ \
    src/features/settings/hooks/ app/
(no output — clean, ADR-004 tôn trọng)

$ grep -rn "register(" src/features/settings/
(no output — clean)

$ grep -rn "Alert.alert\|TouchableOpacity\|#FF7F50\|: any\b\|form.watch(\|gap-0" \
    src/features/settings/ app/settings/ src/i18n/ src/components/ErrorBoundary.tsx
(no output — clean)
```

Reachability — mọi file mới đều có consumer (không có code unreachable):

```text
$ grep -rn "import.*LanguageSelector\|import.*LocaleBootGate\|import.*SettingsHomeScreen\
\|import.*useActiveLocale\|import.*useChangeLocale\|import.*useBootstrapLocale\
\|import.*localeSettingRepository\|import.*keyValueStoreDataSource\
\|import.*applyLocaleToRuntime\|import.*appLocaleSchema" src/ app/
src/features/settings/repositories/LocaleSettingRepository.ts:1:import { keyValueStoreDataSource } from '@/data/datasources/KeyValueStoreDataSource';
src/features/settings/repositories/LocaleSettingRepository.ts:3:import { appLocaleSchema } from '../schemas';
src/features/settings/components/LocaleBootGate.tsx:4:import { useBootstrapLocale } from '../hooks/useBootstrapLocale';
src/features/settings/hooks/useBootstrapLocale.ts:2:import { applyLocaleToRuntime } from '@/i18n';
src/features/settings/hooks/useBootstrapLocale.ts:4:import { localeSettingRepository } from '../repositories/LocaleSettingRepository';
src/features/settings/hooks/useChangeLocale.ts:2:import { applyLocaleToRuntime } from '@/i18n';
src/features/settings/hooks/useChangeLocale.ts:3:import { localeSettingRepository } from '../repositories/LocaleSettingRepository';
src/features/settings/hooks/useChangeLocale.ts:5:import { settingsKeys } from './useBootstrapLocale';
src/features/settings/screens/SettingsHomeScreen.tsx:9:import { LanguageSelector } from '../components/LanguageSelector';
src/features/settings/screens/SettingsHomeScreen.tsx:10:import { useActiveLocale } from '../hooks/useActiveLocale';
src/features/settings/screens/SettingsHomeScreen.tsx:11:import { useChangeLocale } from '../hooks/useChangeLocale';
app/_layout.tsx:9:import { LocaleBootGate } from '@/features/settings/components/LocaleBootGate';
app/settings/index.tsx:1:import { SettingsHomeScreen } from '@/features/settings/screens/SettingsHomeScreen';

$ grep -rn "/settings'\|open-settings-btn" src/ app/ --include='*.tsx' --include='*.ts'
src/features/meals/screens/LogMealHomeScreen.tsx:58:              onPress={() => router.push('/settings')}
src/features/meals/screens/LogMealHomeScreen.tsx:59:              testID="open-settings-btn"
--- entry point wired từ SCR_MEAL_001; không tạo home screen thứ hai
```

BR-US6.1-1 — audit hardcoded string toàn app (không chỉ feature mới):

```text
$ grep -rn "i18n\.t(\|i18next\.t(" src/ app/
src/components/ErrorBoundary.tsx:22: * Calling `i18n.t()` inside the class `render()` would freeze this text in whichever language was
--- match duy nhất là JSDoc giải thích tại sao KHÔNG dùng cách đó; 0 lời gọi thật

$ grep -rnE '(label|title|placeholder|accessibilityLabel)="[^"]+"' app/ src/ --include='*.tsx'
(no output — clean, mọi prop dạng này đều là t(...))

$ grep -rnE '>[A-Za-z][A-Za-z0-9 ,.!?:%-]{2,}<' app/ src/ --include='*.tsx'
(no output — clean, không có text node hardcode)

$ grep -Prn "[\x{0080}-\x{FFFF}]" app/ src/ --include='*.ts' --include='*.tsx' \
    | grep -vE '^[^:]+:[0-9]+: *(\*|/\*|//|\{/\*)'
src/theme/tokens.ts:3:export const BRAND_COLOR = '#FF7F50'; // Coral — SAD §6.5, dùng chung NativeWind + Paper
src/i18n/index.ts:16:  fallbackLng: FALLBACK_APP_LOCALE, // Fallback tiếng Việt (frontend-developer.md §Internationalization)
--- 2 match còn lại là comment cuối dòng (regex trên chỉ loại comment ĐẦU dòng), không phải UI text

$ grep -rl "useTranslation" src/ app/ --include='*.tsx' | sort
src/components/ErrorBoundary.tsx
src/features/meals/components/MealInputMethodActions.tsx
src/features/meals/components/MealTextDescriptionForm.tsx
src/features/meals/components/RecordingIndicator.tsx
src/features/meals/components/VoiceRecordingControls.tsx
src/features/meals/screens/LogMealHomeScreen.tsx
src/features/meals/screens/TextMealInputScreen.tsx
src/features/meals/screens/VoiceRecordingScreen.tsx
src/features/meals/screens/components/PendingCapturePreview.tsx
src/features/settings/components/LanguageSelector.tsx
src/features/settings/screens/SettingsHomeScreen.tsx
--- 11/11 file .tsx có text hiển thị đều dùng useTranslation(). 3 file .tsx KHÔNG có
    (LocaleBootGate: chỉ spinner, không text; app/settings/index.tsx + app/_layout.tsx: route/provider mỏng)

$ node -e "i18n key parity vi.json vs en.json"
vi keys: 54 | en keys: 54
missing in en.json: (none)
missing in vi.json: (none)
key order identical: true
US-6.1 keys: errors.SETTINGS-001 | settings.language.activeHint | settings.language.description
             | settings.language.optionEn | settings.language.optionVi
             | settings.language.sectionTitle | settings.title
empty values: (none)
```

kv-store resolution (Phase 0.5 — verify trước, không cài package mới):

```text
$ node -e "const p=require('./node_modules/expo-sqlite/package.json'); console.log(p.version); console.log(JSON.stringify(p.exports['./kv-store']))"
15.1.4
{"default":"./kv-store.js","types":"./kv-store.d.ts"}

$ ls node_modules/expo-sqlite/kv-store*
node_modules/expo-sqlite/kv-store.d.ts
node_modules/expo-sqlite/kv-store.js

$ strings dist/_expo/static/js/ios/*.hbc | grep -c "CREATE TABLE IF NOT EXISTS storage"
1
--- kv-store thực sự vào được bundle, không chỉ pass tsc

$ strings dist/_expo/static/js/ios/*.hbc | grep -o "settings.locale"
settings.locale
$ strings dist/_expo/static/js/ios/*.hbc | grep -o "settings.language.activeHint"
settings.language.activeHint

$ git diff --name-only -- frontend/package.json frontend/.env.example frontend/app.json
(no output — không thêm dependency, không đổi env/native config)
```

Actor Coverage: spec §3 có 1 actor duy nhất (Người dùng cuối, ADR-008 không có role/auth) → code
không có nhánh phân quyền nào. 1/1 khớp. Không có external actor, không cần quyền thiết bị.

### 9g. Pre-commit gates

```text
$ cd frontend && pnpm lint && pnpm format:check && pnpm typecheck && echo "ALL GATES PASS"
> nutriaitracker@0.1.0 lint /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> eslint .


> nutriaitracker@0.1.0 format:check /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> prettier --check "**/*.{ts,tsx,json}"

Checking formatting...
All matched files use Prettier code style!

> nutriaitracker@0.1.0 typecheck /Users/thai.nguyen/Personal/Code/NUTRI_AI_TRACKER/frontend
> tsc --noEmit

ALL GATES PASS

$ npx expo export --platform ios
› ios bundles (1):
_expo/static/js/ios/entry-3e42ba78febf5dc225d6d098a16fc089.hbc (4.73 MB)

› Files (1):
metadata.json (1.84 kB)

Exported: dist
```

`pnpm format` đã được chạy trước `format:check` và có sửa 1 file (`src/i18n/index.ts` — gộp dòng
import). Thư mục `dist/` sinh ra bởi lệnh export đã xóa sau khi verify (đã có trong `.gitignore`).

### FE Integration Check

| Mục | Kết quả | Evidence |
| --- | --- | --- |
| Component reachability (grep import) | Pass | 13 dòng import ở scan 9f — mọi file mới có ít nhất 1 consumer ngoài chính nó |
| Navigation entry point tồn tại | Pass | `router.push('/settings')` từ `open-settings-btn` trên `SCR_MEAL_001` (`LogMealHomeScreen.tsx:58`). Route file `app/settings/index.tsx` tồn tại nên path này hợp lệ (tsc pass) |
| Component có prop `visible`/`onDismiss` được mount | Pass | 1 `Snackbar` duy nhất, mount trực tiếp trong `SettingsHomeScreen` cùng `visible`/`onDismiss`. Không có Dialog/Portal nào |
| Không có `gap-0` vô lý | Pass | Scan `gap-0` trả 0 match (9f). Spacing dùng `gap-1/2/3/4` |
| Provider bọc đúng thứ tự | Pass | `LocaleBootGate` dùng `useQuery` nên phải nằm dưới `QueryClientProvider`, và dùng Paper `ActivityIndicator` nên phải nằm dưới `PaperProvider` — cả hai đúng (`app/_layout.tsx:17-23`) |

## 5. AI Confidence Report

- **Level**: 🟡 Medium
- **AI Confidence %**: 80%
- **Lý do**: Cả 3 AC đều có đường code tương ứng và AC-3 (điểm dễ sai nhất của US này) được bảo đảm
  bằng **cấu trúc** chứ không bằng quy ước: `saveLocale` throw trước khi dòng `applyLocaleToRuntime`
  chạy, và highlight derive từ i18next runtime nên không có state cục bộ nào cần rollback. Toàn bộ
  static gate (lint/format/typecheck/bundle) pass, `expo-sqlite/kv-store` đã được chứng minh vào tới
  bundle chứ không chỉ pass type-check, i18n parity 54/54. Điểm trừ: (1) chưa verify được trên thiết
  bị thật — AC-2 (restart) và AC-3 (lỗi storage) đều là hành vi runtime không kiểm chứng được bằng
  static analysis; (2) ngôn ngữ mặc định lần đầu là quyết định của AI, chưa có BA/PM xác nhận;
  (3) `LocaleBootGate` render 1 spinner thay cho `<Stack>` ở frame đầu — pattern này đúng theo tài
  liệu Expo Router (root layout gate khi chờ load resource) nhưng chưa quan sát thực tế trên device.
- **Self-Check**:
  - [x] Output matches acceptance criteria (3/3 AC có implementation path — xem mục 2)
  - [x] Referenced correct source documents (US-6.1_spec.md, screen-list.md `SCR_SETTINGS_001`,
        error-catalog.md `SETTINGS-001`/`SYS-001`, SAD ADR-002/004/008/009, US-1.3-FE-output.md làm
        precedent)
  - [x] Repository Pattern (ADR-004) tôn trọng — scan 9f xác nhận Screen/Hook/Component không import
        Data Source
  - [x] i18n đầy đủ 2 locale (54/54, thứ tự key giống nhau), không hardcode string toàn app
  - [x] Mở rộng i18n scaffold có sẵn, không dựng lại; không tạo error contract song song
  - [x] Không thêm dependency mới (đã verify `expo-sqlite/kv-store` resolve trước khi dùng)
  - [x] Không viết automated test (ADR-009), không commit, không tạo branch/PR, không sửa tracking
        file hay `us-tasks/US-6.1.md`
  - [x] Pre-commit gates pass (lint + format:check + typecheck + bundle)
  - [ ] Manual device verification (Phase 8) — CHƯA thực hiện, bàn giao `US-6.1-IT`
- **Uncertain Areas**:
  - **Ngôn ngữ mặc định lần đầu mở app** — spec §10 để `[TBD]`. Đã chọn detect locale thiết bị (mục
    2.2 #1). Nếu BA/PM muốn "luôn tiếng Việt", sửa 1 dòng: `detectDeviceLocale()` →
    `FALLBACK_APP_LOCALE` ở `src/i18n/appLocale.ts:25-29` và `src/i18n/index.ts:15`.
  - **Nhãn của 2 option được dịch theo locale** (vi: "Tiếng Việt"/"Tiếng Anh"; en:
    "Vietnamese"/"English"). Đây là suy diễn từ BR9.1 ("toàn bộ UI text song ngữ"). Nhiều app lại
    dùng endonym cố định ("Tiếng Việt"/"English" ở cả 2 locale) để người dùng không đọc được ngôn ngữ
    hiện tại vẫn tìm được lựa chọn của mình. Cần xác nhận hướng nào đúng ý.
  - **`LocaleBootGate` hiển thị spinner ở frame đầu** thay vì giữ splash screen. Dự án chưa có
    `expo-splash-screen` trong dependency nên không thể `preventAutoHideAsync()`; nếu reviewer muốn
    "không nháy spinner", cần thêm package đó — cố ý không tự thêm dependency trong task này.
  - **`applyLocaleToRuntime` thất bại sau khi ghi thành công**: về lý thuyết `i18n.changeLanguage()`
    có thể reject (resource đã bundle sẵn nên gần như không xảy ra). Khi đó storage đã có giá trị mới
    mà session hiện tại chưa đổi → lần mở app sau mới thấy ngôn ngữ mới. Chưa xử lý rollback vì
    spec §6 không mô tả case này và rollback sẽ tạo ra 2 nguồn sự thật.
  - **`SqliteMealDataSource` và `KeyValueStoreDataSource` mở 2 file DB khác nhau**
    (`nutriaitracker.db` và DB mặc định của `kv-store`). Không xung đột, nhưng nếu sau này muốn gộp
    về 1 file DB thì nên quyết định sớm.
- **Questions for Reviewer**:
  - **Open question for reviewer (quyết định do AI đưa ra, cần BA/PM chốt)**: ngôn ngữ mặc định lần
    đầu mở app — hiện detect theo locale thiết bị (`en` nếu thiết bị là tiếng Anh, còn lại `vi`).
    Phương án thay thế là **luôn tiếng Việt** bất kể thiết bị. Đây là `[TBD]` gốc trong spec §10 và
    cũng là câu hỏi đang mở trong AI Confidence Report của spec — cần cập nhật spec sau khi chốt.
  - Nhãn 2 option nên dịch theo locale (hiện tại) hay giữ endonym cố định? Xem Uncertain Areas.
  - Entry point vào Settings hiện là `IconButton` bánh răng ở góc phải tiêu đề `SCR_MEAL_001`.
    `screen-list.md` không mô tả vị trí entry point này — xác nhận đúng ý, hay muốn chỗ khác (ví dụ
    tab bar khi có Dashboard ở US-5.x)?
  - Đã sửa `ErrorBoundary` (file dùng chung, ngoài phạm vi feature `settings`) để fallback lỗi cũng
    đổi ngôn ngữ theo BR-US6.1-2. Xác nhận chấp nhận thay đổi ngoài scope này — xem mục 6.
  - Màn hình Settings hiện **chỉ có** mục Ngôn ngữ; entry point sang DailyGoalForm để US-6.2 tự thêm.
    Xác nhận không cần placeholder "Mục tiêu hằng ngày (sắp có)".
- **Recommendation**: Please clarify uncertain areas before deep review — cụ thể là câu hỏi về ngôn
  ngữ mặc định lần đầu (ảnh hưởng 2 dòng code + spec §10) và nhãn option. Cả hai đều không chặn việc
  review phần còn lại. Sau review code, unblock `US-6.1-TC` (chú ý gợi ý cách trigger AC-3 ở mục 3)
  rồi `US-6.1-IT` verify 3 AC trên thiết bị thật (iOS + Android).

## 6. Ghi chú ngoài phạm vi task

- **`frontend/src/components/ErrorBoundary.tsx`** — tách fallback UI thành function component
  `ErrorBoundaryFallback` dùng `useTranslation()`, thay cho `i18n.t()` gọi trực tiếp trong
  `render()` của class component. Lý do: `i18n.t()` không subscribe event `languageChanged`, nên
  nếu người dùng đổi ngôn ngữ khi fallback lỗi đang hiển thị, text sẽ giữ nguyên ngôn ngữ cũ — vi
  phạm BR-US6.1-1/BR-US6.1-2. Đây là vi phạm duy nhất tìm được trong code cũ; sửa ở đây thay vì tạo
  bug riêng vì nó nằm đúng trong phạm vi audit song ngữ toàn app của US này. Có thêm
  `testID="error-boundary-retry-btn"` cho nút thử lại (trước đó không có `testID`).
- **`frontend/src/features/meals/screens/LogMealHomeScreen.tsx`** — thêm `IconButton` bánh răng và
  đổi khối tiêu đề thành `flex-row` để chứa nó. Ảnh hưởng tới `SCR_MEAL_001` (thuộc
  US-1.1/US-1.2/US-1.3) nên ghi nhận ở đây. Không đổi hành vi nào có sẵn; 4 nút nhập bữa ăn giữ
  nguyên `testID` và vị trí.
- **`frontend/src/i18n/index.ts`** — thêm `supportedLngs: APP_LOCALES`. Trước đây i18next chấp nhận
  bất kỳ mã ngôn ngữ nào truyền vào; nay giới hạn đúng 2 locale app có bản dịch, để một mã lạ (ví
  dụ từ giá trị storage cũ) không thể đưa UI vào trạng thái thiếu bản dịch.
- **Error contract vẫn song song** — `src/lib/errors.ts` (`AppError`) và
  `src/features/meals/errors.ts` (`MealCaptureError`) vẫn tồn tại cùng lúc, như nợ kỹ thuật đã ghi
  nhận ở `US-1.3-FE-output.md` mục 6. US-6.1 dùng `src/lib/errors.ts` (contract mới hơn) và **không**
  đụng tới file kia. Đây là US thứ 3 chạm vào error handling — theo ghi chú của US-1.3, đã tới lúc
  nên tạo CR gộp 2 contract trước khi có US thứ 4.
- **`src/features/settings/` không có `store.ts`** — có chủ đích. Locale đến từ Repository nên thuộc
  TanStack Query; Zustand chỉ dành cho UI/client state thuần (SAD §6.1). Nếu US-6.2 cần client state
  riêng cho form DailyGoal thì tạo store lúc đó.

## 7. Change Log

| Version | Date | Change | Author |
| --- | --- | --- | --- |
| 1.0 | 2026-07-26 | Implement US-6.1-FE theo skill `frontend-feature` (Phase 0 → 10). Chốt 2 giả định: default lần đầu = locale thiết bị, storage = `expo-sqlite/kv-store`. Phase 8 device verification bàn giao `US-6.1-IT`. | AI (frontend-feature) |
