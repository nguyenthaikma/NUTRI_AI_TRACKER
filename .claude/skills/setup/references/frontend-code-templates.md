# Frontend Code Templates

Code templates for the setup skill (frontend). Copy these exactly when scaffolding.

---

## 1. Vite Configuration (`frontend/vite.config.ts`)

```typescript
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ["babel-plugin-react-compiler"],
      },
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    watch: {
      usePolling: true,
      interval: 1000,
    },
  },
});
```

---

## 2. TypeScript Configs

### `frontend/tsconfig.json`

```json
{
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ],
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

### `frontend/tsconfig.app.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.app.tsbuildinfo",
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "types": ["vite/client", "vitest/globals"],
    "skipLibCheck": true,

    /* Path aliases */
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    },

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["src"]
}
```

### `frontend/tsconfig.node.json`

```json
{
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.node.tsbuildinfo",
    "target": "ES2023",
    "lib": ["ES2023"],
    "module": "ESNext",
    "types": ["node"],
    "skipLibCheck": true,

    /* Bundler mode */
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "verbatimModuleSyntax": true,
    "moduleDetection": "force",
    "noEmit": true,

    /* Linting */
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "noFallthroughCasesInSwitch": true,
    "noUncheckedSideEffectImports": true
  },
  "include": ["vite.config.ts"]
}
```

---

## 3. ESLint Configuration (`frontend/eslint.config.js`)

```javascript
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist", "src/generated"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
  },
  eslintConfigPrettier,
]);
```

---

## 4. Prettier Configuration (`frontend/.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100,
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### `frontend/.prettierignore`

```text
dist
node_modules
package-lock.json
```

---

## 5. Tailwind CSS (`frontend/tailwind.config.js`)

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};
```

### `frontend/postcss.config.js`

```javascript
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

---

## 6. shadcn/ui Config (`frontend/components.json`)

```json
{
  "$schema": "https://ui.shadcn.com/schema.json",
  "style": "new-york",
  "rsc": false,
  "tsx": true,
  "tailwind": {
    "config": "tailwind.config.js",
    "css": "src/index.css",
    "baseColor": "neutral",
    "cssVariables": true,
    "prefix": ""
  },
  "iconLibrary": "lucide",
  "rtl": false,
  "aliases": {
    "components": "@/components",
    "utils": "@/lib/utils",
    "ui": "@/components/ui",
    "lib": "@/lib",
    "hooks": "@/hooks"
  },
  "registries": {}
}
```

---

## 7. Orval Config (`frontend/orval.config.ts`)

```typescript
import { defineConfig } from "orval";

export default defineConfig({
  hybridWorking: {
    input: "./swagger.json",
    output: {
      target: "./src/generated",
      client: "react-query",
      mode: "tags-split",
      override: {
        mutator: {
          path: "./src/config/apiClient.ts",
          name: "apiClient",
        },
      },
    },
  },
});
```

---

## 8. Entry HTML (`frontend/index.html`)

```html
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>frontend</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

---

## 9. Git Ignore (`frontend/.gitignore`)

```gitignore
# Environment
.env
.env.local
.env.*.local

# Logs
logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
lerna-debug.log*

node_modules
dist
dist-ssr
*.local

# Generated code (Orval)
src/generated/

# Coverage
coverage/

# Playwright
playwright-report/
test-results/

# Editor directories and files
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
.idea
.DS_Store
*.suo
*.ntvs*
*.njsproj
*.sln
*.sw?
```

---

## 10. Bootstrap Entry (`frontend/src/main.tsx`)

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./i18n";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

---

## 11. Root App Component (`frontend/src/App.tsx`)

```tsx
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { queryClient } from "./config/queryClient";
import router from "./routes";

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
```

---

## 12. CSS Entry (`frontend/src/index.css`)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 3.9%;
    --card: 0 0% 100%;
    --card-foreground: 0 0% 3.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 0 0% 3.9%;
    --primary: 0 0% 9%;
    --primary-foreground: 0 0% 98%;
    --secondary: 0 0% 96.1%;
    --secondary-foreground: 0 0% 9%;
    --muted: 0 0% 96.1%;
    --muted-foreground: 0 0% 45.1%;
    --accent: 0 0% 96.1%;
    --accent-foreground: 0 0% 9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 89.8%;
    --input: 0 0% 89.8%;
    --ring: 0 0% 3.9%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 0 0% 3.9%;
    --foreground: 0 0% 98%;
    --card: 0 0% 3.9%;
    --card-foreground: 0 0% 98%;
    --popover: 0 0% 3.9%;
    --popover-foreground: 0 0% 98%;
    --primary: 0 0% 98%;
    --primary-foreground: 0 0% 9%;
    --secondary: 0 0% 14.9%;
    --secondary-foreground: 0 0% 98%;
    --muted: 0 0% 14.9%;
    --muted-foreground: 0 0% 63.9%;
    --accent: 0 0% 14.9%;
    --accent-foreground: 0 0% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 0 0% 98%;
    --border: 0 0% 14.9%;
    --input: 0 0% 14.9%;
    --ring: 0 0% 83.1%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

---

## 13. Environment Config (`frontend/src/config/env.ts`)

```typescript
export const env = {
  API_BASE_URL:
    import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
  APP_TIMEZONE: "Asia/Ho_Chi_Minh",
  GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "",
  GOOGLE_REDIRECT_URI:
    import.meta.env.VITE_GOOGLE_REDIRECT_URI ??
    "http://localhost:5173/auth/callback",
} as const;
```

---

## 14. API Client (`frontend/src/config/apiClient.ts`)

```typescript
import { env } from "./env";

interface ApiError {
  status: number;
  data: unknown;
}

function buildUrl(base: string, endpoint: string): string {
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const normalizedEndpoint = endpoint.startsWith("/")
    ? endpoint
    : `/${endpoint}`;
  return `${normalizedBase}${normalizedEndpoint}`;
}

function mergeHeaders(
  defaults: Record<string, string>,
  custom?: HeadersInit,
): Headers {
  const merged = new Headers(defaults);
  if (!custom) {
    return merged;
  }

  let entries: Iterable<[string, string]>;
  if (custom instanceof Headers) {
    entries = custom.entries();
  } else if (Array.isArray(custom)) {
    entries = custom;
  } else {
    entries = Object.entries(custom);
  }

  for (const [key, value] of entries) {
    merged.set(key, value);
  }
  return merged;
}

function getAuthToken(): string | null {
  // Lazy import to avoid circular dependency — auth store imports apiClient
  try {
    const raw = localStorage.getItem("auth-store");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { state?: { accessToken?: string } };
    return parsed?.state?.accessToken ?? null;
  } catch {
    return null;
  }
}

function handleUnauthorized(): void {
  // Clear persisted auth state
  localStorage.removeItem("auth-store");
  // Redirect to login if not already there
  if (globalThis.location.pathname !== "/login") {
    globalThis.location.href = "/login";
  }
}

export async function apiClient<T = unknown>(
  endpoint: string,
  options?: RequestInit,
): Promise<T> {
  const token = getAuthToken();

  const defaultHeaders: Record<string, string> = {};
  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`;
  }

  // Only set Content-Type for JSON bodies — omit for FormData (browser sets boundary)
  // and for requests without a body (avoids unnecessary CORS preflights)
  const body = options?.body;
  const isFormData = body instanceof FormData;
  if (body && !isFormData) {
    defaultHeaders["Content-Type"] = "application/json";
  }

  const response = await fetch(buildUrl(env.API_BASE_URL, endpoint), {
    ...options,
    headers: mergeHeaders(defaultHeaders, options?.headers),
  });

  if (response.status === 401) {
    handleUnauthorized();
    const error: ApiError = {
      status: response.status,
      data: await response.json().catch(() => null),
    };
    throw error;
  }

  if (!response.ok) {
    const error: ApiError = {
      status: response.status,
      data: await response.json().catch(() => null),
    };
    throw error;
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export default apiClient;
```

---

## 15. Query Client (`frontend/src/config/queryClient.ts`)

```typescript
import {
  QueryClient,
  type QueryMeta,
  type MutationMeta,
} from "@tanstack/react-query";

function handleGlobalError(
  error: unknown,
  meta: QueryMeta | MutationMeta | undefined,
) {
  // Skip if component handles error locally
  if (meta?.skipGlobalError) return;

  // TODO: Integrate with shadcn/ui Toast for user-facing error messages
  console.error("[QueryClient] Global error:", error);
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error, _variables, _context, mutation) => {
        handleGlobalError(error, mutation.meta);
      },
    },
  },
});

// Register global query error handler
queryClient.getQueryCache().config.onError = (error, query) => {
  handleGlobalError(error, query.meta);
};
```

---

## 16. Router (`frontend/src/routes/index.tsx`)

```tsx
import { createBrowserRouter } from "react-router-dom";

const router = createBrowserRouter([
  {
    path: "/",
    element: <div>App Skeleton Setup</div>,
  },
]);

export default router;
```

---

## 17. Protected Route (`frontend/src/routes/ProtectedRoute.tsx`)

```tsx
import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store";

export default function ProtectedRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
```

---

## 18. Global Store (`frontend/src/store/index.ts`)

```typescript
import { create } from "zustand";
import { devtools } from "zustand/middleware";

interface AppState {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    (set) => ({
      sidebarOpen: true,
      toggleSidebar: () =>
        set((state) => ({ sidebarOpen: !state.sidebarOpen })),
    }),
    { name: "app-store" },
  ),
);
```

---

## 19. Error Boundary (`frontend/src/components/ErrorBoundary.tsx`)

```tsx
import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";
import i18n from "@/i18n";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex min-h-screen items-center justify-center">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">
                {i18n.t("common.errorBoundary.title")}
              </h1>
              <button
                className="mt-4 rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                onClick={() => this.setState({ hasError: false })}
              >
                {i18n.t("common.errorBoundary.retry")}
              </button>
            </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
```

---

## 20. Utility — cn() (`frontend/src/lib/utils.ts`)

```typescript
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

---

## 21. Upload with Progress (`frontend/src/utils/uploadWithProgress.ts`)

```typescript
interface UploadOptions {
  url: string;
  file: File;
  headers?: Record<string, string>;
  onProgress?: (percent: number) => void;
}

interface UploadError {
  status: number;
  data: unknown;
}

export function uploadWithProgress<T = unknown>({
  url,
  file,
  headers,
  onProgress,
}: UploadOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      let data: unknown = null;
      if (xhr.responseText) {
        try {
          data = JSON.parse(xhr.responseText);
        } catch {
          // Non-JSON response — treat as raw text
          data = xhr.responseText;
        }
      }

      if (xhr.status >= 400) {
        const error: UploadError = { status: xhr.status, data };
        reject(error);
      } else {
        resolve(data as T);
      }
    };
    xhr.onerror = () => reject(new Error("Upload failed"));

    xhr.open("POST", url);
    Object.entries(headers ?? {}).forEach(([k, v]) =>
      xhr.setRequestHeader(k, v),
    );
    xhr.send(file);
  });
}
```

---

## 22. MSW — Browser Worker (`frontend/src/mocks/browser.ts`)

```typescript
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);
```

---

## 23. MSW — Handlers Barrel (`frontend/src/mocks/handlers.ts`)

```typescript
// Barrel export — import all feature handlers here
// import { authHandlers } from './handlers/auth';
// import { schedulesHandlers } from './handlers/schedules';

import type { RequestHandler } from "msw";

export const handlers: RequestHandler[] = [
  // ...authHandlers,
  // ...schedulesHandlers,
];
```

---

## 24. MSW — Test Server (`frontend/src/mocks/server.ts`)

```typescript
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
```

---

## 25. i18n Configuration (`frontend/src/i18n/index.ts`)

```typescript
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import vi from "./locales/vi.json";
import en from "./locales/en.json";

i18n.use(initReactI18next).init({
  resources: {
    vi: { translation: vi },
    en: { translation: en },
  },
  lng: "vi",
  fallbackLng: "vi",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
```

---

## 26. Vietnamese Locale (`frontend/src/i18n/locales/vi.json`)

```json
{
  "common": {
    "appName": "{{PROJECT_NAME}}",
    "loading": "Đang tải...",
    "error": "Đã xảy ra lỗi",
    "save": "Lưu",
    "cancel": "Hủy",
    "confirm": "Xác nhận",
    "delete": "Xóa",
    "edit": "Chỉnh sửa",
    "search": "Tìm kiếm",
    "submit": "Gửi",
    "back": "Quay lại",
    "next": "Tiếp theo",
    "yes": "Có",
    "no": "Không",
    "errorBoundary": {
      "title": "Đã xảy ra lỗi không mong muốn",
      "retry": "Thử lại"
    }
  }
}
```

---

## 27. Environment Template (`frontend/.env.example`)

```env
# API Configuration
VITE_API_BASE_URL=http://localhost:8000/api/v1

# Google OAuth
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
VITE_GOOGLE_REDIRECT_URI=http://localhost:5173/auth/callback
```

---

## 28. English Locale (`frontend/src/i18n/locales/en.json`)

```json
{
  "common": {
    "appName": "{{PROJECT_NAME}}",
    "loading": "Loading...",
    "error": "An error occurred",
    "save": "Save",
    "cancel": "Cancel",
    "confirm": "Confirm",
    "delete": "Delete",
    "edit": "Edit",
    "search": "Search",
    "submit": "Submit",
    "back": "Back",
    "next": "Next",
    "yes": "Yes",
    "no": "No",
    "errorBoundary": {
      "title": "Something went wrong",
      "retry": "Try again"
    }
  }
}
```

---

## 29. VSCode Settings (`frontend/.vscode/settings.json`)

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true,
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "[\"'`]([^\"'`]*).*?[\"'`]"],
    ["cx\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

---

## 30. README (`frontend/README.md`)

`````markdown
# Frontend — {{PROJECT_NAME}}

React SPA frontend for {{PROJECT_NAME}}.

## Tech Stack

| Component       | Technology               |
| --------------- | ------------------------ |
| Language        | TypeScript 5.x (strict)  |
| Framework       | React 19                 |
| Build Tool      | Vite 7.x                 |
| Styling         | Tailwind CSS + shadcn/ui |
| Routing         | React Router DOM v7      |
| Server State    | TanStack React Query v5  |
| Client State    | Zustand v5               |
| Forms           | React Hook Form + Zod    |
| Tables          | TanStack React Table v8  |
| i18n            | react-i18next (vi/en)    |
| HTTP Client     | Native fetch wrapper     |
| API Codegen     | Orval                    |
| Package Manager | pnpm                     |

## Getting Started

### Prerequisites

- Node.js 22+
- [pnpm](https://pnpm.io/) package manager

### Installation

```bash
cd frontend
pnpm install
```

### Environment

```bash
cp .env.example .env
# Edit .env if backend runs on a different URL
```

### Run Development Server

```bash
pnpm dev
```

App available at: http://localhost:5173

### Build for Production

```bash
pnpm build
pnpm preview  # Preview production build locally
```

## Code Quality

```bash
# TypeScript check
pnpm tsc -b --noEmit

# Lint
pnpm eslint .

# Format
pnpm format        # Write changes
pnpm format:check  # Check only
```

## API Codegen

When the backend OpenAPI spec is available:

```bash
pnpm gen:api
```

This generates TanStack Query hooks + TypeScript types in `src/generated/`. Do NOT edit generated files.

## Project Structure

```text
frontend/
├── src/
│   ├── config/             # Environment, API client, query client
│   ├── routes/             # Router definition, route guards
│   ├── store/              # Zustand global stores
│   ├── components/         # Shared components + shadcn/ui
│   ├── lib/                # Utility functions (cn, etc.)
│   ├── hooks/              # Shared custom hooks
│   ├── features/           # Feature modules (domain-driven)
│   ├── mocks/              # MSW handlers for dev & testing
│   ├── i18n/               # i18next config + locale files
│   ├── utils/              # Shared utilities
│   ├── layouts/            # Layout wrappers
│   ├── pages/              # Route-level page components
│   ├── types/              # Global TypeScript interfaces
│   ├── assets/             # Static images, SVGs
│   └── generated/          # Orval-generated code (DO NOT edit)
├── public/                 # Static files (MSW worker)
├── index.html              # Vite entry HTML
├── package.json            # Dependencies & scripts
├── Dockerfile              # Multi-stage production build (nginx)
└── nginx.conf              # SPA fallback + API proxy
```

## Docker

```bash
# Run with docker-compose (from project root)
docker-compose up web app db
```

````text

---

## 31. VSCode Extensions (`frontend/.vscode/extensions.json`)

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "ms-vscode.vscode-typescript-next"
  ]
}
```
````
`````
