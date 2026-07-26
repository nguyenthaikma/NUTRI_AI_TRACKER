# Frontend Code Templates

Code templates for the `setup` skill (React Native / Expo). Toàn bộ file nằm trong thư mục `frontend/` (monorepo đối xứng với `backend/` — xem `frontend-project-structure.md`). Copy these exactly when scaffolding.

---

## 1. Package Manifest (`frontend/package.json`)

```json
{
  "name": "{{PROJECT_NAME}}",
  "version": "0.1.0",
  "private": true,
  "main": "expo-router/entry",
  "scripts": {
    "start": "expo start",
    "android": "expo start --android",
    "ios": "expo start --ios",
    "lint": "eslint .",
    "format": "prettier --write \"**/*.{ts,tsx,json}\"",
    "format:check": "prettier --check \"**/*.{ts,tsx,json}\"",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "expo": "~52.0.0",
    "expo-router": "~4.0.0",
    "expo-sqlite": "~15.0.0",
    "expo-file-system": "~18.0.0",
    "expo-image-picker": "~16.0.0",
    "expo-image-manipulator": "~13.0.0",
    "expo-av": "~15.0.0",
    "expo-localization": "~16.0.0",
    "expo-status-bar": "~2.0.0",
    "expo-constants": "~17.0.0",
    "react": "18.3.1",
    "react-native": "0.76.5",
    "react-native-safe-area-context": "4.12.0",
    "react-native-screens": "~4.4.0",
    "react-native-paper": "5.12.5",
    "nativewind": "4.1.23",
    "tailwindcss": "3.4.14",
    "zustand": "5.0.2",
    "@tanstack/react-query": "5.62.7",
    "react-hook-form": "7.54.0",
    "zod": "3.24.1",
    "@hookform/resolvers": "3.9.1",
    "i18next": "23.16.8",
    "react-i18next": "15.1.4",
    "dayjs": "1.11.13",
    "@expo/vector-icons": "14.0.4"
  },
  "devDependencies": {
    "typescript": "5.6.3",
    "eslint": "9.16.0",
    "eslint-config-expo": "8.0.1",
    "prettier": "3.4.2",
    "@types/react": "18.3.12"
  }
}
```

> Version cụ thể của Expo SDK/RN cần khớp Expo SDK mới nhất tại thời điểm scaffold thật (SAD §10.2 xác nhận chưa chốt version cụ thể) — verify bằng `npx expo install --check` sau khi `pnpm install` lần đầu.

---

## 2. Expo Static Config (`frontend/app.json`)

```json
{
  "expo": {
    "name": "{{PROJECT_NAME}}",
    "slug": "{{PROJECT_NAME}}",
    "version": "0.1.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "scheme": "{{PROJECT_NAME}}",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#FF7F50"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": false,
      "bundleIdentifier": "com.{{PROJECT_NAME}}.app"
    },
    "android": {
      "package": "com.{{PROJECT_NAME}}.app",
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#FF7F50"
      }
    },
    "plugins": ["expo-router", "expo-sqlite", "expo-localization"]
  }
}
```

> `bundleIdentifier`/`package` là placeholder — xác nhận domain/tên thật với user trước khi build EAS thật.

## 3. Expo Dynamic Config (`frontend/app.config.ts`)

```typescript
import type { ExpoConfig, ConfigContext } from 'expo/config';
import appJson from './app.json';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(appJson.expo as ExpoConfig),
  ...config,
  extra: {
    // AI provider API key — nhúng qua EAS Secrets tại build time, KHÔNG hardcode (NFR3, security.md)
    aiProviderApiKey: process.env.AI_PROVIDER_API_KEY ?? '',
  },
});
```

---

## 4. EAS Build Profiles (`frontend/eas.json`)

```json
{
  "cli": {
    "version": ">= 13.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal"
    },
    "production": {
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

> EAS Build hỗ trợ monorepo — nếu build từ CI ở repo root, set working directory về `frontend/` trước khi chạy `eas build` (hoặc chạy `eas build` trực tiếp trong `frontend/`, EAS CLI tự tìm `app.json`/`eas.json` gần nhất).

---

## 5. TypeScript Config (`frontend/tsconfig.json`)

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "erasableSyntaxOnly": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"]
}
```

---

## 6. Babel Config (`frontend/babel.config.js`)

```javascript
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }], 'nativewind/babel'],
  };
};
```

## 7. Metro Config (`frontend/metro.config.js`)

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: './global.css' });
```

---

## 8. NativeWind / Tailwind Config (`frontend/tailwind.config.js`)

```javascript
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: '#FF7F50', // Coral — brand color duy nhất đã chốt (SAD §6.5)
      },
    },
  },
  plugins: [],
};
```

### `frontend/global.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 9. ESLint Config (`frontend/eslint.config.js`)

```javascript
const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: ['dist/*'],
  },
];
```

## 10. Prettier Config (`frontend/.prettierrc`)

```json
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "all",
  "printWidth": 100,
  "arrowParens": "always",
  "endOfLine": "lf"
}
```

### `frontend/.prettierignore`

```text
dist
node_modules
.expo
```

---

## 11. Git Ignore (`frontend/.gitignore`)

```gitignore
node_modules/
.expo/
dist/
web-build/

# Environment
.env
.env.local

# Native
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Editor
.vscode/*
!.vscode/settings.json
!.vscode/extensions.json
.idea
.DS_Store
```

---

## 12. Root Layout (`frontend/app/_layout.tsx`)

```tsx
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { queryClient } from '@/config/queryClient';
import { paperTheme } from '@/theme/tokens';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import '@/i18n';
import '../global.css';

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <PaperProvider theme={paperTheme}>
            <StatusBar style="auto" />
            <Stack screenOptions={{ headerShown: false }} />
          </PaperProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
```

## 13. Entry Route (`frontend/app/index.tsx`)

```tsx
import { View, Text } from 'react-native';

export default function IndexRoute() {
  return (
    <View className="flex-1 items-center justify-center">
      <Text>App Skeleton Setup — thay bằng Home Screen khi implement US đầu tiên</Text>
    </View>
  );
}
```

---

## 14. Theme Tokens (`frontend/src/theme/tokens.ts`)

```typescript
import { MD3LightTheme } from 'react-native-paper';

export const BRAND_COLOR = '#FF7F50'; // Coral — SAD §6.5, dùng chung NativeWind + Paper

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: BRAND_COLOR,
  },
};
```

---

## 15. i18n Configuration (`frontend/src/i18n/index.ts`)

```typescript
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import vi from './locales/vi.json';
import en from './locales/en.json';

const deviceLocale = Localization.getLocales()[0]?.languageCode ?? 'vi';

i18n.use(initReactI18next).init({
  resources: {
    vi: { translation: vi },
    en: { translation: en },
  },
  lng: deviceLocale === 'en' ? 'en' : 'vi',
  fallbackLng: 'vi', // Fallback tiếng Việt (frontend-developer.md §Internationalization)
  interpolation: { escapeValue: false },
});

export default i18n;
```

### `frontend/src/i18n/locales/vi.json`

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
    "submit": "Gửi",
    "back": "Quay lại",
    "yes": "Có",
    "no": "Không",
    "errorBoundary": {
      "title": "Đã xảy ra lỗi không mong muốn",
      "retry": "Thử lại"
    }
  }
}
```

### `frontend/src/i18n/locales/en.json`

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
    "submit": "Submit",
    "back": "Back",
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

## 16. Environment Config (`frontend/src/config/env.ts`)

```typescript
import Constants from 'expo-constants';

export const env = {
  aiProviderApiKey: (Constants.expoConfig?.extra?.aiProviderApiKey as string) ?? '',
} as const;
```

## 17. Query Client (`frontend/src/config/queryClient.ts`)

```typescript
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});
```

---

## 18. AI Service Client Skeleton (`frontend/src/data/datasources/AIServiceClient.ts`)

```typescript
/**
 * Provider-agnostic adapter cho AI provider (Gemini/OpenAI — chưa chốt provider cụ thể, SAD §10.2).
 * Implement contract thật (request/response shape) khi implement feature đầu tiên cần gọi AI.
 */

export interface AnalyzeMealInput {
  imageBase64: string;
}

export interface AnalyzeMealResult {
  foodName: string;
  calories: number;
  // TODO: bổ sung macro fields (protein/carb/fat) khi API spec AI provider được xác định
}

export interface AIServiceClient {
  analyzeMeal(input: AnalyzeMealInput): Promise<AnalyzeMealResult>;
}

// TODO: implement adapter thật (Gemini hoặc OpenAI) khi feature Meal Logging bắt đầu — xem `frontend-feature` skill
export const aiServiceClient: AIServiceClient = {
  analyzeMeal() {
    throw new Error('AIServiceClient not implemented yet');
  },
};
```

## 19. SQLite Data Source Skeleton (`frontend/src/data/datasources/SqliteMealDataSource.ts`)

```typescript
import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('{{PROJECT_NAME}}.db');

/**
 * Skeleton — schema thật (bảng `meals`, cột cụ thể) tạo khi implement feature Meal Logging
 * theo `docs/database/schema.md`. KHÔNG tự suy diễn schema ở bước scaffold.
 */
export const sqliteMealDataSource = {
  init(): void {
    // TODO: CREATE TABLE meals (...) theo docs/database/schema.md
  },
};

export { db };
```

## 20. Image File Data Source Skeleton (`frontend/src/data/datasources/ImageFileDataSource.ts`)

```typescript
import * as FileSystem from 'expo-file-system';

const MEAL_IMAGES_DIR = `${FileSystem.documentDirectory}meal-images/`;

export const imageFileDataSource = {
  async ensureDirExists(): Promise<void> {
    const info = await FileSystem.getInfoAsync(MEAL_IMAGES_DIR);
    if (!info.exists) {
      await FileSystem.makeDirectoryAsync(MEAL_IMAGES_DIR, { intermediates: true });
    }
  },

  // TODO: saveImage/getImage/deleteImage khi implement feature Meal Logging
};
```

---

## 21. Error Boundary (`frontend/src/components/ErrorBoundary.tsx`)

```tsx
import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { View, Text } from 'react-native';
import { Button } from 'react-native-paper';
import i18n from '@/i18n';

interface Props {
  children: ReactNode;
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
    // eslint-disable-next-line no-console
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 items-center justify-center gap-4 p-4">
          <Text>{i18n.t('common.errorBoundary.title')}</Text>
          <Button mode="contained" onPress={() => this.setState({ hasError: false })}>
            {i18n.t('common.errorBoundary.retry')}
          </Button>
        </View>
      );
    }

    return this.props.children;
  }
}
```

---

## 22. Environment Template (`frontend/.env.example`)

```env
# AI Provider (Gemini hoặc OpenAI — provider cụ thể chưa chốt, SAD §10.2)
# Truyền qua EAS Secrets khi build thật — KHÔNG commit giá trị thật
AI_PROVIDER_API_KEY=your-api-key-here
```

---

## 23. VSCode Settings (`frontend/.vscode/settings.json`)

```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

### `frontend/.vscode/extensions.json`

```json
{
  "recommendations": ["dbaeumer.vscode-eslint", "esbenp.prettier-vscode", "expo.vscode-expo-tools"]
}
```

---

## 24. README (`frontend/README.md`)

`````markdown
# {{PROJECT_NAME}} — Frontend

React Native (Expo) mobile app — client-only MVP (không backend riêng, xem ADR-002 `docs/infra/system-architecture.md`).

## Tech Stack

| Component       | Technology                       |
| --------------- | --------------------------------- |
| Framework       | React Native (Expo, managed workflow) |
| Navigation      | Expo Router (file-based)         |
| Language        | TypeScript (strict)              |
| Styling         | NativeWind + React Native Paper  |
| State           | Zustand (client), TanStack Query (Repository data) |
| Forms           | React Hook Form + Zod            |
| Local Storage   | expo-sqlite + expo-file-system   |
| i18n            | react-i18next + expo-localization (vi/en) |
| Build & Deploy  | EAS Build/Submit                 |
| Package Manager | pnpm                             |

## Getting Started

### Prerequisites

- Node.js 20+
- [pnpm](https://pnpm.io/)
- Expo Go app (iOS/Android) hoặc simulator/emulator

### Installation

```bash
cd frontend
pnpm install
```

### Environment

```bash
cp .env.example .env
# Điền AI_PROVIDER_API_KEY thật cho local dev (KHÔNG commit)
```

### Run Development Server

```bash
pnpm start
# hoặc: pnpm ios / pnpm android
```

## Code Quality

```bash
pnpm typecheck
pnpm lint
pnpm format:check
```

> Không có bước test tự động (ADR-009, PRD §7.3) — verify bằng cách chạy app thật trên simulator/device theo AC trong spec.

## Project Structure

```text
frontend/
├── app/                 # Expo Router routes (thin, render Screen từ src/features)
└── src/
    ├── theme/             # Brand color token dùng chung NativeWind + Paper
    ├── i18n/              # Cấu hình đa ngôn ngữ
    ├── config/            # Env, TanStack Query client
    ├── data/datasources/  # expo-sqlite / expo-file-system / AI provider — chỉ Repository gọi (ADR-004)
    ├── components/        # Shared components
    ├── features/          # Feature modules (Types→Schemas→Repository→Hooks→Components→Screens)
    └── hooks/             # Shared custom hooks
```

## Build

```bash
eas build --profile development --platform ios
eas build --profile development --platform android
```
`````
