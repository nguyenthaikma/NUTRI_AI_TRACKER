# General Frontend Rules & Tech Stack

> Stack thực tế của NutriAITracker: **mobile-only, client-only MVP** (React Native/Expo). Theo `docs/infra/system-architecture.md` (SAD) — nguồn quyết định, KHÔNG theo stack mặc định của `CLAUDE.md` gốc repo (Python/FastAPI + React/Vite web).
> Cấu trúc thư mục ở mục 2 là đề xuất dựa trên SAD; sẽ được xác nhận/điều chỉnh khi task `FOUND-RN-SETUP` (bootstrap Expo project) chạy thực tế.

## 1. Core Technology

| Component | Technology | Ghi chú |
| --- | --- | --- |
| **Language** | TypeScript 5.x (strict mode) | |
| **Framework** | React Native (Expo, managed workflow) | Không phải React DOM/Vite — không có SSR/CSR, không có `window`/`document` |
| **Package Manager** | `pnpm` | Cần Expo pnpm compatibility (SDK hiện đại hỗ trợ chính thức) — verify tại thời điểm `FOUND-RN-SETUP` |
| **Navigation** | Expo Router (file-based routing) | Thay cho React Router DOM. Route file sống trong `app/`, phải có `export default` |
| **Styling** | NativeWind | Cú pháp Tailwind-like (`className`) cho `View`/`Text`, KHÔNG phải CSS thật — không có mọi Tailwind feature (vd. không có `:hover`) |
| **UI Component Library** | React Native Paper (Material Design) | Thay cho shadcn/ui. Dùng cho Button, Dialog, TextInput, Menu, Snackbar, Card... |
| **Server/Async State** | TanStack React Query v5 | Query/Mutation hook wrap **Repository call** (không phải REST `apiClient` — MVP không có backend riêng, xem ADR-002/ADR-004 SAD) |
| **Client State** | Zustand | Store gọi Repository, KHÔNG gọi thẳng Data Source (SQLite/File/AI Client) — Repository Pattern bắt buộc (ADR-004) |
| **Forms** | React Hook Form + Zod + `@hookform/resolvers` | Giữ nguyên logic validation, chỉ đổi input component sang Paper `TextInput`/`Controller` |
| **Local Database** | `expo-sqlite` | Lưu `Meal`, `DailyGoal` (BR4.1) |
| **Local File Storage** | `expo-file-system` | Lưu ảnh bữa ăn |
| **Image Capture/Compression** | `expo-image-picker` + `expo-image-manipulator` | Nén ảnh TRƯỚC khi encode Base64 gửi AI (BR1.1) |
| **Image Display** | `expo-image` (`<Image>` từ `expo-image`, KHÔNG phải từ `react-native`) | Render ảnh bữa ăn ở Meal List/Detail — có cache, blurhash placeholder, progressive loading sẵn |
| **Touchable** | `Pressable` (khi cần touchable ngoài Paper `<Button>`) | Không dùng `TouchableOpacity`/`TouchableHighlight` (API cũ hơn) cho custom touch target mới |
| **Voice Input** | `expo-av` | Ghi âm; transcribe/hiểu giọng nói do AI provider đảm nhận |
| **AI Provider** | Gemini API và/hoặc OpenAI API | Gọi trực tiếp từ client qua `AIServiceClient` (ADR-005 — chấp nhận rủi ro lộ key ở MVP) |
| **i18n** | `i18next` + `react-i18next` + `expo-localization` | `expo-localization` detect locale mặc định thiết bị; user đổi thủ công qua Settings (FR9) |
| **Date/Time** | `dayjs` (timezone Asia/Ho_Chi_Minh) | Giữ nguyên, hoạt động bình thường trong RN |
| **Icons** | `@expo/vector-icons` (`MaterialCommunityIcons`) | Thay cho `lucide-react`. Khớp icon set mặc định của React Native Paper |
| **Notifications** | React Native Paper `Snackbar` | Thay cho `sonner` toast (web-only) |
| **Build & Phân phối** | Expo Application Services (EAS Build/Submit) | Không có Docker/nginx — không có server để deploy trong MVP |
| **Memoization** | `useMemo`/`useCallback`/`React.memo` thủ công khi cần | KHÔNG giả định React Compiler — chưa xác nhận ổn định cho RN/Metro ở SDK hiện tại. Chỉ optimize khi có bằng chứng re-render thừa (profiler), không optimize sớm |
| **Testing** | KHÔNG có automated test trong MVP | ADR-009 + PRD §7.3 — chỉ manual verification. Xem mục 9 |

## 2. Project Architecture

> Kiến trúc theo SAD §5.3 (Component Diagram): `Screen → Zustand Store → Repository → Data Source`. UI/Store KHÔNG BAO GIỜ gọi thẳng `expo-sqlite`/`expo-file-system`/`AIServiceClient` — luôn qua Repository interface (ADR-004).

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Routes** | `app/` | Expo Router file-based routes — file MỎNG, chỉ import và render Screen component từ `src/features/<name>/screens/` |
| **Root layout** | `app/_layout.tsx` | Providers: `QueryClientProvider`, `PaperProvider` (theme), i18n init, root `ErrorBoundary` |
| **Features** | `src/features/<name>/` | Feature modules: types, schemas, repositories, hooks, store, components, screens |
| **Data Sources** | `src/data/datasources/` | `SqliteMealDataSource`, `ImageFileDataSource`, `AIServiceClient` (Gemini/OpenAI adapter) — implementation chi tiết của data access, chỉ được gọi bởi Repository cùng feature |
| **DB Schema** | `src/data/db/` | `expo-sqlite` schema definition, migration helper |
| **Shared Components** | `src/components/` | `ErrorBoundary`, layout wrappers dùng chung nhiều feature |
| **Theme** | `src/theme/` | Single source of truth cho brand color (`#FF7F50` Coral) — export dùng chung bởi NativeWind config VÀ Paper theme object để tránh lệch màu giữa 2 hệ thống styling |
| **i18n** | `src/i18n/` | Config + `locales/{vi,en}.json` |
| **Lib** | `src/lib/` | Utility functions thuần (không phụ thuộc platform) |
| **Config** | `src/config/` | Env vars (`EXPO_PUBLIC_*`), AI provider config |

## 3. Feature Module Convention

```text
src/features/<name>/
├── types.ts                    # Interfaces cho domain model (Meal, DailyGoal...)
├── schemas.ts                  # Zod validation schemas
├── repositories/
│   └── <name>Repository.ts     # Interface + implementation, gọi Data Source(s)
├── hooks/                      # useQuery/useMutation wrap Repository call
│   ├── useGetXxx.ts
│   └── useSubmitXxx.ts
├── store.ts                    # Optional: Zustand store cho feature-specific client state
├── components/                 # Feature-scoped UI components (không phải route)
└── screens/                    # Screen implementation, render bởi route file trong app/
    └── XxxScreen.tsx
```

> Route file trong `app/` chỉ làm 1 việc: `export default function Route() { return <XxxScreen />; }` (kèm `useLocalSearchParams()` nếu cần lấy route param). Toàn bộ logic thật nằm trong `screens/`.

## 4. Naming Conventions (STRICT)

| Context | Convention | Example |
| --- | --- | --- |
| **Screens** | `PascalCase.tsx`, suffix `Screen` | `MealDetailScreen.tsx` |
| **Components** | `PascalCase.tsx` | `MacroSummaryCard.tsx` |
| **Repositories** | `PascalCase.ts`, suffix `Repository` | `MealRepository.ts` |
| **Data Sources** | `PascalCase.ts`, suffix `DataSource`/`Client` | `SqliteMealDataSource.ts`, `AIServiceClient.ts` |
| **Hooks** | `camelCase.ts`, prefix `use` | `useGetMealsByRange.ts` |
| **Utils/Config** | `camelCase.ts` | `imageCompression.ts` |
| **Types/Interfaces** | `PascalCase` | `interface Meal`, `type MacroResult` |
| **Zustand stores** | `use<Name>Store` | `useMealStore` |
| **Route files** | Theo Expo Router convention | `app/meal/[id].tsx`, `app/(tabs)/index.tsx` |

## 5. Coding Standards (STRICT)

- **Language**: Code, comment, commit message bằng tiếng Anh
- TypeScript **strict mode** — không dùng `any` trừ khi thật sự cần thiết
- 2-space indentation, single quotes, semicolons (Prettier enforced)
- Dùng `const` thay `let`, không bao giờ dùng `var`
- Dùng `interface` thay `type` cho object shape
- Named export cho mọi thứ; default export CHỈ cho route file trong `app/` (bắt buộc bởi Expo Router) và Screen component
- Path alias `@/` cho import từ `src/`
- **Pin exact version** — không dùng prefix `^` trong `package.json`

## 6. Theming — Brand Color & Design Tokens

> PRD §6.5 chỉ chốt 1 màu chủ đạo: `#FF7F50` (Coral). Không có Figma/design system chính thức — phần còn lại (màu phụ, typography, spacing) do dev tự thiết kế dựa trên màu chủ đạo, cần nhất quán nội bộ.

- Định nghĩa 1 lần tại `src/theme/tokens.ts` (vd. `export const BRAND_COLOR = '#FF7F50';`), import vào CẢ HAI: `tailwind.config.js` (NativeWind) VÀ Paper `MD3Theme` object (qua `PaperProvider theme={...}`) — không hardcode `#FF7F50` ở nơi khác
- NativeWind dùng cho layout/spacing/typography utility (`flex-1`, `p-4`, `gap-2`, `text-base`)
- Paper component dùng cho interactive/complex widget (Button, TextInput, Dialog, Snackbar, Menu, Card) — theme qua prop `theme` hoặc `PaperProvider`, KHÔNG override bằng NativeWind className lên Paper component (có thể xung đột style resolution)
- Icon: `@expo/vector-icons/MaterialCommunityIcons`, truyền tên icon dạng string cho Paper (`icon="camera"`), hoặc render trực tiếp cho non-Paper UI

## 7. State Management Rules

| State Type | Tool | Khi nào dùng |
| --- | --- | --- |
| **Async/Repository data** | TanStack Query | Đọc/ghi `expo-sqlite`, gọi `AIServiceClient` — qua Repository, có cache + loading/error state |
| **Client/UI state** | Zustand | State chia sẻ nhiều screen (vd. locale hiện tại, theme) — gọi Repository qua interface, không gọi Data Source trực tiếp |
| **Form state** | React Hook Form | Input, validation |
| **Route params** | Expo Router `useLocalSearchParams()` | Thay cho URL query string của web |
| **Local state** | `useState` | UI state riêng 1 component |

> **KHÔNG** lưu kết quả Repository/AI call trong Zustand — dùng TanStack Query cho toàn bộ async data.

## 8. Data & Repository Rules

- Mọi truy cập data (SQLite, File Storage, AI provider) đi qua **Repository interface** (`MealRepository`, `GoalRepository`) — Screen/Store/Hook không bao giờ import trực tiếp `SqliteMealDataSource`/`AIServiceClient` (ADR-004)
- TanStack Query hook gọi method của Repository trong `queryFn`/`mutationFn`, KHÔNG gọi Data Source trực tiếp
- **Network check trước khi gọi AI** (NFR1) — không có offline mode; kiểm tra kết nối trước, fail-fast với thông báo rõ ràng thay vì để timeout im lặng
- **Nén ảnh trước khi gửi AI** (BR1.1) — luôn `expo-image-manipulator` compress TRƯỚC khi encode Base64, không gửi ảnh gốc
- Repository method trả về domain type (`Meal`, `DailyGoal`) đã map từ raw SQLite row — component không tự parse raw DB row

## 9. Testing Strategy — KHÔNG áp dụng cho MVP

> ADR-009 (SAD) + PRD §7.3: MVP không đầu tư automated test infrastructure (không unit/integration/E2E tự động). Đây là quyết định đã ghi nhận, không phải thiếu sót.

- Verification = **manual**, theo IT test case doc (`test/testcase/sprint-{N}/IT/US-X.X_it.md`, thiết kế bởi skill `design-it`) — QC chạy tay trên thiết bị/simulator, không có bước sinh test code
- Nếu dự án mở rộng ở phase sau và cần automated test, chiến lược sẽ được xem xét lại riêng (Jest + `@testing-library/react-native`, hoặc Detox/Maestro cho E2E) — KHÔNG giả định trước trong skill này

## 10. Error Handling Strategy

| Layer | Tool | Trách nhiệm |
| --- | --- | --- |
| **UI crash** | `ErrorBoundary` component (root + per-feature nếu cần) | Bắt lỗi render, hiển thị fallback UI |
| **AI/Repository errors** | TanStack Query `onError` | Throw error rõ ràng, hiển thị trạng thái error trong UI (không hidden) |
| **User notification** | React Native Paper `Snackbar` | Hiển thị thành công/lỗi. KHÔNG dùng `Alert.alert()` cho thông báo thường xuyên (chỉ dùng cho confirm dialog quan trọng) |
| **Network check** | Trước mọi lời gọi AI | Fail-fast nếu mất kết nối, hiển thị retry — không queue offline |

## 11. Internationalization Rules

- Ngôn ngữ mặc định: Tiếng Việt (`vi`), fallback: Tiếng Việt
- Locale files: `src/i18n/locales/{vi,en}.json`
- Dùng `useTranslation()` hook — không hardcode string hiển thị cho user
- Detect locale mặc định qua `expo-localization`; cho phép đổi thủ công trong Settings (FR9)

## 12. Environment Variables & Secrets

- Config non-sensitive: prefix `EXPO_PUBLIC_*` trong `.env` — tự động inline vào bundle tại build time (tương tự `VITE_*` của web), đọc qua `process.env.EXPO_PUBLIC_XXX`
- **API key AI provider (Gemini/OpenAI)**: truyền qua `app.config.ts` (`extra` field) + **EAS Secrets** tại build time — KHÔNG hardcode trong source code committed vào git (theo `.claude/rules/security.md`). Đây vẫn nằm trong client bundle khi phát hành (rủi ro đã chấp nhận theo ADR-005/NFR3) — không phải lỗi, nhưng không được thêm secret khác ngoài phạm vi đã chấp nhận rủi ro này mà không xác nhận lại
- `.env.example` phải có placeholder cho mọi `EXPO_PUBLIC_*` var (không có giá trị thật)

## 13. Pre-commit Compliance

> Single source of truth: `.claude/skills/frontend-feature/references/pre-commit-frontend.md`. Không có bước test (mục 9) — chỉ lint/format/type-check.
