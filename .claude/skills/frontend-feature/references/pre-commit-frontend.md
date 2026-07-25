# Pre-commit Checklist — Frontend (React Native / Expo)

> Không có bước test tự động (ADR-009, PRD §7.3 — MVP không đầu tư automated test infra). Chỉ lint/format/type-check.

Run all: `npx eslint . && npx prettier --check "src/**/*.{ts,tsx}" "app/**/*.{ts,tsx}" && npx tsc --noEmit`

| Hook | Command | Key rules |
| --- | --- | --- |
| **eslint** | `npx eslint .` | `eslint-config-expo` (hoặc `eslint-config-universe`) + `react-hooks` (exhaustive-deps, rules-of-hooks) |
| **prettier** | `npx prettier --check "src/**/*.{ts,tsx}" "app/**/*.{ts,tsx}"` | singleQuote, printWidth 100, trailingComma all, arrowParens always, endOfLine lf. Fix: thêm `--write` |
| **tsc strict** | `npx tsc --noEmit` | Xem common failures bên dưới |

## tsc strict — common failures

- `noUnusedLocals` — xoá biến/import không dùng hoặc prefix `_`
- `noUnusedParameters` — prefix param không dùng với `_`
- `erasableSyntaxOnly` — KHÔNG dùng keyword `enum`, dùng object `as const`
- `any` type — dùng `unknown` nếu type thật sự chưa biết

## Environment Variable Sync

Khi thêm config/env var mới: `src/config/env.ts` → phải đồng thời cập nhật `.env.example` (placeholder, không phải giá trị thật). Xem `frontend-tech-stack.md` §12 cho convention `EXPO_PUBLIC_*` + API key qua `app.config.ts`/EAS Secrets.

## Manual Verification Reminder

Trước khi coi task hoàn thành: đã chạy `npx expo start` và thao tác qua UI theo AC trên simulator/device (iOS + Android nếu khả thi) — xem `SKILL.md` Phase 8. Không có CI test tự động thay thế được bước này.
