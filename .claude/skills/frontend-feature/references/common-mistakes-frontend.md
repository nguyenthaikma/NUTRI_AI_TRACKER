# Common Mistakes to Avoid — Frontend (React Native / Expo)

Single source of truth for frontend mistake patterns trong dự án này. Backend mistakes: xem skill retool riêng cho backend (chưa áp dụng — MVP không có backend, xem `docs/infra/system-architecture.md` ADR-002).

> Dự án này **không có** roles/authentication (ADR-008), **không có** Figma/design system chính thức (chỉ 1 brand color, xem §9 SAD), và **không có** automated test infra (ADR-009). Các mục liên quan 3 điều này đã được loại bỏ khỏi danh sách — không áp dụng cho NutriAITracker.
>
> Một số mục "React Native Platform-specific" bên dưới được viết dựa trên tinh thần của bộ guideline cộng đồng tại <https://github.com/vercel-labs/agent-skills/tree/main/skills/react-native-skills> (repo không có LICENSE file — nội dung dưới đây là diễn giải lại theo văn phong dự án, không copy nguyên văn).

---

## Frontend

### Architecture & Data Layer

- **Component ẩn hoàn toàn khi Repository/AI trả lỗi** — khi spec nói "vẫn hiển thị UI với fallback khi lỗi", parent phải check `isError` từ TanStack Query và render kèm fallback props, KHÔNG `{data && <Component>}` (ẩn hẳn khi lỗi). Dùng `{(data || isError) && <Component fallbackProps>}`
- **`{value && <Text>...</Text>}` khi `value` là số/chuỗi rỗng (falsy nhưng không phải boolean)** — `{count && <Badge/>}` khi `count = 0` sẽ render ra CHỮ `"0"` ngoài `<Text>` (crash hoặc hiển thị sai), không phải "ẩn component" như mong đợi. Luôn ép về boolean tường minh: `{count > 0 && <Badge/>}` hoặc `{Boolean(count) && <Badge/>}` — đặc biệt chú ý với field số như `streakDays`, số bữa ăn trong ngày
- **Field trong `types.ts` nhưng không được dùng ở component nào** — khi Repository/AI trả field (vd. `aiFeedback`), component PHẢI đọc và hiển thị nó. Luôn cross-check: mọi field trong `types.ts` phải xuất hiện ở đâu đó trong render
- **Screen/Store gọi thẳng Data Source, bỏ qua Repository** — `SqliteMealDataSource`/`ImageFileDataSource`/`AIServiceClient` CHỈ được gọi từ bên trong Repository (ADR-004). Nếu thấy `import { sqliteMealDataSource }` trong file `screens/` hoặc `store.ts` → vi phạm kiến trúc, phải sửa để gọi qua `mealRepository`
- **Server/AI data lưu trong Zustand** — dùng TanStack Query cho toàn bộ data từ Repository, Zustand chỉ giữ UI/client state thuần
- **Subscribe toàn bộ Zustand store thay vì chỉ field cần dùng** — `const store = useMealStore()` khiến component re-render mỗi khi BẤT KỲ field nào trong store đổi. Dùng selector: `const locale = useSettingsStore((s) => s.locale)` để chỉ re-render khi đúng field đó đổi
- **`setState(value)` dựa trên state cũ đọc trực tiếp thay vì functional updater** — `setCount(count + 1)` trong callback/closure có thể đọc `count` đã stale (cũ). Khi giá trị mới phụ thuộc giá trị cũ, dùng `setCount((prev) => prev + 1)` để luôn chắc chắn lấy giá trị mới nhất
- **Nén ảnh SAU khi gửi AI thay vì TRƯỚC (vi phạm BR1.1)** — LUÔN `expo-image-manipulator` compress ảnh TRƯỚC khi encode Base64 gửi `AIServiceClient`. Gửi ảnh gốc chưa nén vừa chậm (NFR4) vừa tốn chi phí API không cần thiết (NFR2)
- **Không kiểm tra kết nối mạng trước khi gọi AI (vi phạm NFR1)** — mọi luồng phụ thuộc AI (log meal, re-prompt, AI Coach) PHẢI check network status trước, fail-fast với thông báo rõ ràng thay vì để request treo/timeout im lặng
- **`useMemo`/`useCallback`/`React.memo` áp dụng không có bằng chứng** — dự án này KHÔNG giả định React Compiler (xem `frontend-tech-stack.md` §1). Chỉ thêm memoization khi có bằng chứng re-render thừa gây lag thực tế (qua Profiler), không optimize sớm gây code khó đọc mà không có lợi ích đo được
- **Raw touchable (`Pressable`/`TouchableOpacity`) thay vì Paper `<Button>` cho action button chuẩn** — dùng `<Button>` với variant nhất quán design system; chỉ tự viết touchable khi cần custom touch target mà Paper không hỗ trợ (vd. toàn bộ 1 `Card` bấm được, không phải button thường)
- **`TouchableOpacity`/`TouchableHighlight` thay vì `Pressable` khi cần touchable tự viết** — 2 API này cũ hơn, ít linh hoạt hơn cho custom feedback state. Luôn dùng `Pressable` (từ `react-native`) làm mặc định. **Ngoại lệ có điều kiện**: chỉ khi màn hình dùng `ScrollView` từ `react-native-gesture-handler` (vd. nếu sau này thêm swipe-to-delete/swipe action cho list item — hiện KHÔNG có nhu cầu này, SAD §1.1 xác nhận không có sửa/xoá bữa ăn), thì `Pressable` bên trong list item nên import từ `react-native-gesture-handler` thay vì `react-native` để tránh xung đột gesture giữa scroll và tap. Không tự ý trộn 2 nguồn `Pressable` trong cùng 1 list khi chưa cần
- **Ảnh render bằng RN `<Image>` thay vì `expo-image`** — Meal List/Detail hiển thị ảnh bữa ăn đã log: dùng `<Image>` từ `expo-image` (không phải `react-native`) để có caching, placeholder blurhash, và progressive loading tốt hơn. `expo-image-picker`/`expo-image-manipulator` chỉ lo việc CHỤP/NÉN ảnh — component HIỂN THỊ ảnh là `expo-image` riêng
- **Custom picker tự viết thay vì `Menu` pattern đã chuẩn hoá** — xem `component-patterns.md` Dropdown pattern; không tự implement lại dropdown logic
- **Component > 200 dòng** — tách component con
- **Component dùng riêng 1 screen nhưng đặt trong `components/` chung** — giữ trong `screens/` hoặc feature-scoped `components/` folder, không lên shared
- **`Alert.alert()` cho thông báo thường xuyên (thành công/lỗi nhẹ)** — dùng Paper `Snackbar`. `Alert.alert()` là native dialog chặn tương tác, chỉ dùng cho confirm quan trọng (vd. xác nhận huỷ dữ liệu)
- **`ErrorBoundary` chỉ ở root** — bọc thêm ở từng feature/screen quan trọng để lỗi 1 màn hình không kéo sập toàn app
- **Component nhận data động không có `key` prop** — khi component (form, detail card) render với data thay đổi theo lựa chọn user, PHẢI có `key={selectedItem.id}` để force remount, tránh state cũ leak sang item mới
- **`form.watch()` thay vì `useWatch()`** — `useWatch({ control, name })` từ `react-hook-form` đảm bảo re-render đúng theo thiết kế, `form.watch()` trong callback không trigger re-render tin cậy — dùng `useWatch` cho field cần reactive UI (vd. hiện field phụ khi chọn 1 option)

### TypeScript & Code Quality

- **`type` thay vì `interface`** cho object shape
- **`enum` keyword** — `erasableSyntaxOnly` cấm dùng. Dùng object `as const`
- **Biến/import không dùng** — `noUnusedLocals` fail. Xoá hoặc prefix `_`
- **Tham số không dùng** — `noUnusedParameters` fail. Prefix `_`
- **Thiếu path alias `@/`** — không dùng relative `../../`
- **`any` type** — dùng `unknown` nếu thật sự chưa biết type
- **Prefix `^` trong package version** — phải pin exact

### Styling & Design System (NativeWind + React Native Paper)

- **Giả định `flexDirection: 'row'` mặc định như web** — React Native mặc định `flexDirection: 'column'`, KHÔNG phải `'row'` như CSS flexbox trên web. Layout ngang (2 phần tử cạnh nhau) LUÔN cần `flex-row` tường minh — quên dòng này là lỗi layout phổ biến nhất khi chuyển từ web sang RN
- **Text không bọc trong `<Text>`** — React Native BẮT BUỘC mọi nội dung chữ phải nằm trong component `<Text>`, không thể render text node trực tiếp trong `<View>` như `<div>` trên web (sẽ crash hoặc warning)
- **Thiếu `SafeAreaView`/safe area insets** — nội dung bị che bởi notch/status bar (iOS) hoặc navigation bar (Android). Dùng `useSafeAreaInsets()` hoặc `SafeAreaView` cho mọi screen root, đặc biệt màn hình có header/footer cố định. Với `ScrollView`/`FlatList` cuộn full-screen, dùng thêm `contentInsetAdjustmentBehavior="automatic"` (iOS) hoặc padding tính từ `useSafeAreaInsets()` cho content bên trong, không chỉ bọc ngoài
- **Shadow chỉ set 1 platform** — iOS cần `shadowColor`/`shadowOffset`/`shadowOpacity`/`shadowRadius`, Android cần `elevation`. Set thiếu 1 bên khiến shadow biến mất hoàn toàn trên platform đó. Kiểm tra trên CẢ 2 simulator/device trước khi coi là xong
- **Brand color hardcode `#FF7F50` rải rác** — dùng token từ `src/theme/tokens.ts`, import vào CẢ NativeWind config VÀ Paper theme — không hardcode hex ở component
- **`gap-*`/`p-*`/`m-*` tuỳ tiện không nhất quán** — vì không có Figma chính thức, giữ 1 bộ spacing scale nhất quán nội bộ (dùng scale mặc định Tailwind của NativeWind: 4px increments) thay vì mỗi màn hình 1 kiểu
- **Border đôi trên container lồng nhau** — chỉ giữ class structural trên wrapper ngoài cùng
- **Thiếu icon dẫn đầu trong input khi spec mô tả có icon** — implement đúng theo spec, không bỏ qua vì Paper `TextInput` không có sẵn slot icon (dùng prop `left`/`right` của Paper `TextInput`)

### i18n & Content

- **Hardcode string hiển thị cho user** — luôn dùng `useTranslation()`
- **Thiếu key ở 1 trong 2 locale** — phải thêm vào CẢ `vi.json` VÀ `en.json`
- **Hardcode chuỗi phụ thuộc locale** — tên thứ trong tuần, tên tháng, định dạng ngày PHẢI qua i18n key, không hardcode constant (`const DAYS = ['T2', 'T3', ...]`)
- **Snackbar/thông báo thiếu ngữ cảnh spec** — nội dung phải khớp chính xác AC/spec, không đơn giản hoá hoặc bỏ bớt thông tin
- **i18n text mâu thuẫn business rule** — cross-check với UI Rules trong spec
- **Key i18n sai ngữ nghĩa cho hành động** — vd. `common.back` chỉ dùng cho điều hướng, không dùng cho hành động thu gọn/mở rộng nội dung

### Forms & Validation

- **`.refine()` trên `z.enum()` để bắt required** — dùng `z.enum([...], { message: 'key' })` thay vì `.refine()`
- **Thiếu validate format ngày** — `z.string().min(1)` không validate format. Thêm `.regex(/^\d{4}-\d{2}-\d{2}$/)`
- **Thiếu hint text từ spec** — render hint bằng Paper `HelperText`
- **`register()` (uncontrolled) trộn với controlled `value` cho cùng field** — vì mọi input Paper trong dự án này bắt buộc dùng `Controller` (không dùng `register()` trực tiếp trên Paper component), tránh trộn 2 kiểu binding trên cùng field
- **`!value` không phân biệt được `''` và `null`** — `!''` cũng là `true` như `!null`. Khi field dùng `null` = "không có giá trị" và `''` = "user vừa xoá", dùng check tường minh `value === null || value === undefined`
- **`useEffect` reset form với `form` trong deps** — gây reset form ở mọi render. Dùng `item.id` làm dep thay vì object `form`
- **Field nullable + `.regex()` chặn submit khi để trống** — field `nullable().optional()` với `''` pass `z.string()` nhưng fail `.regex()`. Dùng `.regex(...).or(z.literal(''))` hoặc `.transform(v => v || null)` TRƯỚC `.regex()`
- **Submit button bật dù field required còn trống** — dùng `useForm({ mode: 'onChange' })` để `isValid` cập nhật real-time, disable submit bằng `!isDirty || !isValid || isSubmitting`
- **Input type không nhất quán cho cùng field ở nơi khác trong app** — nếu 1 field (vd. `calories`) xuất hiện ở nhiều form, giữ cùng kiểu input (numeric TextInput) mọi nơi

### Layout & Navigation

- **Component (Dialog/modal) build xong nhưng không mount ở screen gọi nó** — mọi Dialog/Portal component PHẢI được mount ở screen kích hoạt nó theo spec Main Flow. Sau khi hoàn thành, grep import của component — 0 consumer ngoài chính thư mục nó = unreachable = bug
- **Thiếu wiring điều hướng** — screen mới cần `router.push()`/`router.replace()` (Expo Router) gắn đúng vào entry point hiện có; screen không ai điều hướng tới là unreachable
- **Cấu hình lại navigator bằng JS-based thay vì native** — Expo Router mặc định dùng native stack/tab navigator (qua React Navigation) — không tự thay bằng JS-based navigator/animation tuỳ chỉnh trừ khi có lý do rõ ràng, native navigator cho gesture/transition mượt hơn và đúng platform convention hơn
- **Spec nói "modal"/"dialog" nhưng code dùng inline `View` conditional thay vì Paper `Dialog`+`Portal`** — giữ đúng terminology: spec nói modal → code phải dùng overlay thật (Dialog), không phải toggle hiển thị 1 View thường
- **Thiếu debounce cho search input** — dùng debounce (vd. 300ms) cho input tìm kiếm để tránh query liên tục khi gõ
- **Nút "xoá bộ lọc" không check đủ mọi filter dimension** — nếu màn hình có nhiều filter (ngày, loại bữa ăn...), điều kiện hiện nút reset phải check ĐỦ tất cả, không chỉ 1-2 filter
- **Text tĩnh trong khi dữ liệu phải động** — dữ liệu như macro value, ngày, feedback AI PHẢI lấy từ Repository/AI response thực tế, không render static i18n text giả định giá trị cố định
- **Thiếu label/heading phía trên khối dữ liệu** — nếu spec mô tả có label (vd. "Bữa ăn hôm nay"), phải render, không bỏ qua vì component tự nó có vẻ đã rõ nghĩa

### React Native Platform-specific

- **Keyboard che input, thiếu `KeyboardAvoidingView`** — form có nhiều input trên iOS cần bọc `KeyboardAvoidingView` (hoặc dùng `react-native-keyboard-controller`) để tránh bàn phím che field đang nhập
- **`FlatList` với `renderItem` inline arrow function mới mỗi render** — gây re-render toàn bộ item không cần thiết. Định nghĩa `renderItem` ổn định (ngoài JSX hoặc qua `useCallback` có justification) + luôn có `keyExtractor` ổn định
- **`style`/object/array literal tạo mới mỗi render truyền vào list item** — `<View style={{ padding: 8 }}>` hoặc `data={[...arr]}` tạo mới trong `renderItem` phá vỡ shallow comparison, khiến `React.memo` (nếu có) trên item component vô nghĩa. Định nghĩa style/object ở ngoài scope render (NativeWind `className` string là hằng số nên KHÔNG bị lỗi này — ưu tiên `className` hơn `style` object cho trường hợp này)
- **Không cache/optimize ảnh trong list item** — Meal List item có ảnh bữa ăn: dùng `expo-image` (có cache mặc định) thay vì `Image` thường, tránh load lại ảnh mỗi lần list re-render/scroll
- **API key AI provider hardcode trong source thay vì `app.config.ts` + EAS Secrets** — không commit key thật vào git; xem `frontend-tech-stack.md` §12
- **Khởi tạo `new Intl.NumberFormat()`/`new Intl.DateTimeFormat()` bên trong component render** — app format nhiều số liệu (calories, macro, ngày) — khởi tạo `Intl` object tốn chi phí, nên đưa ra module scope (ngoài component) hoặc `useMemo` nếu cần theo locale động, không tạo mới mỗi render
- **Quên test cả 2 platform (iOS + Android)** — behavior mặc định (shadow, safe area, keyboard, back gesture) khác nhau giữa 2 platform — verify thủ công trên cả 2 trước khi coi task hoàn thành (theo PRD §7.3 manual verification)
- **Thêm thư viện JS bottom sheet (`@gorhom/bottom-sheet` hoặc tương tự) khi cần UI dạng bottom sheet** — hiện tại app KHÔNG có màn hình nào dùng bottom sheet (vd. chọn nguồn ảnh ở Home screen dùng 2 nút "Chụp ảnh"/"Chọn từ thư viện" trực tiếp, không qua sheet trung gian — theo PRD ưu tiên giảm thiểu thao tác). Nếu sau này phát sinh nhu cầu bottom sheet thật (action sheet nhiều lựa chọn...), dùng Expo Router route với `presentation: 'formSheet'`, hoặc RN `<Modal presentationStyle="formSheet">` nếu không cần tách route riêng — KHÔNG thêm JS bottom-sheet library, vì native form sheet có sẵn swipe-to-dismiss, keyboard avoidance, accessibility mà JS lib phải tự implement lại. Paper `Dialog`+`Portal` vẫn chỉ dùng cho dialog xác nhận/correction giữa màn hình (vd. re-prompt) — không phải bottom sheet, 2 pattern này KHÔNG thay thế cho nhau

### Environment

- **Thiếu `EXPO_PUBLIC_*` var trong `.env.example`** — mọi var mới trong `src/config/env.ts` phải đồng bộ với `.env.example` (placeholder, không phải giá trị thật)

---

## Phase 9f Checklist — Detailed Items by Category

> Được tham chiếu bởi `SKILL.md` Phase 9f. Trả lời Yes/No + evidence cho từng mục áp dụng được.

### Flex layouts

- [ ] Có container nào cần layout ngang nhưng thiếu `flex-row` không? (mặc định RN là column) — Phải là No.
- [ ] Mọi text có được bọc trong `<Text>` không? — Phải là Yes.
- [ ] Error state có được xử lý không? (`isError` từ TanStack Query → hiện fallback, không ẩn component) — Phải là Yes.

### Dropdowns / Menu

- [ ] Dropdown có dùng pattern `Menu` + `Controller` chuẩn (xem `component-patterns.md`) không, thay vì tự viết custom picker? — Phải là Yes.

### Filters / List screens

- [ ] Nút "xoá bộ lọc" (nếu có) check ĐỦ mọi filter dimension? — Phải là Yes.
- [ ] `FlatList` có `keyExtractor` ổn định và `renderItem` không tạo function mới mỗi render? — Phải là Yes.

### Forms

- [ ] Submit button dùng `disabled={!isDirty || !isValid || isSubmitting}`? — Phải là Yes.
- [ ] Mọi Paper input dùng `Controller` (không `register()` trực tiếp)? — Phải là Yes.
- [ ] Field nullable với `.regex()` có `.or(z.literal(''))` hoặc `.transform()`? — Phải là Yes.

### Navigation

- [ ] Screen mới có `router.push()`/tương đương gắn vào entry point hiện có? — Phải là Yes.
- [ ] Dialog/modal component có consumer mount nó không? Grep: `grep -rn "import.*{ComponentName}" src/ | grep -v "\.test\."` — phải có ít nhất 1 kết quả ngoài thư mục chính nó.

### i18n

- [ ] Mọi string hiển thị dùng `useTranslation()`? — Phải là Yes.
- [ ] Key có ở CẢ `vi.json` VÀ `en.json`? — Phải là Yes.
- [ ] Không có chuỗi hardcode phụ thuộc locale (tên thứ, tên tháng)? — Phải là Yes.

### Repository / Data layer (ADR-004)

- [ ] Screen/Store có gọi thẳng Data Source (`SqliteMealDataSource`/`AIServiceClient`) thay vì qua Repository không? — Phải là No.
- [ ] Ảnh có được nén (`expo-image-manipulator`) TRƯỚC khi gửi AI không? — Phải là Yes.
- [ ] Có kiểm tra network trước khi gọi AI không? — Phải là Yes.

### Environment vars

- [ ] Mọi `EXPO_PUBLIC_*` var mới có trong `.env.example`? — Phải là Yes.
- [ ] API key AI provider đi qua `app.config.ts` + EAS Secrets, không hardcode source? — Phải là Yes.

---

## Historical Bug Timeline (Frontend)

> Chưa có bug nào được log cho NutriAITracker tại thời điểm retool skill này (2026-07-25) — dự án mới ở Sprint 1, chưa có source code (`FOUND-RN-SETUP` chưa chạy). Mục này sẽ được cập nhật dần qua `/log-bug` khi phát hiện bug thật trong quá trình phát triển, để các rule ở trên có context "tại sao" cụ thể cho dự án này thay vì chỉ là nguyên tắc chung.
