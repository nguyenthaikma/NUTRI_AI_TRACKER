# Frontend Project Structure

Standard directory layout for the React Native (Expo) mobile app. MVP (Phase 1→3) là client-only (ADR-002 SAD) — app sống ở **repo root**, không nằm trong thư mục `frontend/` — vì hiện chưa có backend để tách cấu trúc monorepo. Nếu Phase 4 bổ sung backend, cấu trúc repo (có tách `frontend/`/`backend/` hay không) sẽ quyết định ở giai đoạn planning Phase 4 riêng (PRD §7.1 — defer).

```text
project-root/
├── README.md                           # Getting started, tech stack, project structure
├── app.json                             # Expo static config (name, slug, icon, splash)
├── app.config.ts                        # Expo dynamic config (wraps app.json, exposes env-based extra)
├── eas.json                             # EAS Build profiles (development/preview/production)
├── package.json                         # pnpm, scripts, dependencies
├── pnpm-lock.yaml                       # Lock file
├── tsconfig.json                        # Extends expo/tsconfig.base, strict, path alias @/*
├── babel.config.js                      # babel-preset-expo + nativewind/babel
├── metro.config.js                      # Metro bundler config wrapped for NativeWind
├── tailwind.config.js                   # NativeWind content paths + brand color token
├── global.css                           # NativeWind (Tailwind) directives
├── eslint.config.js                     # ESLint flat config (eslint-config-expo)
├── .prettierrc                          # Prettier config
├── .prettierignore
├── .env.example                         # Environment template (NO real credentials)
├── .gitignore                           # Git ignore (.env, node_modules, .expo/, dist/)
│
├── .vscode/
│   ├── settings.json                   # Format on save, ESLint auto fix
│   └── extensions.json                 # Recommended extensions
│
├── assets/                              # App icon, splash image, fonts
│   └── .gitkeep
│
├── app/                                  # Expo Router — file-based routing (THIN — chỉ render Screen)
│   ├── _layout.tsx                     # Root layout: SafeAreaProvider + PaperProvider + QueryClientProvider + i18n init
│   └── index.tsx                       # Entry route — render Screen từ src/features tương ứng
│
└── src/
    ├── theme/
    │   └── tokens.ts                    # Brand color (#FF7F50 Coral) — dùng chung NativeWind config + Paper theme
    │
    ├── i18n/                            # Internationalization
    │   ├── index.ts                     # i18next configuration (default vi, fallback vi)
    │   └── locales/
    │       ├── vi.json                  # Vietnamese translations (namespace common.*)
    │       └── en.json                  # English translations
    │
    ├── config/                          # Global configuration
    │   ├── env.ts                       #   EXPO_PUBLIC_* env vars + app.config extra
    │   └── queryClient.ts               #   TanStack Query defaults
    │
    ├── data/
    │   └── datasources/                 # Data Source dùng chung — CHỈ Repository được import (ADR-004)
    │       ├── AIServiceClient.ts       #   Adapter interface cho AI provider (Gemini/OpenAI) — provider-agnostic contract
    │       ├── SqliteMealDataSource.ts  #   expo-sqlite CRUD skeleton (schema thật tạo khi implement feature Meal)
    │       └── ImageFileDataSource.ts   #   expo-file-system save/read ảnh bữa ăn
    │
    ├── components/                      # Shared components (cross-feature)
    │   └── ErrorBoundary.tsx            #   React Error Boundary (root + có thể bọc thêm per-feature)
    │
    ├── features/                        # Feature modules (tạo khi implement từng US — xem `frontend-feature` skill)
    │   └── .gitkeep
    │
    └── hooks/                           # Shared custom hooks (cross-feature)
        └── .gitkeep
```

## Layer Responsibilities

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Routes** | `app/` | Expo Router file-based routing — route file mỏng, chỉ render Screen component |
| **Feature** | `src/features/<name>/` | Types → Schemas → Repository → Hooks → Components → Screens (tạo theo `frontend-feature` skill khi implement US) |
| **Data Source** | `src/data/datasources/` | Truy cập trực tiếp `expo-sqlite`/`expo-file-system`/AI provider — CHỈ Repository được gọi (ADR-004) |
| **Theme** | `src/theme/` | Brand color token dùng chung NativeWind + React Native Paper |
| **i18n** | `src/i18n/` | Cấu hình đa ngôn ngữ vi/en |
| **Config** | `src/config/` | Env vars, TanStack Query client defaults |

## Naming Conventions

| Item | Convention | Example |
| --- | --- | --- |
| Directory | `kebab-case` (trừ `src/`, `app/`) | `src/features/meal-logging/` |
| Screen/Component file | `PascalCase.tsx` | `MealListScreen.tsx` |
| Repository file | `PascalCase.ts` suffix `Repository` | `mealRepository.ts` |
| Hook file | `camelCase.ts` prefix `use` | `useGetMealsByDate.ts` |
| Data Source file | `PascalCase.ts` | `SqliteMealDataSource.ts` |
| Route file (Expo Router) | `camelCase.tsx` hoặc `[param].tsx` | `app/meals/[id].tsx` |
