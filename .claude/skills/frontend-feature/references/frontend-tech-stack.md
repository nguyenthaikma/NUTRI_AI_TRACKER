# General Frontend Rules & Tech Stack

## 1. Core Technology

| Component           | Technology                                                          |
| ------------------- | ------------------------------------------------------------------- |
| **Language**        | TypeScript 5.x (strict mode)                                        |
| **Framework**       | React 19 (SPA — no SSR/SSG)                                         |
| **Build Tool**      | Vite 7.x                                                            |
| **Package Manager** | `pnpm`                                                              |
| **Styling**         | Tailwind CSS 3.x + shadcn/ui (new-york style)                       |
| **Routing**         | React Router DOM v7 (createBrowserRouter)                           |
| **Server State**    | TanStack React Query v5                                             |
| **Client State**    | Zustand v5 (devtools middleware)                                    |
| **Forms**           | React Hook Form + Zod + @hookform/resolvers                         |
| **Tables**          | TanStack React Table v8 (+ `@tanstack/react-virtual` for >100 rows) |
| **i18n**            | react-i18next + i18next (vi/en)                                     |
| **Date/Time**       | dayjs (timezone: Asia/Ho_Chi_Minh)                                  |
| **HTTP Client**     | Native `fetch` wrapper (no Axios)                                   |
| **API Codegen**     | Orval (react-query mode, tags-split)                                |
| **Icons**           | lucide-react (tree-shakeable SVG icons)                             |
| **Compiler**        | React Compiler (babel-plugin-react-compiler)                        |

## 2. Project Architecture

See full directory layout: `.claude/skills/setup/references/frontend-project-structure.md`

| Layer                | Directory                       | Responsibility                                                               |
| -------------------- | ------------------------------- | ---------------------------------------------------------------------------- |
| **Config**           | `frontend/src/config/`          | Environment vars, API client, query client                                   |
| **Routes**           | `frontend/src/routes/`          | Router definition, route guards                                              |
| **Store**            | `frontend/src/store/`           | Zustand global stores                                                        |
| **Components**       | `frontend/src/components/`      | Shared components (ErrorBoundary, etc.)                                      |
| **UI**               | `frontend/src/components/ui/`   | shadcn/ui components (copy-paste, not dependency)                            |
| **Lib**              | `frontend/src/lib/`             | Utility functions (`cn()`, etc.)                                             |
| **Hooks**            | `frontend/src/hooks/`           | Shared custom hooks                                                          |
| **Features**         | `frontend/src/features/<name>/` | Feature modules (services, hooks, schemas, pages)                            |
| **Mocks**            | `frontend/src/mocks/`           | MSW handlers for testing only (NOT auto-started in dev)                      |
| **i18n**             | `frontend/src/i18n/`            | Localization config and locale files                                         |
| **Utils**            | `frontend/src/utils/`           | Shared utilities (uploadWithProgress, etc.)                                  |
| **Types**            | `frontend/src/types/`           | Global TypeScript interfaces                                                 |
| **Layouts**          | `frontend/src/layouts/`         | AppLayout (sidebar + content), Sidebar component                             |
| **Pages**            | `frontend/src/pages/`           | Route-level page components                                                  |
| **Assets**           | `frontend/src/assets/`          | Static images, SVGs                                                          |
| **Generated**        | `frontend/src/generated/`       | Orval-generated code (DO NOT edit manually)                                  |
| **Import Templates** | `frontend/public/templates/`    | Download templates for import features (xlsx files, served as static assets) |

## 3. Feature Module Convention

```text
features/<name>/
├── services/           # API call functions (use config/apiClient)
│   ├── index.ts
│   └── <name>Api.ts
├── hooks/              # useQuery / useMutation wrappers
│   ├── useGetXxx.ts
│   └── useSubmitXxx.ts
├── schemas.ts          # Zod validation schemas
├── types.ts            # Feature-specific interfaces
├── store.ts            # Zustand store (optional)
├── components/         # Feature-scoped components
└── pages/              # Route-level components
    └── components/     # Child components of page
```

## 4. Naming Conventions (STRICT)

| Context                | Convention                                | Example                                                                                                                                                                                                             |
| ---------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Components**         | `PascalCase.tsx`                          | `ErrorBoundary.tsx`, `ProtectedRoute.tsx`. **Exception**: shadcn/ui files in `components/ui/` use lowercase (`button.tsx`, `card.tsx`) — this is shadcn convention; exports are still PascalCase (`Button`, `Card`) |
| **Hooks**              | `camelCase.ts`, prefix `use`              | `useGetSchedules.ts`                                                                                                                                                                                                |
| **Utils / Config**     | `camelCase.ts`                            | `apiClient.ts`, `queryClient.ts`                                                                                                                                                                                    |
| **Types / Interfaces** | `PascalCase`                              | `interface AppState`, `type UploadOptions`                                                                                                                                                                          |
| **Directories**        | `kebab-case` or `camelCase`               | `features/auth/`, `src/config/`                                                                                                                                                                                     |
| **CSS classes**        | Tailwind utility classes                  | No custom CSS unless unavoidable                                                                                                                                                                                    |
| **Constants**          | `UPPER_SNAKE_CASE`                        | `API_BASE_URL`, `APP_TIMEZONE`                                                                                                                                                                                      |
| **Zustand stores**     | `use<Name>Store`                          | `useAppStore`, `useAuthStore`                                                                                                                                                                                       |
| **data-testid**        | `kebab-case`, scoped by feature/component | `login-submit-btn`, `schedule-table`, `user-name-input`                                                                                                                                                             |

## 5. Coding Standards (STRICT)

- **Language**: All code, comments, and commit messages MUST be in **English**
- TypeScript **strict mode** enabled — no `any` types unless absolutely necessary
- 2-space indentation, single quotes, semicolons (Prettier enforced)
- Print width: 100 characters
- Trailing commas: `all`
- Use `const` over `let`, never `var`
- Use `interface` over `type` for object shapes
- Prefer named exports; default export only for page/route components
- **No `useMemo` / `useCallback` / `React.memo`** — React Compiler handles memoization
- Use path alias `@/` for imports from `src/`
- **Pin exact versions** — no `^` prefix in package.json. Use `pnpm add --save-exact` when adding packages
- **`data-testid` on all interactive & key elements** — buttons, inputs, links, form containers, tables, modals, page sections. Use `kebab-case` scoped by feature (e.g., `login-submit-btn`, `schedule-work-date-input`). Required for automation testing (Playwright E2E + Vitest component tests)

## 5.1. Theme Tokens & Design System (STRICT)

The project uses a custom theme token system on top of shadcn/ui. All styling MUST use these tokens — never hardcode colors, radius, or shadows.

### Brand Color

- CSS var: `--brand: 43 16% 48%` (defined in `index.css`)
- Tailwind: `bg-brand`, `text-brand`, `border-brand`, `text-brand-foreground`
- **Never** use `rgb(141, 130, 102)` or `#8D8266` inline — always use the token

### Border Radius

| Token          | Value  | Usage                                           |
| -------------- | ------ | ----------------------------------------------- |
| `rounded-btn`  | `10px` | Buttons, inputs, selects, small badges          |
| `rounded-card` | `14px` | Cards, filter panels, table containers, dialogs |

- **Never** use `rounded-[10px]` or `rounded-[14px]` — use the semantic tokens

### Box Shadows

| Token          | Value                           | Usage                           |
| -------------- | ------------------------------- | ------------------------------- |
| `shadow-brand` | `0px 1px 3px rgba(0,0,0,0.08)`  | Brand buttons, subtle elevation |
| `shadow-card`  | `0px 20px 25px rgba(0,0,0,0.1)` | Card panels, login card, modals |

### Button Variants (shadcn/ui extended)

| Variant         | Usage                                                             |
| --------------- | ----------------------------------------------------------------- |
| `brand`         | Primary brand CTA (`bg-brand text-brand-foreground shadow-brand`) |
| `brand-outline` | Secondary brand action (`border-brand text-brand`)                |
| Size `icon-sm`  | Small icon buttons in table rows (`h-7 w-7`)                      |

### Reference

- Full mapping guide: `.claude/skills/figma-to-code/references/figma-to-react-mapping.md`
- Theme CSS vars: `frontend/src/index.css`
- Tailwind config: `frontend/tailwind.config.js`
- Button component: `frontend/src/components/ui/button.tsx`

## 6. State Management Rules

| State Type       | Tool                 | When to Use                                        |
| ---------------- | -------------------- | -------------------------------------------------- |
| **Server state** | TanStack React Query | API data, caching, sync                            |
| **Client state** | Zustand              | UI state shared across components (sidebar, theme) |
| **Form state**   | React Hook Form      | Form inputs, validation                            |
| **URL state**    | React Router         | Filters, pagination, active tab                    |
| **Local state**  | `useState`           | Component-scoped UI state                          |

> **NEVER** store server data in Zustand. Use TanStack Query for all API data.

## 7. API & Data Fetching Rules

- Use `apiClient` from `config/apiClient.ts` for all API calls — never call `fetch()` directly
- Use `uploadWithProgress` from `utils/uploadWithProgress.ts` for file uploads with progress
- API hooks in feature modules wrap TanStack Query `useQuery` / `useMutation`
- When Orval is configured: import generated hooks from `src/generated/`, DO NOT edit generated files
- Custom logic (transform, combine) goes in `features/<name>/hooks/`, importing from generated

## 8. Error Handling Strategy

| Layer                 | Tool                            | Responsibility                                                             |
| --------------------- | ------------------------------- | -------------------------------------------------------------------------- |
| **UI crash**          | `ErrorBoundary` component       | Catch React rendering errors, display fallback UI                          |
| **API errors**        | `apiClient.ts` fetch wrapper    | Throw on 4xx/5xx, redirect on 401 (token expired)                          |
| **Query errors**      | TanStack Query `onError` global | Global error handler in `queryClient.ts`                                   |
| **User notification** | Sonner (`toast` from `sonner`)  | Display success/error messages to user. `<Toaster />` mounted in `App.tsx` |

- All API errors flow through `apiClient` → TanStack Query → global `onError` → `toast.error()`
- Success notifications use `toast.success()` — never use `window.alert()`
- 401 triggers token refresh logic (when auth is implemented)
- Error Boundary wraps the entire app as last-resort catch

## 9. Testing Strategy

| Level           | Tool                           | Target                                |
| --------------- | ------------------------------ | ------------------------------------- |
| **Unit**        | Vitest + Testing Library       | Utils, hooks, pure functions          |
| **Integration** | Vitest + Testing Library + MSW | Components + API hooks                |
| **E2E**         | Playwright                     | Full user flows, multi-role scenarios |

- MSW intercepts at network level — used in Vitest tests only (via `src/test/setup.ts` + `server.ts`). MSW is NOT auto-started in development mode (disabled to avoid intercepting real API calls). To debug with MSW in dev, temporarily import and start `worker` from `@/mocks/browser` in `main.tsx` — never commit this change
- Test files: `*.test.ts` / `*.test.tsx` colocated with source as siblings (no `__tests__/` directories)
- Mock handlers in `src/mocks/handlers/` organized by feature
- **Test env**: `frontend/.env.test` provides all `VITE_*` vars for Vitest (loaded automatically via Vite mode=`test`). Must stay in sync with `.env.example` — every var in `.env.example` must also be in `.env.test` (with test-appropriate values)
- **No hardcoded API URLs in tests/MSW**: import `{ env } from '@/config/env'` and use `env.API_BASE_URL` — never `'http://localhost:8000'`

## 9.1. Environment Variables

- All frontend env vars are defined in `frontend/src/config/env.ts` (reads from `import.meta.env.VITE_*`)
- When adding a new `VITE_*` var to `env.ts`, **always** update both:
  - `frontend/.env.example` — with a placeholder value (never real secrets)
  - `frontend/.env.test` — with a test-appropriate value (Vitest loads this automatically)
- Keep all three files (`env.ts`, `.env.example`, `.env.test`) in sync — every `VITE_*` var must be present in all three

## 10. Internationalization Rules

- Default language: Vietnamese (`vi`)
- Fallback language: Vietnamese (`vi`)
- Locale files: `src/i18n/locales/{vi,en}.json`
- Use `useTranslation()` hook in components — never hardcode user-facing strings
- Namespace: `translation` (default)

## 11. Pre-commit Compliance (MANDATORY)

> **Single source of truth**: `.claude/skills/frontend-feature/references/pre-commit-frontend.md`
>
> All generated code MUST pass 4 hooks: eslint, prettier, tsc strict, vitest-cov.
> See the checklist for commands, key rules, and common failures.
