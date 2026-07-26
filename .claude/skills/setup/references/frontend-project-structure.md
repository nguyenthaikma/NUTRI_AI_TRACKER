# Frontend Project Structure

Standard directory layout for the React Native (Expo) mobile app. Cấu trúc monorepo **đối xứng, tách rõ** `frontend/` (Expo app — MVP) và `backend/` (ExpressJS — Phase 4, deferred) ngay từ đầu, dù MVP hiện chưa có backend — quyết định do user chốt (không dùng chung pnpm workspace/Turborepo, 2 project độc lập).

```text
project-root/
├── .gitignore                          # Root-level ignore (OS/editor cruft)
├── README.md                           # Tổng quan monorepo — trỏ vào frontend/ và backend/
├── docker-compose.yml                  # (Phase 4) Docker services backend + db
│
├── frontend/                           # React Native (Expo) app — MVP
│   ├── README.md                       # Getting started, tech stack, project structure
│   ├── app.json                        # Expo static config (name, slug, icon, splash)
│   ├── app.config.ts                   # Expo dynamic config (wraps app.json, exposes env-based extra)
│   ├── eas.json                        # EAS Build profiles (development/preview/production)
│   ├── package.json                    # pnpm, scripts, dependencies
│   ├── pnpm-lock.yaml                  # Lock file
│   ├── tsconfig.json                   # Extends expo/tsconfig.base, strict, path alias @/*
│   ├── babel.config.js                 # babel-preset-expo + nativewind/babel
│   ├── metro.config.js                 # Metro bundler config wrapped for NativeWind
│   ├── tailwind.config.js              # NativeWind content paths + brand color token
│   ├── global.css                      # NativeWind (Tailwind) directives
│   ├── eslint.config.js                # ESLint flat config (eslint-config-expo)
│   ├── .prettierrc                     # Prettier config
│   ├── .prettierignore
│   ├── .env.example                    # Environment template (NO real credentials)
│   ├── .gitignore                      # Git ignore (.env, node_modules, .expo/, dist/)
│   │
│   ├── .vscode/
│   │   ├── settings.json               # Format on save, ESLint auto fix
│   │   └── extensions.json             # Recommended extensions
│   │
│   ├── assets/                         # App icon, splash image, fonts
│   │   └── .gitkeep
│   │
│   ├── app/                             # Expo Router — file-based routing (THIN — chỉ render Screen)
│   │   ├── _layout.tsx                 # Root layout: SafeAreaProvider + PaperProvider + QueryClientProvider + i18n init
│   │   └── index.tsx                   # Entry route — render Screen từ src/features tương ứng
│   │
│   └── src/
│       ├── theme/
│       │   └── tokens.ts                # Brand color (#FF7F50 Coral) — dùng chung NativeWind config + Paper theme
│       │
│       ├── i18n/                        # Internationalization
│       │   ├── index.ts                 # i18next configuration (default vi, fallback vi)
│       │   └── locales/
│       │       ├── vi.json              # Vietnamese translations (namespace common.*)
│       │       └── en.json              # English translations
│       │
│       ├── config/                      # Global configuration
│       │   ├── env.ts                   #   EXPO_PUBLIC_* env vars + app.config extra
│       │   └── queryClient.ts           #   TanStack Query defaults
│       │
│       ├── data/
│       │   └── datasources/             # Data Source dùng chung — CHỈ Repository được import (ADR-004)
│       │       ├── AIServiceClient.ts       #   Adapter interface cho AI provider (Gemini/OpenAI) — provider-agnostic contract
│       │       ├── SqliteMealDataSource.ts  #   expo-sqlite CRUD skeleton (schema thật tạo khi implement feature Meal)
│       │       └── ImageFileDataSource.ts   #   expo-file-system save/read ảnh bữa ăn
│       │
│       ├── components/                  # Shared components (cross-feature)
│       │   └── ErrorBoundary.tsx        #   React Error Boundary (root + có thể bọc thêm per-feature)
│       │
│       ├── features/                    # Feature modules (tạo khi implement từng US — xem `frontend-feature` skill)
│       │   └── .gitkeep
│       │
│       └── hooks/                       # Shared custom hooks (cross-feature)
│           └── .gitkeep
│
├── backend/                            # ExpressJS + Prisma (Phase 4 — deferred, xem backend-project-structure.md)
│
└── docs/                                # Project documentation
```

## Layer Responsibilities

| Layer | Directory | Responsibility |
| --- | --- | --- |
| **Routes** | `frontend/app/` | Expo Router file-based routing — route file mỏng, chỉ render Screen component |
| **Feature** | `frontend/src/features/<name>/` | Types → Schemas → Repository → Hooks → Components → Screens (tạo theo `frontend-feature` skill khi implement US) |
| **Data Source** | `frontend/src/data/datasources/` | Truy cập trực tiếp `expo-sqlite`/`expo-file-system`/AI provider — CHỈ Repository được gọi (ADR-004) |
| **Theme** | `frontend/src/theme/` | Brand color token dùng chung NativeWind + React Native Paper |
| **i18n** | `frontend/src/i18n/` | Cấu hình đa ngôn ngữ vi/en |
| **Config** | `frontend/src/config/` | Env vars, TanStack Query client defaults |

## Naming Conventions

| Item | Convention | Example |
| --- | --- | --- |
| Directory | `kebab-case` (trừ `src/`, `app/`) | `frontend/src/features/meal-logging/` |
| Screen/Component file | `PascalCase.tsx` | `MealListScreen.tsx` |
| Repository file | `PascalCase.ts` suffix `Repository` | `mealRepository.ts` |
| Hook file | `camelCase.ts` prefix `use` | `useGetMealsByDate.ts` |
| Data Source file | `PascalCase.ts` | `SqliteMealDataSource.ts` |
| Route file (Expo Router) | `camelCase.tsx` hoặc `[param].tsx` | `frontend/app/meals/[id].tsx` |
