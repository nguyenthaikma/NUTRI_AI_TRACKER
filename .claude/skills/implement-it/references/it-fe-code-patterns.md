# IT_FE Code Patterns (Vitest)

Patterns sinh test code từ IT_FE test cases. Tất cả patterns dựa trên project conventions.

---

## File Header Template

### Pre-source mode

```typescript
/**
 * IT Test Code — {Component/Page Name}
 * Source: test/testcase/IT/IT_FE/IT-US-{us-id}.md
 * US: {US-ID} — {US Title}
 * TDD State: 🔴 RED — source not yet implemented
 *
 * data-testid contracts for FE developer:
 * - {feature}-{element}-{purpose}
 * - ... (list all expected data-testid)
 */
import { render, screen, waitFor } from "@testing-library/react";
```

**Post-source mode** (sau khi GREEN validation):

```typescript
/**
 * IT Test Code — {Component/Page Name}
 * Source: test/testcase/IT/IT_FE/IT-US-{us-id}.md
 * US: {US-ID} — {US Title}
 * TDD State: ✅ GREEN — validated {ngày}
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import i18n from '@/i18n';

import { ComponentName } from './ComponentName';

// IMPORTANT: createWrapper is always defined LOCALLY — there is no shared @/test/utils export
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

---

## Pattern 1: UI Render Test (TC Type: UI Render)

```typescript
it('IT-FE-US-6.1-001: renders modal with required fields', () => {
  render(<IndividualRedCardForm onClose={vi.fn()} />, {
    wrapper: createWrapper(),
  });

  expect(screen.getByTestId('employee-search-input')).toBeInTheDocument();
  expect(screen.getByTestId('reason-textarea')).toBeInTheDocument();
  expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  expect(screen.getByTestId('cancel-btn')).toBeInTheDocument();
});
```

---

## Pattern 2: API Mock → UI (TC Type: API Mock→UI / Happy Path)

```typescript
it('IT-FE-US-6.1-005: shows success state after API returns 201', async () => {
  const onClose = vi.fn();

  render(<IndividualRedCardForm onClose={onClose} />, {
    wrapper: createWrapper(),
  });

  // Steps: fill form
  await userEvent.type(
    screen.getByTestId('reason-textarea'),
    'Vi phạm bảo mật: chia sẻ thông tin dự án',
  );
  await userEvent.click(screen.getByTestId('submit-btn'));

  // Expected Results: success toast + modal closed
  await waitFor(() => {
    expect(screen.getByTestId('toast-success')).toBeInTheDocument();
  });
  expect(onClose).toHaveBeenCalledOnce();
});
```

---

## Pattern 3: API Error → UI (TC Type: API Mock→UI / Error)

```typescript
it('IT-FE-US-6.1-008: shows BIZ_014_003 error when API returns 409', async () => {
  server.use(
    http.post(`${env.API_BASE_URL}/api/v1/red-cards`, () =>
      HttpResponse.json(
        {
          error: {
            code: 'BIZ_014_003',
            message:
              'This employee already has an active or pending Individual Red Card.',
          },
        },
        { status: 409 },
      )
    ),
  );

  render(<IndividualRedCardForm onClose={vi.fn()} />, {
    wrapper: createWrapper(),
  });

  await userEvent.type(screen.getByTestId('reason-textarea'), 'Lý do test');
  await userEvent.click(screen.getByTestId('submit-btn'));

  await waitFor(() => {
    expect(screen.getByTestId('toast-error')).toBeInTheDocument();
    expect(screen.getByTestId('toast-error')).toHaveTextContent('BIZ_014_003');
  });
});
```

---

## Pattern 4: Validation Error (TC Type: Validation)

```typescript
it('IT-FE-US-6.1-012: shows required error when reason is empty', async () => {
  render(<IndividualRedCardForm onClose={vi.fn()} />, {
    wrapper: createWrapper(),
  });

  // Submit without filling required field
  await userEvent.click(screen.getByTestId('submit-btn'));

  // Expected: validation error, API NOT called
  expect(screen.getByTestId('reason-error')).toBeInTheDocument();
  expect(screen.getByTestId('reason-error')).toHaveTextContent(/required/i);
  // Submit button should still be present (form not submitted)
  expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
});
```

---

## Pattern 5: Loading State (TC Type: State→UI)

```typescript
it('IT-FE-US-6.1-015: disables submit button while submitting', async () => {
  // Slow handler to catch loading state
  server.use(
    http.post(`${env.API_BASE_URL}/api/v1/red-cards`, async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return HttpResponse.json(mockCreateSuccess, { status: 201 });
    }),
  );

  render(<IndividualRedCardForm onClose={vi.fn()} />, {
    wrapper: createWrapper(),
  });

  await userEvent.type(screen.getByTestId('reason-textarea'), 'Lý do test');
  await userEvent.click(screen.getByTestId('submit-btn'));

  // While loading: button disabled
  expect(screen.getByTestId('submit-btn')).toBeDisabled();

  // After loading: button enabled again (or modal closed)
  await waitFor(() => {
    expect(screen.getByTestId('toast-success')).toBeInTheDocument();
  });
});
```

---

## Pattern 6: Search/Autocomplete Interaction

```typescript
it('IT-FE-US-6.1-003: shows employee dropdown when typing in search field', async () => {
  server.use(
    http.get(`${env.API_BASE_URL}/api/v1/employees`, () =>
      HttpResponse.json(mockEmployeeListSuccess)
    ),
  );

  render(<IndividualRedCardForm onClose={vi.fn()} />, {
    wrapper: createWrapper(),
  });

  await userEvent.type(screen.getByTestId('employee-search-input'), 'Nguyen');

  await waitFor(() => {
    expect(screen.getByTestId('employee-dropdown')).toBeInTheDocument();
    expect(screen.getByTestId('employee-item-42')).toHaveTextContent('Nguyen Van An');
  });
});
```

---

## Pattern 7: Empty State

```typescript
it('IT-FE-US-6.1-004: shows empty state message when search returns no results', async () => {
  server.use(
    http.get(`${env.API_BASE_URL}/api/v1/employees`, () =>
      HttpResponse.json({
        data: { items: [], meta: { pagination: { total: 0 } } },
        message: 'Employees retrieved successfully',
      })
    ),
  );

  render(<IndividualRedCardForm onClose={vi.fn()} />, {
    wrapper: createWrapper(),
  });

  await userEvent.type(screen.getByTestId('employee-search-input'), 'xyz_not_exist');

  await waitFor(() => {
    expect(screen.getByTestId('employee-empty-state')).toBeInTheDocument();
  });
});
```

---

## Full Describe Block Structure

```typescript
/**
 * IT Test Code — IndividualRedCardForm
 * Source: test/testcase/IT/IT_FE/IT-US-6.1.md
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { I18nextProvider } from 'react-i18next';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';
import { env } from '@/config/env';
import i18n from '@/i18n';
import { IndividualRedCardForm } from './IndividualRedCardForm';

// IMPORTANT: createWrapper is always defined LOCALLY — no @/test/utils export exists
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

// --- Mock Data (from test case Mock Data Reference) ---
const mockEmployeeListSuccess = {
  data: {
    items: [
      { id: 42, fullName: 'Nguyen Van An', accountName: 'nguyen.an', employeeCode: 'EMP042', avatarUrl: null },
      { id: 55, fullName: 'Le Thi Bao', accountName: 'le.bao', employeeCode: 'EMP055', avatarUrl: null },
    ],
    meta: { pagination: { page: 1, pageSize: 20, total: 2 } },
  },
  message: 'Employees retrieved successfully',
};

const mockCreateSuccess = {
  data: {
    id: 15,
    cardType: 'individual',
    employee: { id: 42, fullName: 'Nguyen Van An', accountName: 'nguyen.an', employeeCode: 'EMP042' },
    reason: 'Vi phạm bảo mật: chia sẻ thông tin dự án',
    status: 'pending',
    issuedBy: { id: 8, fullName: 'Tran Thi Binh', accountName: 'tran.binh' },
    startDate: null,
    endDate: null,
    createdAt: '2026-04-11T10:30:00Z',
  },
  message: 'Red card request created successfully',
};

describe('IndividualRedCardForm', () => {
  afterEach(() => {
    server.resetHandlers(); // Prevent handler leaks between tests
  });

  beforeEach(() => {
    // Default: happy path handlers
    server.use(
      http.get(`${env.API_BASE_URL}/api/v1/employees`, () =>
        HttpResponse.json(mockEmployeeListSuccess)
      ),
      http.post(`${env.API_BASE_URL}/api/v1/red-cards`, () =>
        HttpResponse.json(mockCreateSuccess, { status: 201 })
      ),
    );
  });

  // --- UI Render TCs ---
  it('IT-FE-US-6.1-001: renders modal with required form fields', () => {
    render(<IndividualRedCardForm onClose={vi.fn()} />, {
      wrapper: createWrapper(),
    });

    expect(screen.getByTestId('employee-search-input')).toBeInTheDocument();
    expect(screen.getByTestId('reason-textarea')).toBeInTheDocument();
    expect(screen.getByTestId('submit-btn')).toBeInTheDocument();
  });

  // --- API Mock→UI TCs ---
  it('IT-FE-US-6.1-005: shows success toast and closes modal on 201', async () => {
    const onClose = vi.fn();
    render(<IndividualRedCardForm onClose={onClose} />, {
      wrapper: createWrapper(),
    });

    await userEvent.type(
      screen.getByTestId('reason-textarea'),
      'Vi phạm bảo mật: chia sẻ thông tin dự án',
    );
    await userEvent.click(screen.getByTestId('submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('toast-success')).toBeInTheDocument();
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('IT-FE-US-6.1-008: shows BIZ_014_003 error on 409 duplicate', async () => {
    server.use(
      http.post(`${env.API_BASE_URL}/api/v1/red-cards`, () =>
        HttpResponse.json(
          { error: { code: 'BIZ_014_003', message: 'This employee already has an active or pending Individual Red Card.' } },
          { status: 409 },
        )
      ),
    );

    render(<IndividualRedCardForm onClose={vi.fn()} />, {
      wrapper: createWrapper(),
    });

    await userEvent.type(screen.getByTestId('reason-textarea'), 'Lý do');
    await userEvent.click(screen.getByTestId('submit-btn'));

    await waitFor(() => {
      expect(screen.getByTestId('toast-error')).toBeInTheDocument();
    });
  });
});
```

---

## Pattern 8: Component Using React Router (MemoryRouter)

Khi component dùng `useNavigate()`, `useParams()`, `useSearchParams()`, hoặc `<Link>`:

```typescript
import { MemoryRouter, Route, Routes } from 'react-router-dom';

// Extend createWrapper to include MemoryRouter
function createWrapper(initialEntries: string[] = ['/red-cards']) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={initialEntries}>
          <Routes>
            <Route path="/red-cards" element={children} />
            <Route path="/red-cards/:id" element={children} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    </I18nextProvider>
  );
}

it('IT-FE-US-6.7-021: navigates to detail page on row click', async () => {
  render(<RedCardListPage />, { wrapper: createWrapper(['/red-cards']) });

  await waitFor(() => expect(screen.getByTestId('red-card-row-15')).toBeInTheDocument());
  await userEvent.click(screen.getByTestId('red-card-row-15'));

  await waitFor(() => {
    expect(screen.getByTestId('red-card-detail-header')).toBeInTheDocument();
  });
});
```

> **Khi nào dùng**: Grep component source tìm `useNavigate`, `useParams`, `useSearchParams`, `<Link`, `<NavLink`. Nếu có → phải wrap MemoryRouter.

---

## Pattern 9: Query Parameter-Based MSW Responses

Khi TC cần mock khác nhau theo query params (filter, pagination, search):

```typescript
it('IT-FE-US-6.7-025: filters by status=pending', async () => {
  server.use(
    http.get(`${env.API_BASE_URL}/api/v1/red-cards`, ({ request }) => {
      const url = new URL(request.url);
      const status = url.searchParams.get('status');

      if (status === 'pending') {
        return HttpResponse.json(mockPendingOnlyResponse);
      }
      return HttpResponse.json(mockAllStatusResponse);
    }),
  );

  render(<RedCardListPage />, { wrapper: createWrapper() });

  await userEvent.click(screen.getByTestId('red-card-filter-status-pending'));

  await waitFor(() => {
    expect(screen.getAllByTestId(/^red-card-row-/)).toHaveLength(3);
  });
});
```

Khi cần **capture** URL gọi đi (verify API called with correct params):

```typescript
it('IT-FE-US-6.7-026: applies teamId filter to API call', async () => {
  let capturedUrl: string | null = null;
  server.use(
    http.get(`${env.API_BASE_URL}/api/v1/red-cards`, ({ request }) => {
      capturedUrl = request.url;
      return HttpResponse.json(mockFilteredResponse);
    }),
  );

  render(<RedCardListPage />, { wrapper: createWrapper() });
  await userEvent.click(screen.getByTestId('red-card-filter-team-option-5'));

  await waitFor(() => {
    expect(capturedUrl).toContain('teamId=5');
  });
});
```

---

## Pre-source Mode: data-testid Naming Convention

Khi source code chưa tồn tại (TDD RED state), dùng convention sau thay vì đoán mò:

**Format**: `{feature}-{element}-{purpose}`

| Feature    | Element         | Purpose             | data-testid                      |
| ---------- | --------------- | ------------------- | -------------------------------- |
| `red-card` | `list`          | `page`              | `red-card-list-page`             |
| `red-card` | `row`           | `{id}` (dynamic)    | `red-card-row-15`                |
| `red-card` | `filter-status` | `pending`           | `red-card-filter-status-pending` |
| `red-card` | `filter-team`   | `option-{id}`       | `red-card-filter-team-option-5`  |
| `red-card` | `detail`        | `header`            | `red-card-detail-header`         |
| `red-card` | `detail`        | `reason`            | `red-card-detail-reason`         |
| `red-card` | `form`          | `submit-btn`        | `red-card-form-submit-btn`       |
| `red-card` | `form`          | `reason-textarea`   | `red-card-form-reason-textarea`  |
| `red-card` | `approval`      | `step-{n}`          | `red-card-approval-step-1`       |
| `red-card` | `status-badge`  | `{status}`          | `red-card-status-badge-pending`  |
| `red-card` | `tab`           | `badge-{status}`    | `red-card-tab-badge-rejected`    |
| `red-card` | `pagination`    | `page-{n}`          | `red-card-pagination-page-2`     |
| `red-card` | `empty-state`   | (none)              | `red-card-empty-state`           |
| `red-card` | `loading`       | `skeleton`          | `red-card-loading-skeleton`      |
| `red-card` | `toast`         | `success` / `error` | `red-card-toast-success`         |

### Quy tắc

- Feature name: kebab-case, match thư mục features/ (`red-cards` → `red-card` singular trong testid)
- Dynamic IDs: append `-{id}` hoặc `-{index}` — ví dụ `red-card-row-15`
- List items: `{feature}-{collection}-{id}` — ví dụ `red-card-row-15`, `employee-item-42`
- Nested: max 4 segments — `red-card-filter-team-option-5` (không dài hơn)
- Mỗi testid phải có comment: `// TODO: component must implement this data-testid`

---

---

## Pattern 10: Image / Selfie / Photo Rendering

**Dùng khi TC Expected Results có rows dạng**: "Ảnh selfie hiển thị", "Photo", "Thumbnail", "Avatar with URL".

Những rows này KHÔNG có text content — phải assert qua `src` attribute hoặc `<img>` presence.

```typescript
// --- Case 1: Selfie image với URL (clickable — <a> wrapper) ---
it("IT-FE-US-8.7-014: check-in selfie displayed when selfieUrl present", async () => {
  renderPage();

  await user.click(screen.getByTestId("timesheets-row-542-detail-btn"));

  await waitFor(() => {
    expect(screen.getByTestId("timesheets-detail-panel")).toBeInTheDocument();
  });

  // Assert <a> wrapper rendered with correct href
  const checkinSelfie = screen.getByTestId(
    "timesheets-detail-panel-checkin-selfie",
  );
  expect(checkinSelfie).toBeInTheDocument();
  expect(checkinSelfie.tagName.toLowerCase()).toBe("a");
  // Assert <img> inside wrapper has correct src
  expect(checkinSelfie.querySelector("img")).toHaveAttribute(
    "src",
    "https://mvn-hybrid.s3.ap-southeast-1.amazonaws.com/checkin/542.jpg?presigned",
  );
});

// --- Case 2: Placeholder khi không có ảnh (checkin = null / selfieUrl = null) ---
it("IT-FE-US-8.7-016: check-in placeholder shown when checkin is null", async () => {
  // ... setup mock with checkin = null ...
  renderPage();

  await user.click(screen.getByTestId("some-row-detail-btn"));

  await waitFor(() => {
    // Placeholder container rendered (NO <img> inside)
    const checkinSelfie = screen.getByTestId(
      "timesheets-detail-panel-checkin-selfie",
    );
    expect(checkinSelfie).toBeInTheDocument();
    expect(checkinSelfie.querySelector("img")).toBeNull();
    // Placeholder text shown
    expect(
      screen.getByTestId("timesheets-detail-panel-no-checkin"),
    ).toBeInTheDocument();
  });
});
```

### Quy tắc

- **CẤM** bỏ qua rows "Ảnh selfie hiển thị" trong bảng Expected Results vì "không có text". Đây là mandatory assertion — xem `SKILL.md` Phase 4.
- Nếu `<a>` là testid element: assert `tagName === 'a'` + `querySelector('img').getAttribute('src')`.
- Nếu `<img>` là testid element trực tiếp: assert `toHaveAttribute('src', url)`.
- Nếu placeholder: assert container rendered + `querySelector('img') === null`.
- Cả 3 cases đều phải có `data-testid` riêng trên wrapper element (không phải trên `<img>` trực tiếp) để test có thể query cả 2 trạng thái (có ảnh / placeholder).

---

## Pattern 11: Element Co-location — Icon "cạnh/kèm" Time/Text

**Dùng khi TC Expected Results có mô tả**: "icon hiển thị **cạnh** giờ", "icon **kèm** timestamp", "badge **inline với** tên", v.v.

`toBeInTheDocument()` đơn thuần KHÔNG đủ — phải verify vị trí DOM (icon phải nằm trong cùng container với element nó "kèm theo").

```typescript
// --- Case 1: Icon phải nằm trong cùng <td> với giờ check-out ---
it("IT-FE-US-8.7-003: pending excuse icon shown beside checkout time", async () => {
  server.use(timesheetErrorHandlers.listExcuseStatusAll);
  renderPage();

  await waitFor(() => {
    expect(screen.getByTestId("timesheets-table")).toBeInTheDocument();
  });

  // CORRECT: query icon từ bên trong cell chứa giờ
  const checkoutCell = screen.getByTestId("timesheets-row-701-checkout-at");
  expect(
    checkoutCell.querySelector(
      '[data-testid="timesheets-row-701-excuse-icon-pending"]',
    ),
  ).not.toBeNull();
  // Nếu icon thuộc checkin violation → phải nằm trong checkin cell, không phải checkout cell
});

// --- Case 2: Item có 2 violations khác nhau — icon gắn đúng cell tương ứng ---
it("IT-FE-US-8.7-003: each violation shows icon in its own time cell", async () => {
  renderPage();
  await waitFor(() =>
    expect(screen.getByTestId("timesheets-table")).toBeInTheDocument(),
  );

  // checkin violation → icon phải trong checkin cell
  const checkinCell = screen.getByTestId("timesheets-row-542-checkin-at");
  expect(
    checkinCell.querySelector('[data-testid*="excuse-icon"]'),
  ).not.toBeNull();

  // checkout violation → icon phải trong checkout cell, KHÔNG trong checkin cell
  const checkoutCell = screen.getByTestId("timesheets-row-542-checkout-at");
  expect(
    checkoutCell.querySelector('[data-testid*="excuse-icon"]'),
  ).not.toBeNull();
});
```

### Quy tắc

- **CẤM** dùng `screen.getByTestId('icon')` + `.toBeInTheDocument()` đơn thuần khi spec nói "cạnh/kèm". Phải query icon **từ bên trong** container của element nó đi kèm.
- Dùng `containerElement.querySelector('[data-testid="...icon"]')` để verify co-location.
- Nếu icon phải theo **đúng violation** (checkin icon ≠ checkout icon): assert từng cell riêng — checkin icon trong checkin cell, checkout icon trong checkout cell.
- **Anti-pattern đã xảy ra (US-8.7 IT-FE-003)**: Icon render trong `<td>` riêng cột "Status". Test chỉ `toBeInTheDocument()` → pass. Phải dùng pattern này để bắt lỗi.

---

## Pattern 12: Default State API Params

**Dùng khi TC Expected Results nói**: "API được gọi với params mặc định khi mount/tải trang".

Không chỉ verify data render — phải capture URL lần gọi đầu tiên và assert params.

```typescript
import dayjs from "dayjs";

it("IT-FE-US-8.7-001: loads with default date range — API called with date_from=today-30d, date_to=today", async () => {
  let firstCallUrl = "";
  server.use(
    http.get(LIST_URL, ({ request }) => {
      if (!firstCallUrl) firstCallUrl = request.url;
      return HttpResponse.json(MOCK_TIMESHEET_LIST_SUCCESS);
    }),
  );

  renderPage();

  await waitFor(() => {
    expect(screen.getByTestId("timesheets-table")).toBeInTheDocument();
  });

  // Verify default API params on mount
  const url = new URL(firstCallUrl);
  const today = dayjs().format("YYYY-MM-DD");
  const thirtyDaysAgo = dayjs().subtract(30, "day").format("YYYY-MM-DD");
  expect(url.searchParams.get("date_from")).toBe(thirtyDaysAgo);
  expect(url.searchParams.get("date_to")).toBe(today);
  expect(url.searchParams.get("sort")).toBe("date_desc");
  expect(url.searchParams.get("page")).toBe("1");

  // Also verify filter UI shows default values
  expect(screen.getByTestId("timesheets-filter-date-from")).toHaveValue(
    thirtyDaysAgo,
  );
  expect(screen.getByTestId("timesheets-filter-date-to")).toHaveValue(today);
});
```

### Quy tắc

- Capture URL bằng closure `let firstCallUrl = ''` + kiểm tra `if (!firstCallUrl)` để lấy lần gọi đầu tiên.
- Assert từng param riêng bằng `url.searchParams.get('...')`.
- Khi spec nói "today - 30 ngày" → dùng `dayjs().subtract(30, 'day').format('YYYY-MM-DD')` trong test (không hardcode date).
- Phase 2.5 Dạng B phải audit `useState('')` initial values trong source: `useState('')` cho `dateFrom`/`dateTo` khi spec nói "default = today-30d/today" → mismatch, phải raise blocker.
- **Anti-pattern đã xảy ra (US-8.7 IT-FE-001)**: Source dùng `useState('')` → không gửi date params. Test không capture URL → pass mặc dù bug. Pattern này ngăn lỗi tái diễn.

---

## Component Type Preservation (IT_FE pre-source mode)

When TC Coverage Summary or TC detail table has a column describing input component type (e.g., "DatePicker (date only)", "DateTimePicker (date + time)", "Select", "Checkbox", "RadioGroup"), record that information in the generated test file.

### data-testid contracts comment — with component type

```typescript
// data-testid contracts for FE developer:
// - monthly-cycle-config-d3-date — D-3 date input (type: DatePicker — date only, no time)
// - monthly-cycle-config-d2-deadline — D-2 deadline input (type: DateTimePicker — date + time)
// - monthly-cycle-config-status — status dropdown (type: Select)
```

### Component type note block (after contracts comment)

```typescript
// ⚠️ Component type note (from TC spec):
// TC spec requires DatePicker for date-only fields (d3Date, d2Date, d1Date, dDate)
// TC spec requires DateTimePicker for deadline fields (d2DeadlineAt, d1DeadlineAt, dDeadlineAt)
// Do NOT implement as plain <input type="text"> — use the appropriate picker component.
```

### Interaction by component type

| Component type                  | Interaction                                                                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `Select`                        | `userEvent.selectOptions(element, 'value')`                                                                                           |
| `Checkbox`                      | `userEvent.click(element)`                                                                                                            |
| `RadioGroup`                    | `userEvent.click(radioOption)`                                                                                                        |
| `DatePicker` / `DateTimePicker` | `userEvent.type(element, 'value')` + comment `// TC spec: DatePicker — replace with picker interaction when component is implemented` |

### DatePicker inline comment example

```typescript
// TC spec: DatePicker — implement as picker component, not plain text input
// If implemented as DatePicker, replace userEvent.type() with picker open/select interaction
await userEvent.type(
  screen.getByTestId("monthly-cycle-config-d3-date"),
  "25/04/2026",
);
```

> Why this rule exists (US-10.4 IT-FE): TC spec had "Loại input" column specifying DatePicker/DateTimePicker, but implement-it generated uniform `userEvent.type()` for all fields. FE used `<input type="text">`. Component type info from spec was lost — FE developer had no indication TC required DatePicker. Tests passed but UI was wrong.

---

## Assertion Patterns (by Expected Results row type)

Reference for each assertion type when TC Expected Results table has N rows.

**Rule**: N rows in Expected Results → N assertions. CẤM existence-only tests.

### Avatar

```typescript
expect(screen.getByTestId("avatar").querySelector("img")).toHaveAttribute(
  "src",
  mockAvatarUrl,
);
// Or if img is the testid element directly:
expect(screen.getByTestId("employee-avatar")).toHaveAttribute(
  "src",
  mockAvatarUrl,
);
```

### Account name

```typescript
expect(screen.getByTestId("employee-account-name")).toHaveTextContent(
  "nguyen.an",
);
```

### Format date (use TC literal, NOT source formatter output)

```typescript
// TC Hiển thị column says "T2 02/03/2026" → use that exact string
expect(screen.getByTestId("work-date")).toHaveTextContent("T2 02/03/2026");
// WRONG: toHaveTextContent(formatDate('2026-03-02')) — derives from source, not spec
```

### Visibility rule ("ẨN khi active")

```typescript
expect(screen.queryByTestId("created-at")).not.toBeInTheDocument();
```

### Image/selfie/photo — see Pattern 10 above for full examples

```typescript
// With URL: assert <img> src
expect(
  screen.getByTestId("checkin-selfie").querySelector("img"),
).toHaveAttribute("src", mockSelfieUrl);
// Placeholder: assert no <img>
expect(screen.getByTestId("checkin-selfie").querySelector("img")).toBeNull();
```

### Placeholder (dashed border / no content)

```typescript
expect(screen.getByTestId("selfie-placeholder")).toBeInTheDocument();
expect(
  screen.getByTestId("selfie-placeholder").querySelector("img"),
).toBeNull();
```

### Positional ("cạnh/kèm/inline") — see Pattern 11 above for full examples

```typescript
// WRONG
expect(screen.getByTestId("excuse-icon-pending")).toBeInTheDocument();
// CORRECT — verify icon inside the correct container
const checkoutCell = screen.getByTestId("timesheets-row-542-checkout-at");
expect(
  checkoutCell.querySelector(
    '[data-testid="timesheets-row-542-excuse-icon-pending"]',
  ),
).not.toBeNull();
```

### Combined display (API field has `+` OR Hiển thị has `·`/`—`/`/`)

```typescript
// WRONG — only 1/3 fields
expect(screen.getByTestId("reviewer-info")).toHaveTextContent("PM");
// CORRECT — full combined string per TC spec
expect(screen.getByTestId("reviewer-info")).toHaveTextContent(
  "PM · Đã phê duyệt · pm.nguyen",
);
```

### Default state params — see Pattern 12 above for full examples

```typescript
const url = new URL(firstCallUrl);
expect(url.searchParams.get("date_from")).toBe(
  dayjs().subtract(30, "day").format("YYYY-MM-DD"),
);
expect(url.searchParams.get("date_to")).toBe(dayjs().format("YYYY-MM-DD"));
```

> Full code examples for all patterns: see Pattern 10 (images), Pattern 11 (positional), Pattern 12 (default params) in this file.

---

## Key Rules

1. **TC ID trong `it()` label** — bắt buộc, format: `'IT-FE-US-{us-id}-{seq}: description'`
2. **`env.API_BASE_URL` trong MSW** — không hardcode URL
3. **`createWrapper()`** — wrap component với đầy đủ providers (I18nextProvider + QueryClientProvider). Luôn định nghĩa LOCAL trong mỗi test file — KHÔNG import từ `@/test/utils` (file không tồn tại). Thêm `MemoryRouter` khi component dùng React Router hooks.
4. **`beforeEach` cho default handlers** — chỉ override trong từng `it()` khi TC cần error/non-default
5. **`afterEach(() => server.resetHandlers())`** — BẮT BUỘC trong mọi describe block để tránh handler leak giữa các tests
6. **`await waitFor()`** cho async assertions — luôn wrap assertions về state thay đổi sau async action
7. **Mock data từ test case** — copy chính xác JSON từ Mock Data Reference, không tự bịa
8. **`data-testid`**:
   - **Post-source mode**: đọc component source code trước (Phase 2), dùng đúng testid đã có — KHÔNG đoán mò
   - **Pre-source mode**: dùng naming convention (xem bảng "Pre-source Mode: data-testid Naming Convention" ở trên), thêm comment `// TODO: component must implement this data-testid`
9. **1 TC = 1 `it()` block** — không gộp nhiều TC
10. **Positional spec ("cạnh/kèm")** — dùng Pattern 11: query icon từ bên trong container của element đi kèm. CẤM `toBeInTheDocument()` đơn thuần.
11. **Default state params** — dùng Pattern 12: capture `firstCallUrl` và assert từng param. CẤM chỉ check data render khi TC nói "API được gọi với params mặc định khi mount".
