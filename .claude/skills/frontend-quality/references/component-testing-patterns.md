# Component Testing Patterns

## Form Testing

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/i18n';

// IMPORTANT: createWrapper is defined LOCALLY — no shared @/test/utils export exists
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
import { TeamCreateForm } from './TeamCreateForm';

describe('TeamCreateForm', () => {
  it('should submit valid form', async () => {
    const user = userEvent.setup();
    render(<TeamCreateForm />, { wrapper: createWrapper() });

    await user.type(screen.getByTestId('team-name-input'), 'Engineering');
    await user.click(screen.getByTestId('team-create-submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('team-name-input')).toHaveValue('');
      // form resets on success
    });
  });

  it('should show validation error for empty name', async () => {
    const user = userEvent.setup();
    render(<TeamCreateForm />, { wrapper: createWrapper() });

    await user.click(screen.getByTestId('team-create-submit-btn'));

    await waitFor(() => {
      expect(screen.getByText(/required/i)).toBeInTheDocument();
    });
  });

  it('should disable submit while pending', async () => {
    const user = userEvent.setup();
    render(<TeamCreateForm />, { wrapper: createWrapper() });

    await user.type(screen.getByTestId('team-name-input'), 'Test');
    await user.click(screen.getByTestId('team-create-submit-btn'));

    // Button disabled during mutation
    expect(screen.getByTestId('team-create-submit-btn')).toBeDisabled();
  });
});
```

## Modal/Dialog Testing

```typescript
describe('CreateTeamDialog', () => {
  it('should open and close dialog', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <CreateTeamDialog open={true} onOpenChange={onOpenChange} />,
      { wrapper: createWrapper() },
    );

    expect(screen.getByTestId('create-team-dialog')).toBeInTheDocument();

    // Close via escape
    await user.keyboard('{Escape}');
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('should close after successful submit', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <CreateTeamDialog open={true} onOpenChange={onOpenChange} />,
      { wrapper: createWrapper() },
    );

    await user.type(screen.getByTestId('team-name-input'), 'New Team');
    await user.click(screen.getByTestId('team-create-submit-btn'));

    await waitFor(() => {
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });
});
```

## Select/Dropdown Testing

```typescript
describe('DepartmentSelect', () => {
  it('should render options from API', async () => {
    const user = userEvent.setup();
    render(<TeamCreateForm />, { wrapper: createWrapper() });

    // Wait for API data to load
    await waitFor(() => {
      expect(screen.getByTestId('team-department-select')).toBeInTheDocument();
    });

    // Open select
    await user.click(screen.getByTestId('team-department-select'));

    // Verify options
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('Design')).toBeInTheDocument();
  });
});
```

## Table Testing

```typescript
describe('TeamTable', () => {
  it('should render correct number of rows', () => {
    render(<TeamTable data={mockData} />, { wrapper: createWrapper() });

    const rows = screen.getAllByRole('row');
    // header row + data rows
    expect(rows).toHaveLength(mockData.length + 1);
  });

  it('should handle empty data', () => {
    render(<TeamTable data={[]} />, { wrapper: createWrapper() });

    expect(screen.getByText(/no data/i)).toBeInTheDocument();
  });

  it('should call action handler on button click', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();

    render(<TeamTable data={mockData} onEdit={onEdit} />, {
      wrapper: createWrapper(),
    });

    await user.click(screen.getByTestId('team-edit-btn-1'));
    expect(onEdit).toHaveBeenCalledWith(1);
  });
});
```

## i18n Testing

```typescript
describe('TeamListPage i18n', () => {
  it('should render with Vietnamese labels', async () => {
    render(<TeamListPage />, { wrapper: createWrapper() });

    await waitFor(() => {
      // Verify i18n keys are resolved (not showing raw keys)
      expect(screen.queryByText('team.listTitle')).not.toBeInTheDocument();
    });
  });
});
```

## Error State Testing

```typescript
describe('Error handling', () => {
  it('should show error toast on mutation failure', async () => {
    server.use(
      http.post(`${env.API_BASE_URL}/api/v1/teams`, () => {
        return HttpResponse.json(
          { error: { code: 'VALIDATION_ERROR', message: 'Name taken' } },
          { status: 400 },
        );
      }),
    );

    const user = userEvent.setup();
    render(<TeamCreateForm />, { wrapper: createWrapper() });

    await user.type(screen.getByTestId('team-name-input'), 'Duplicate');
    await user.click(screen.getByTestId('team-create-submit-btn'));

    await waitFor(() => {
      // Form should NOT reset on error
      expect(screen.getByTestId('team-name-input')).toHaveValue('Duplicate');
    });
  });
});
```

## Key Rules

- **Use `userEvent.setup()`** — not `fireEvent` (more realistic user simulation)
- **Query by `data-testid`** for structural elements, `getByRole`/`getByText` for semantic
- **Always `waitFor` async operations** — API calls, state updates, animations
- **Test loading → success/error flow** — not just the final state
- **Override MSW handlers per test** for error scenarios using `server.use()`
- **No snapshot tests** — write explicit assertions
- **Verify i18n keys resolve** — raw keys like `team.name` should not appear in DOM
