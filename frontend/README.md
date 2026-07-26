# NutriAITracker — Frontend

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
