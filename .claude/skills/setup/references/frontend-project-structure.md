# Frontend Project Structure

Standard directory layout for the React + Vite frontend project.

```text
frontend/
├── README.md                           # Getting started, tech stack, project structure
├── Dockerfile                          # Multi-stage build (node:22-alpine → nginx:alpine)
├── nginx.conf                          # SPA fallback + API proxy + static caching
├── index.html                          # Vite entry HTML
├── package.json                        # pnpm, scripts, dependencies
├── pnpm-lock.yaml                      # Lock file
├── vite.config.ts                      # Vite + React Compiler config
├── tsconfig.json                       # Base TS config (path aliases)
├── tsconfig.app.json                   # App TS config (strict, DOM)
├── tsconfig.node.json                  # Build tools TS config
├── eslint.config.js                    # ESLint flat config
├── tailwind.config.js                  # Tailwind CSS config
├── postcss.config.js                   # PostCSS plugins
├── .prettierrc                         # Prettier config
├── .prettierignore                     # Prettier ignore
├── .env.example                        # Environment template (NO real credentials)
├── .gitignore                          # Git ignore (.env, dist, node_modules, src/generated/)
├── components.json                     # shadcn/ui config
├── orval.config.ts                     # Orval API codegen config
│
├── .vscode/
│   ├── settings.json                   # Format on save, ESLint auto fix, Tailwind
│   └── extensions.json                 # Recommended extensions
│
├── public/
│   ├── mockServiceWorker.js            # MSW service worker (auto-generated)
│   └── templates/                      # Downloadable import templates (xlsx)
│       ├── employee-import-template.xlsx
│       └── project-import-template.xlsx
│
└── src/
    ├── main.tsx                        # Bootstrap (MSW in dev, createRoot)
    ├── App.tsx                         # Root (ErrorBoundary + QueryClient + Router)
    ├── index.css                       # Tailwind directives + design tokens
    │
    ├── config/                         # Global configuration
    │   ├── env.ts                      #   Environment variables
    │   ├── apiClient.ts                #   fetch wrapper (JWT, error handling)
    │   └── queryClient.ts              #   TanStack Query defaults
    │
    ├── routes/                         # Routing
    │   ├── index.tsx                   #   createBrowserRouter definition
    │   └── ProtectedRoute.tsx          #   Auth guard (Outlet wrapper)
    │
    ├── store/                          # Zustand global stores
    │   └── index.ts                    #   useAppStore (sidebarOpen, etc.)
    │
    ├── components/                     # Shared components
    │   ├── ErrorBoundary.tsx           #   React Error Boundary
    │   └── ui/                         #   shadcn/ui components (copy-paste)
    │
    ├── lib/                            # Utility libraries
    │   └── utils.ts                    #   cn() — clsx + tailwind-merge
    │
    ├── hooks/                          # Shared custom hooks
    │   └── .gitkeep
    │
    ├── layouts/                        # Layout wrappers
    │   ├── AppLayout.tsx               #   Sidebar + main content (wraps protected routes)
    │   └── Sidebar.tsx                 #   Dark sidebar nav with expandable groups
    │
    ├── pages/                          # Route-level page components
    │   └── .gitkeep
    │
    ├── features/                       # Feature modules (domain-driven)
    │   └── <name>/
    │       ├── services/               #   API call functions
    │       ├── hooks/                  #   useQuery / useMutation wrappers
    │       ├── schemas.ts              #   Zod validation schemas
    │       ├── types.ts                #   Feature interfaces
    │       ├── store.ts                #   Zustand store (optional)
    │       ├── components/             #   Feature-scoped components
    │       └── pages/                  #   Route-level components
    │           └── components/         #   Child components
    │
    ├── mocks/                          # MSW mock service workers
    │   ├── handlers.ts                 #   Barrel export all handlers
    │   ├── browser.ts                  #   setupWorker() — development
    │   └── server.ts                   #   setupServer() — testing
    │
    ├── i18n/                           # Internationalization
    │   ├── index.ts                    #   i18next configuration
    │   └── locales/
    │       ├── vi.json                 #   Vietnamese translations
    │       └── en.json                 #   English translations
    │
    ├── utils/                          # Shared utilities
    │   └── uploadWithProgress.ts       #   XHR upload with progress
    │
    ├── types/                          # Global TypeScript interfaces
    │   └── .gitkeep
    │
    ├── assets/                         # Static images, SVGs
    │   └── .gitkeep
    │
    └── generated/                      # Orval-generated code (DO NOT edit)
        └── (auto-generated by orval)
```
