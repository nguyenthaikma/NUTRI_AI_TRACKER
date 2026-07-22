# Vitest + MSW Patterns

Quick-reference patterns for frontend testing in this project.

## MSW Handler Pattern

```typescript
// src/mocks/handlers/teamHandlers.ts
import { http, HttpResponse } from "msw";
import { env } from "@/config/env";

const BASE_URL = `${env.API_BASE_URL}/api/v1/teams`;

export const teamHandlers = [
  http.get(BASE_URL, () => {
    return HttpResponse.json({
      data: [
        { id: 1, name: "Engineering", departmentId: 1, isActive: true },
        { id: 2, name: "Design", departmentId: 2, isActive: true },
      ],
      total: 2,
      page: 1,
      pageSize: 20,
    });
  }),

  http.get(`${BASE_URL}/:id`, ({ params }) => {
    const { id } = params;
    if (id === "99999") {
      return HttpResponse.json(
        { error: { code: "TEAM_NOT_FOUND", message: "Team not found" } },
        { status: 404 },
      );
    }
    return HttpResponse.json({
      id: Number(id),
      name: "Engineering",
      departmentId: 1,
      isActive: true,
    });
  }),

  http.post(BASE_URL, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: 3, ...body }, { status: 201 });
  }),
];
```

## Hook Testing Pattern

```typescript
// features/teams/hooks/useGetTeams.unit.test.ts
// NOTE: Use .unit.test.ts (NOT .test.ts). Use createElement — no JSX needed in .ts files.
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { server } from "@/mocks/server";
import { http, HttpResponse } from "msw";
import { env } from "@/config/env";
import { useGetTeams } from "./useGetTeams";

// IMPORTANT: createWrapper is defined LOCALLY — there is no shared @/test/utils export
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe("useGetTeams", () => {
  it("should return team list", async () => {
    const { result } = renderHook(
      () => useGetTeams({ page: 1, pageSize: 20 }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.data).toHaveLength(2);
    expect(result.current.data?.data[0].name).toBe("Engineering");
  });

  it("should handle API error", async () => {
    server.use(
      http.get(`${env.API_BASE_URL}/api/v1/teams`, () =>
        HttpResponse.json({ error: { code: "SERVER_ERROR" } }, { status: 500 }),
      ),
    );

    const { result } = renderHook(
      () => useGetTeams({ page: 1, pageSize: 20 }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});
```

## Component Testing Pattern

```typescript
// features/teams/pages/components/TeamTable.test.tsx
// NOTE: .test.tsx — JSX is supported. createWrapper defined LOCALLY.
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import i18n from '@/i18n';
import { TeamTable } from './TeamTable';

// IMPORTANT: createWrapper is defined LOCALLY — there is no shared @/test/utils export
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </I18nextProvider>
  );
}

const mockData = [
  { id: 1, name: 'Engineering', departmentName: 'Tech', isActive: true },
  { id: 2, name: 'Design', departmentName: 'Product', isActive: false },
];

describe('TeamTable', () => {
  it('should render all teams', () => {
    render(<TeamTable data={mockData} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByTestId('team-table')).toBeInTheDocument();
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
  });

  it('should display status correctly', () => {
    render(<TeamTable data={mockData} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByTestId('team-status-1')).toHaveTextContent(/active/i);
    expect(screen.getByTestId('team-status-2')).toHaveTextContent(/inactive/i);
  });
});
```

## Page Integration Testing

```typescript
// features/teams/pages/TeamListPage.test.tsx
// NOTE: .test.tsx — JSX supported. createWrapper defined LOCALLY.
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';
import { server } from '@/mocks/server';
import { env } from '@/config/env';
import i18n from '@/i18n';
import TeamListPage from './TeamListPage';

describe('TeamListPage', () => {
  it('should render page with data from API', async () => {
    // createWrapper defined LOCALLY — use the same local pattern
    render(<TeamListPage />, { wrapper: createWrapper() });

    // Loading state
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Data loaded (MSW responds)
    await waitFor(() => {
      expect(screen.getByTestId('team-list-page')).toBeInTheDocument();
    });

    expect(screen.getByText('Engineering')).toBeInTheDocument();
  });

  it('should handle API error', async () => {
    server.use(
      http.get(`${env.API_BASE_URL}/api/v1/teams`, () => {
        return HttpResponse.json(
          { error: { code: 'INTERNAL_ERROR', message: 'Server error' } },
          { status: 500 },
        );
      }),
    );

    render(<TeamListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

## Test Utility Helpers

> **IMPORTANT**: There is NO shared `@/test/utils` file in this project. Every test file defines `createWrapper()` locally.
> Do NOT write `import { createWrapper } from '@/test/utils'` — the file does not exist.

### Hook test (`.unit.test.ts` — no JSX, use `createElement`)

```typescript
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement } from "react";

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}
```

### Component/page test (`.test.tsx` — JSX supported)

```typescript
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';   // ← @/i18n/index.ts (NOT @/i18n/config)

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </I18nextProvider>
  );
}
```

### MSW server lifecycle (already wired in `src/test/setup.ts`)

```typescript
// src/test/setup.ts — DO NOT duplicate in test files
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

## Key Rules

- **MSW for API mocking** — never mock `apiClient` or `fetch` directly
- **Use `env.API_BASE_URL`** in handlers — never hardcode `'http://localhost:8000'`
- **`data-testid` for queries** — use `getByTestId` for structural elements, `getByText`/`getByRole` for content
- **`waitFor` for async** — always wait for loading states to resolve
- **Wrapper selection** — always define `createWrapper()` locally, no shared import:
  - Hook tests (`.unit.test.ts`): `createElement` + `QueryClientProvider` only
  - Component/page tests (`.test.tsx`): JSX + `I18nextProvider` + `QueryClientProvider`
- **`onUnhandledRequest: 'error'`** is set globally in `src/test/setup.ts` — unmatched requests will throw
- **Test user interactions** — use `@testing-library/user-event` (not `fireEvent`)
- **No snapshot tests** — prefer explicit assertions
- **Target 100% coverage** — gate is 80%, aim for 100%
