# Pre-commit Checklist — Frontend

Run all: `cd frontend && pnpm eslint . && pnpm prettier --check "src/**/*.{ts,tsx}" && pnpm tsc -b --noEmit && pnpm vitest run --coverage`

| Hook           | Command                                     | Key rules                                                                                                                          |
| -------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| **eslint**     | `pnpm eslint .`                             | `react-hooks` (exhaustive-deps, rules-of-hooks), `react-refresh` (only-export-components), `typescript-eslint` recommended         |
| **prettier**   | `pnpm prettier --check "src/**/*.{ts,tsx}"` | singleQuote, printWidth 100, trailingComma all, arrowParens always, endOfLine lf. Fix: `pnpm prettier --write "src/**/*.{ts,tsx}"` |
| **tsc strict** | `pnpm tsc -b --noEmit`                      | See common failures below                                                                                                          |
| **vitest**     | `pnpm vitest run --coverage`                | Min 80% lines, target 100%. Scope: `src/features/**`. Uncoverable: `/* v8 ignore next -- <reason> */`                              |

## tsc strict — common failures

- `noUnusedLocals` — remove unused variables/imports or prefix with `_`
- `noUnusedParameters` — prefix unused params with `_` (e.g., `(_event) => ...`)
- `erasableSyntaxOnly` — NO `enum` keyword, use `as const` objects instead
- No `any` types — use `unknown` if type is truly unknown

## Environment Variable Sync

When adding new config/env vars: `frontend/src/config/env.ts` → must also update `frontend/.env.example` + `frontend/.env.test`
