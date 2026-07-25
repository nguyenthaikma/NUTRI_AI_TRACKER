---
name: frontend-feature
description: Implement a complete frontend feature module (Types -> Schemas -> Repository -> Hooks -> Components -> Screens) following React Native (Expo) + TanStack Query conventions. Use when building new frontend features or screens.
---

# frontend-feature

> Stack: React Native (Expo, managed workflow), client-only MVP — không có backend REST riêng (ADR-002 SAD). "Repository" trong skill này = feature-owned data-access layer gọi `expo-sqlite`/`expo-file-system`/AI provider, KHÔNG phải REST API call.

## Reference Files

Read these before executing the workflow:

- `.claude/skills/frontend-feature/references/frontend-tech-stack.md`
- `.claude/rules/content-conventions.md`
- `.claude/rules/security.md` (auto-loaded)
- `.claude/rules/markdownlint-output.md` — output quality: mọi file `.md` do skill sinh/sửa phải pass markdownlint
- `docs/infra/system-architecture.md` — kiến trúc tổng thể (Screen → Store → Repository → Data Source), ADR liên quan

### Skill-Specific References (code patterns & examples)

- `.claude/skills/frontend-feature/references/tanstack-query-patterns.md` — Query keys, mutation, Repository wiring
- `.claude/skills/frontend-feature/references/form-patterns.md` — React Hook Form + Zod với Paper `TextInput`/`Controller`
- `.claude/skills/frontend-feature/references/component-patterns.md` — Screen, List, Dialog, Menu pattern

## 1. Overview

Implement một feature module hoàn chỉnh qua tất cả layer, theo đúng convention feature-module của dự án. Mỗi layer có trách nhiệm rõ ràng và phải implement đúng thứ tự.

## 2. Usage

**From `execute` command** (task type FE):

```text
Read `.claude/skills/frontend-feature/SKILL.md` and follow the workflow.
Input: Feature description + UI spec from `docs/`
```

**Standalone**:

```text
/frontend-feature {feature_name}
```

## 3. Tools

| Tool | Purpose |
| --- | --- |
| `Read` | Read UI spec, existing code, locale files |
| `Write` | Create new feature files (types, schemas, repositories, hooks, components, screens) |
| `Edit` | Update existing files (routes, i18n keys, shared Data Source) |
| `Glob` | Check existing files to avoid duplication |
| `Bash` | Run TypeScript check, lint, format |
| `mcp__context7__resolve-library-id` | Resolve library name → context7 ID |
| `mcp__context7__query-docs` | Fetch up-to-date library docs before coding |

## 4. Workflow

Execute these phases **strictly in this order** — each phase depends on the previous one.

### Phase 0 — Fetch Library Docs (Context7) & Read Specs

Before coding, fetch Context7 docs for: TanStack Query (mutations), React Hook Form (validation, `setError`), Zod (refinements), React Native Paper (component API), Expo Router (navigation API). Skip if all patterns exist in reference files.

1. Read the UI spec from `docs/spec/US-spec/US-*_spec.md` for this feature (bao gồm section mô tả UI/behavior — dự án không có Figma chính thức, đây là nguồn design duy nhất)
2. Read the User Story and ACs from `docs/`
3. Read existing code trong feature module tương tự (nếu có) để hiểu convention hiện tại
4. Read existing locale files (`vi.json`, `en.json`) để tránh trùng key

### Phase 0.5 — Cross-Layer Verification (MANDATORY)

Before writing any code, verify these critical assumptions:

1. **Repository / Data Source readiness check** — với mỗi thao tác data feature này cần: kiểm tra method đã tồn tại trong `repositories/<name>Repository.ts` chưa. Kiến trúc client-only KHÔNG có team BE riêng (xem SAD §5.3) — nếu method chưa có, task này tự tạo. Nếu Data Source dùng chung (`SqliteMealDataSource`, `ImageFileDataSource`, `AIServiceClient` trong `src/data/datasources/`) chưa hỗ trợ thao tác cần thiết → mở rộng Data Source đó như một phần của task này
2. **AI provider contract check** — nếu feature cần `AIServiceClient` trả field mới (vd. thêm 1 loại gợi ý), xác nhận field đó đã có trong response contract hiện tại của adapter (Gemini/OpenAI) chưa; nếu chưa, task này phải mở rộng adapter tương ứng
3. **Spec gap detection** — nếu screen cần dữ liệu mà spec KHÔNG định nghĩa cách lấy (vd. 1 giá trị tổng hợp/tính toán), KHÔNG tự suy diễn ngầm. **FLAG as spec gap**: "Spec gap: cần `{field}` nhưng spec không định nghĩa nguồn/cách tính. Giả định `{cách tính}` — vui lòng xác nhận."

### Phase 1 — Types

Create feature interfaces trong `src/features/<name>/types.ts`. Dùng `interface` (không phải `type`) cho object shape. Field name khớp với domain model đã định nghĩa ở `docs/database/schema.md` (SQLite schema).

### Phase 2 — Zod Schemas

Create validation schemas trong `src/features/<name>/schemas.ts`. Export schema + inferred type. Thêm i18n error message key. Key rules:

- Field nullable optional: xử lý `''` TRƯỚC `.regex()` — dùng `.transform(v => v?.trim() || null).pipe(z.string().regex(...).nullable())`
- Numeric input từ Paper `TextInput` luôn là string — dùng `z.coerce.number()` để tự convert trước khi validate
- Submit dirty+valid check: comment `// isDirty + isValid required` trong schema khi cần

```typescript
// src/features/goals/schemas.ts
import { z } from 'zod';

export const dailyGoalSchema = z.object({
  calories: z.coerce.number().positive('goal.errors.caloriesRequired'),
  protein: z.coerce.number().nonnegative('goal.errors.proteinInvalid'),
});

export type DailyGoalFormData = z.infer<typeof dailyGoalSchema>;
```

### Phase 3 — Repository

Create Repository trong `src/features/<name>/repositories/<name>Repository.ts`. Repository là interface DUY NHẤT mà Store/Hook được phép gọi (ADR-004) — bên trong compose các Data Source dùng chung (`src/data/datasources/`). KHÔNG để Screen/Store import thẳng Data Source.

```typescript
// src/features/meals/repositories/mealRepository.ts
import { sqliteMealDataSource } from '@/data/datasources/SqliteMealDataSource';
import { aiServiceClient } from '@/data/datasources/AIServiceClient';
import type { Meal, MealInput } from '../types';

export const mealRepository = {
  getMealsByDate: (date: string): Promise<Meal[]> => sqliteMealDataSource.findByDate(date),
  processMealImage: async (input: MealInput): Promise<Meal> => {
    const macroResult = await aiServiceClient.analyzeMeal({ imageUri: input.imageUri });
    return sqliteMealDataSource.create({ ...input, ...macroResult });
  },
};
```

### Phase 4 — TanStack Query Hooks

Create query/mutation hook trong `src/features/<name>/hooks/`. 1 file/hook (`useGetXxx.ts`, `useSubmitXxx.ts`). `queryFn`/`mutationFn` gọi **Repository method**, không gọi Data Source trực tiếp. Định nghĩa query key dạng factory. Invalidate query liên quan khi mutation thành công.

```typescript
// src/features/meals/hooks/useGetMealsByDate.ts
import { useQuery } from '@tanstack/react-query';
import { mealRepository } from '../repositories/mealRepository';

export const mealKeys = {
  all: ['meals'] as const,
  byDate: (date: string) => [...mealKeys.all, 'byDate', date] as const,
};

export function useGetMealsByDate(date: string) {
  return useQuery({
    queryKey: mealKeys.byDate(date),
    queryFn: () => mealRepository.getMealsByDate(date),
  });
}
```

### Phase 4.5 — Pre-Code String & Form Audit (⛔ BLOCKER — do this BEFORE writing any component/screen code)

> **Root cause của lỗi lặp lại**: agent code trước, check sau ở Phase 9. Lúc đó hardcoded string và sai form pattern đã "đóng cứng" trong code, phải sửa lại tốn công. Gate này ép quyết định đúng TRƯỚC khi viết code.

Trước khi code: (1) liệt kê mọi string hiển thị cho user → thêm vào `vi.json` + `en.json` ngay — KHÔNG sang Phase 5 khi còn string hardcode; (2) liệt kê mọi form field → xác nhận: React Hook Form + Zod, `isDirty` + `isValid` guard khi submit, Paper `Controller` binding.

String cần liệt kê: tiêu đề screen, heading section, field label, button text, loading state, error state, empty state, Snackbar message, validation error message, placeholder. Mỗi cái: key phải tồn tại ở CẢ 2 locale file với đúng nghĩa spec.

Form cần xác nhận:

- [ ] `useForm()` + `zodResolver()` + `mode: 'onChange'` — Phải Yes
- [ ] Zod schema trong `schemas.ts` — Phải Yes
- [ ] Mọi input field dùng `Controller` (Paper component là controlled, KHÔNG dùng `register()` trực tiếp) — Phải Yes
- [ ] Submit button dùng `disabled={!isDirty || !isValid || isSubmitting}` — Phải Yes
- [ ] Validation error qua `form.formState.errors` (KHÔNG `useState<string>`) — Phải Yes

**Nếu bất kỳ câu trả lời nào là "No", giải quyết NGAY trước khi viết code.**

### Phase 5 — Components

Create UI component trong `src/features/<name>/components/`:

- Dùng NativeWind `className` cho layout/spacing
- Dùng React Native Paper primitive (`Button`, `TextInput`, `Card`, `Dialog`, `Menu`, `Snackbar`...)
- Dùng `useTranslation()` cho mọi string hiển thị
- Dùng React Hook Form + `Controller` cho form
- Giữ component dưới 200 dòng; tách component con vào `screens/components/`
- Mọi text PHẢI bọc trong `<Text>` (bắt buộc của React Native, không như web)

Rules: không lạm dụng `useMemo`/`useCallback`/`React.memo` khi chưa có bằng chứng cần thiết; thêm `testID` trên mọi phần tử tương tác (kebab-case, feature-scoped, vd. `meal-submit-btn`). Xem `component-patterns.md` cho pattern đầy đủ.

```tsx
// src/features/meals/components/MealForm.tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, TextInput } from 'react-native-paper';
import { dailyGoalSchema, type DailyGoalFormData } from '../schemas';

interface MealFormProps {
  onSubmit: (data: DailyGoalFormData) => void;
  isLoading?: boolean;
}

export function MealForm({ onSubmit, isLoading }: MealFormProps) {
  const { t } = useTranslation();
  const form = useForm<DailyGoalFormData>({
    resolver: zodResolver(dailyGoalSchema),
    mode: 'onChange',
  });

  return (
    <View className="gap-4 p-4" testID="meal-form">
      {/* Controller-bound Paper TextInput fields */}
      <Button
        mode="contained"
        onPress={form.handleSubmit(onSubmit)}
        disabled={isLoading}
        testID="meal-submit-btn"
      >
        {isLoading ? t('common.loading') : t('common.submit')}
      </Button>
    </View>
  );
}
```

### Phase 6 — Screens

Create screen-level component trong `src/features/<name>/screens/` với default export. Compose hook + component; xử lý `isLoading`/`isError` state. Component con đặt trong `screens/components/`. Bọc `SafeAreaView`/dùng `useSafeAreaInsets()` cho screen root để tránh nội dung bị che bởi notch/status bar.

### Phase 7 — Routes, Navigation & i18n

1. **Tạo route file** trong `app/` — Expo Router file-based routing. Route file MỎNG, chỉ `export default` render Screen component từ `src/features/<name>/screens/`. Dùng `useLocalSearchParams()` nếu cần route param
2. **Wire navigation entry point** — kiểm tra spec cho biết screen nào điều hướng tới đây. Grep codebase tìm nút/link đã có nhưng thiếu `onPress`. Wire `router.push()`/`<Link>` (Expo Router) trên mọi entry point. Screen không ai điều hướng tới là unreachable
3. **Mount Dialog/modal component** ở screen gọi nó (bắt buộc cho component có prop `visible`/`onDismiss`) — trace spec Main Flow để xác định đúng screen. Thêm `useState` cho visible state, thêm trigger button, mount component với props. Grep tên component: 0 import ngoài thư mục chính nó → unreachable → BUG
4. **Thêm i18n key** ở CẢ `vi.json` VÀ `en.json` dưới namespace của feature. Không hardcode string. Text i18n PHẢI khớp chính xác business rule trong spec

### Phase 8 — Manual Verification (KHÔNG có automated test — ADR-009, PRD §7.3)

> Dự án này không đầu tư automated test infrastructure trong MVP. Verification = chạy app thật (Expo Go hoặc simulator/emulator) và thao tác qua UI theo từng AC trong spec.

1. Chạy app: `npx expo start` → mở trên iOS simulator VÀ Android emulator (nếu khả thi cả 2, theo PRD §7.3 manual verification)
2. Thao tác qua từng AC trong US spec, xác nhận hành vi đúng (bao gồm loading/error state, network offline case theo NFR1)
3. Ghi lại kết quả verify vào output file — liệt kê từng AC đã kiểm tra + kết quả Pass/Fail

> **⛔ PHASE 8 EXIT GATE — Do NOT proceed to Phase 9 until:**
>
> Toàn bộ AC trong spec đã được verify thủ công. Paste checklist kết quả vào output file:
>
> ```text
> ## Manual Verification
> - [x] AC1: Chụp ảnh → hiển thị kết quả macro — Pass
> - [x] AC2: Mất kết nối mạng → hiển thị lỗi rõ ràng, không treo — Pass
> ```
>
> Ghi "đã verify" mà KHÔNG có checklist chi tiết = chưa đủ evidence.

### Phase 9 — Spec & Rules Compliance Audit (MANDATORY — STOP GATE)

> **BẮT BUỘC trước khi Write bất kỳ `.md` output file nào**: Đọc `.claude/rules/markdownlint-output.md` và apply toàn bộ rules.
>
> **⛔ STOP GATE**: Do NOT proceed to Phase 10 until EVERY checklist item below is answered Yes/No with evidence.
> Phase này bắt các bug phổ biến nhất: code chạy được, verify thủ công pass, nhưng vi phạm spec hoặc project rules.
> **Output requirement**: Khi được gọi từ `execute` command, kết quả Phase 9 PHẢI được ghi vào output file dưới `## Compliance Gate Results`. Thiếu section này = submit blocked.

**⛔ SECTION COMPLETENESS CHECK — đếm trước khi ghi output:**

Cả 6 section dưới đây PHẢI xuất hiện trong `## Compliance Gate Results`. Section không áp dụng vẫn phải có mặt với "N/A — {lý do}". Output thiếu section = **submit blocked**.

```text
[ ] 9a. UI Rules Verification
[ ] 9b. Data Completeness Check
[ ] 9c. Form Rules Self-Audit
[ ] 9d. Layout & Interaction Audit
[ ] 9e. Mandatory Gate — common-mistakes.md Cross-Reference
[ ] 9f. Automated Code Violation Scan
```

Re-open US spec (`docs/spec/US-spec/US-X.X_spec.md`) và chạy các check sau với code đã viết:

#### 9a. UI Rules Verification

Với mỗi UI rule trong spec:

- [ ] Xác định component/screen implement rule đó
- [ ] Nếu rule mô tả **field cụ thể hiển thị** (vd. "hiển thị tên món + calories + feedback AI"), verify TẤT CẢ field tồn tại trong `types.ts` VÀ được render trong component
- [ ] **Thuật ngữ spec ↔ code khớp nhau**: nếu spec nói **"modal"**/**"dialog"** → code PHẢI dùng Paper `Dialog` + `Portal`, KHÔNG phải `View` conditional thường. `testID` PHẢI khớp danh từ spec dùng (spec nói modal → `xxx-detail-modal`, không phải `xxx-detail-panel`)

Với mỗi error case trong spec Error Catalog:

- [ ] Verify FE có xử lý UI **cụ thể** cho case đó — không chỉ generic `t('common.error')` nếu spec định nghĩa màn hình/thông báo riêng

#### 9b. Data Completeness Check

Với mỗi Repository method feature này gọi:

- [ ] So sánh MỌI field trong domain model (`docs/database/schema.md`) với `types.ts` — field-by-field
- [ ] Với mỗi field trong `types.ts`, verify nó thực sự được DÙNG trong ít nhất 1 component (grep tên field trong toàn bộ component — 0 match = field định nghĩa nhưng không bao giờ render → bug)
- [ ] Enum/status value ở FE PHẢI khớp chính xác giá trị trong `docs/database/schema.md`

#### 9c. Form Rules Self-Audit

Nếu có viết form nào, check với `common-mistakes-frontend.md`:

- [ ] **isDirty + isValid guard**: Submit button dùng `disabled={!isDirty || !isValid || isSubmitting}`
- [ ] **Paper input dùng `Controller`**: không dùng `register()` trực tiếp trên Paper component
- [ ] **Nullable field**: `.nullable().optional()` + `.regex()` → có `.or(z.literal(''))`
- [ ] **`key` prop trên form component** nhận data động (vd. `<MealForm meal={selectedMeal}>`) — PHẢI có `key={selectedMeal.id}` để tránh state cũ leak
- [ ] **`useWatch()` thay vì `form.watch()`** cho field cần reactive UI

#### 9d. Layout & Interaction Audit

- [ ] **Layout ngang cần `flex-row` tường minh** — RN mặc định `flexDirection: 'column'`, không phải `'row'` như web
- [ ] **Mọi text bọc trong `<Text>`** — không render text node trực tiếp trong `View`
- [ ] **Error state hiển thị rõ ràng**: `isError` từ TanStack Query → component hiện fallback, KHÔNG ẩn hoàn toàn
- [ ] **Phần tử tương tác có handler**: mọi `Pressable`/`TouchableOpacity`/Paper `Button` phải có `onPress` thật sự thực hiện hành động
- [ ] **SafeAreaView/safe area insets** áp dụng cho screen root — không bị che bởi notch/status bar
- [ ] **Shadow set đủ cả 2 platform** (iOS `shadow*` props + Android `elevation`) nếu component có shadow

#### 9e. Mandatory Gate — common-mistakes.md Cross-Reference

**STOP and open** `.claude/skills/frontend-feature/references/common-mistakes-frontend.md`.
Với mỗi section áp dụng cho code đã viết, trả lời từng checklist item Yes/No + evidence:

- [ ] **Flex layouts** — layout ngang có `flex-row`; text bọc `<Text>`; error state xử lý
- [ ] **Dropdowns/Menu** — dùng pattern `Menu` + `Controller` chuẩn, không tự viết picker riêng
- [ ] **Filters/List screens** — `FlatList` có `keyExtractor` ổn định, `renderItem` không tạo function mới mỗi render
- [ ] **Forms** — `isDirty`+`isValid` guard; Paper input dùng `Controller`; nullable field handling đúng
- [ ] **Navigation** — `router.push()` wired; Dialog/modal có consumer mount
- [ ] **i18n** — mọi string qua `useTranslation()`; key ở CẢ 2 locale
- [ ] **Repository/Data layer** — Screen/Store KHÔNG gọi thẳng Data Source; ảnh nén TRƯỚC khi gửi AI; có check network trước khi gọi AI
- [ ] **Environment vars** — `EXPO_PUBLIC_*` var mới có trong `.env.example`

Nếu câu trả lời là No cho mục nào → sửa trước khi tiếp tục.

#### 9f. Automated Code Violation Scan

Chạy các lệnh sau (điều chỉnh path theo project root thực tế sau `FOUND-RN-SETUP`). BẤT KỲ output nào = violation. Sửa trước khi tiếp tục.

```bash
# console.log/console.error trong production code (nên dùng Snackbar cho user-facing, hoặc chỉ dùng trong dev)
grep -rn "console\.\(log\|error\|warn\)" src/features/{name}/ | grep -v "\.test\."

# Hardcoded tiếng Việt trong component (nên qua i18n)
grep -Prn '[\x{0080}-\x{FFFF}]' src/features/{name}/components/ src/features/{name}/screens/ | grep -v "i18n" | grep -v "// "

# Screen/Store gọi thẳng Data Source thay vì qua Repository (vi phạm ADR-004)
grep -rn "SqliteMealDataSource\|ImageFileDataSource\|AIServiceClient" src/features/{name}/screens/ src/features/{name}/store.ts 2>/dev/null

# register() dùng trực tiếp trên Paper input thay vì Controller
grep -rn "register(" src/features/{name}/components/ src/features/{name}/screens/

# Modal/Dialog component không được import bởi bất kỳ screen nào
grep -rn "import.*{name}Dialog\|import.*{name}Modal" src/ | grep -v "\.test\." | grep -v "node_modules"
```

**Evidence format**: Paste output THẬT của từng lệnh vào `## Compliance Gate Results`:

```text
### 9f Scan Results
$ grep -rn "console\.\(log\|error\|warn\)" src/features/meals/
(no output — clean ✓)
```

Ghi "No violations found" mà KHÔNG paste output = chưa đủ evidence. Chạy lại scan.

### Phase 10 — Verification (Pre-commit Compliance)

Follow `.claude/skills/frontend-feature/references/pre-commit-frontend.md`. Chạy đủ hook và fix failure trước khi coi như xong.

Also check:

- No circular imports
- Env sync: `EXPO_PUBLIC_*` var mới phải có trong `.env.example`
- Đã test thủ công trên CẢ iOS VÀ Android nếu khả thi (behavior mặc định khác nhau giữa 2 platform)

## 5. Output Specifications

**Language**: Code và comment bằng tiếng Anh

**File naming**:

- Screens: `PascalCase.tsx`, suffix `Screen`
- Components: `PascalCase.tsx`
- Repositories: `PascalCase.ts`, suffix `Repository`
- Hooks: `camelCase.ts` với prefix `use`
- Services/Schemas/Types: `camelCase.ts`

**Feature module structure**:

```text
src/features/<name>/
├── types.ts
├── schemas.ts
├── repositories/
│   └── <name>Repository.ts
├── hooks/
│   ├── useGetXxx.ts
│   └── useSubmitXxx.ts
├── store.ts                     # Optional: Zustand store cho client state riêng feature
├── components/
│   └── XxxForm.tsx
└── screens/
    ├── XxxScreen.tsx
    └── components/
        └── XxxDetailCard.tsx

app/
└── xxx/[id].tsx                  # Route file mỏng, render XxxScreen
```

## 6. Success Criteria

- Mọi file feature nằm đúng thư mục dưới `src/features/<name>/`
- TypeScript check pass (`tsc --noEmit`)
- ESLint pass (không có lỗi lint)
- Prettier pass (mọi file đã format)
- **Manual verification hoàn tất** — mọi AC trong spec đã thao tác thủ công và ghi kết quả (Phase 8) — KHÔNG có automated test coverage requirement (ADR-009)
- Mọi string hiển thị dùng `useTranslation()` (không hardcode)
- Mọi phần tử tương tác có `testID` (kebab-case, feature-scoped)
- Repository pattern được tôn trọng (ADR-004) — Screen/Store không gọi thẳng Data Source
- Ảnh được nén (`expo-image-manipulator`) TRƯỚC khi gửi AI (BR1.1)
- Có kiểm tra network trước khi gọi AI (NFR1)
- Server/AI/DB data quản lý bởi TanStack Query (không phải Zustand)
- Form dùng React Hook Form + Zod + `Controller`
- Component dùng NativeWind + React Native Paper
- Route đăng ký qua Expo Router file-based convention
- **Phase 0.5 hoàn tất** — Repository/Data Source readiness đã verify; AI provider contract đã check
- **Phase 9 Spec & Rules Compliance Audit hoàn tất** — AI Confidence Report liệt kê: (1) UI rule nào đã verify, (2) common-mistakes subsection nào đã scan

## 7. Common Mistakes to Avoid

Xem `.claude/skills/frontend-feature/references/common-mistakes-frontend.md` cho danh sách đầy đủ.

**Feature-specific gotchas** (không có trong file chung):

- **Định nghĩa type inline trong file component** — shared type PHẢI ở `types.ts`
- **Tạo Repository call trong file hook** — Repository call PHẢI ở `repositories/`, hook chỉ wrap nó
- **Response type không phản ánh đúng nullable contract** — FE type PHẢI có `string | null` khi domain model cho phép null
- **Conditionally-shown text luôn render** — dùng `{condition && <Text>...</Text>}`, không render luôn
- **Gọi AI trước khi nén ảnh** — LUÔN nén ảnh trước (BR1.1), không gửi ảnh gốc rồi mới nghĩ tới nén
