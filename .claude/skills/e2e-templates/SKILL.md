---
name: e2e-templates
description: Create production-ready Playwright E2E test projects with Page Object Model, stable selectors, and comprehensive test patterns. Use when building new E2E test suites, setting up Playwright automation, or implementing POM-based test architecture.
---

# Playwright E2E Test Templates

Production-ready Playwright E2E test structures with Page Object Model (POM), reusable components, data-driven testing, and best practices for building reliable, maintainable test automation suites.

## When to Use This Skill

- Starting new E2E test automation projects from scratch
- Setting up Playwright with TypeScript for web application testing
- Implementing Page Object Model architecture for test suites
- Creating reusable test components (login, navigation, forms)
- Building CI/CD-ready test pipelines with reporting

## Core Concepts

### 1. Project Structure

#### Recommended Layout (Page Object Model)

```text
automation/
├── pages/                     # Page Object classes
│   ├── base.page.ts           # Base page (shared methods)
│   ├── login.page.ts
│   ├── dashboard.page.ts
│   ├── user-profile.page.ts
│   └── components/            # Reusable UI components
│       ├── navbar.component.ts
│       ├── sidebar.component.ts
│       ├── modal.component.ts
│       └── table.component.ts
├── tests/                     # Test specs
│   ├── auth/
│   │   ├── login.spec.ts
│   │   └── logout.spec.ts
│   ├── dashboard/
│   │   └── dashboard.spec.ts
│   └── user/
│       └── user-profile.spec.ts
├── fixtures/                  # Custom fixtures & hooks
│   ├── auth.fixture.ts        # Authenticated state fixture
│   └── base.fixture.ts        # Extended test with pages
├── data/                      # Test data
│   ├── users.json
│   ├── test-data.ts
│   └── environments.ts
├── utils/                     # Helper utilities
│   ├── api-helper.ts          # API shortcuts for setup/teardown
│   ├── file-helper.ts         # Download/upload helpers
│   └── wait-helper.ts         # Custom wait strategies
├── reports/                   # Test reports (gitignored)
├── playwright.config.ts       # Playwright configuration
├── tsconfig.json
└── package.json
```

### 2. Page Object Model (POM)

Core principles:

- **Encapsulation**: Page elements and interactions wrapped in classes
- **Reusability**: One Page Object per page/component, used across tests
- **Maintainability**: UI changes only require updating the Page Object, not tests
- **Readability**: Tests read like user stories, not DOM queries

### 3. Selector Strategy

Priority order for stable selectors:

1. `data-testid` attributes (most stable)
2. Accessible roles (`getByRole`)
3. Text content (`getByText`)
4. Labels (`getByLabel`)
5. CSS selectors (last resort)

### 3.1. Selector Discovery from Frontend Source

**Before writing any Page Object**, discover actual selectors from frontend source. Do NOT guess or hardcode without verifying.

#### Step 1 — grep data-testid in feature directory

```bash
grep -rn "data-testid" frontend/src/features/{feature}/ --include="*.tsx"
grep -rn "data-testid" frontend/src/components/ --include="*.tsx"
```

#### Step 2 — grep by element type if no data-testid

```bash
# Find buttons by label text
grep -rn "Button\|button" frontend/src/features/{feature}/ --include="*.tsx" | grep -i "{label}"

# Find form fields
grep -rn "Input\|Select\|Textarea" frontend/src/features/{feature}/ --include="*.tsx"
```

#### Step 3 — resolve selector, or flag gap

| Scenario                          | Action                                            |
| --------------------------------- | ------------------------------------------------- |
| `data-testid` found               | Use `page.getByTestId('value')`                   |
| No `data-testid`, has role + name | Use `page.getByRole('button', { name: 'Label' })` |
| Dynamic/no stable selector        | Flag `⚠️ Selector gap` + use placeholder          |

#### Placeholder format when selector not found

```typescript
// ⚠️ Selector gap: "Lưu lịch" button not found in frontend/src/features/schedule/
// Update data-testid after FE implementation
readonly saveButton: Locator = this.page.getByTestId('schedule-save-btn');
```

**Rule**: Never skip this step. A Page Object with unverified selectors will fail silently at runtime.

### 4. Wait & Synchronization

Playwright's auto-waiting handles most cases. Additional strategies:

- `waitForLoadState('networkidle')` for page loads
- `waitForResponse()` for API-dependent UI
- `expect().toBeVisible()` for dynamic elements
- Never use hard-coded `waitForTimeout()` in production tests

## Implementation Patterns

### Pattern 1: Base Page Object

```typescript
// pages/base.page.ts
import { Page, Locator, expect } from "@playwright/test";

export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // --- Navigation ---
  async navigate(path: string): Promise<void> {
    await this.page.goto(path);
    await this.page.waitForLoadState("networkidle");
  }

  // --- Common Actions ---
  async clickAndWaitForNavigation(locator: Locator): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState("networkidle"),
      locator.click(),
    ]);
  }

  async fillField(locator: Locator, value: string): Promise<void> {
    await locator.clear();
    await locator.fill(value);
  }

  // --- Common Assertions ---
  async expectToastMessage(message: string): Promise<void> {
    const toast = this.page.getByRole("alert");
    await expect(toast).toContainText(message);
  }

  async expectUrl(pathOrPattern: string | RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pathOrPattern);
  }

  async expectPageTitle(title: string): Promise<void> {
    await expect(this.page).toHaveTitle(title);
  }

  // --- Screenshot ---
  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `reports/screenshots/${name}.png` });
  }
}
```

### Pattern 2: Concrete Page Object

```typescript
// pages/login.page.ts
import { Page, Locator, expect } from "@playwright/test";
import { BasePage } from "./base.page";

export class LoginPage extends BasePage {
  // --- Locators (using data-testid) ---
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly forgotPasswordLink: Locator;
  readonly rememberMeCheckbox: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.getByTestId("login-email");
    this.passwordInput = page.getByTestId("login-password");
    this.loginButton = page.getByTestId("login-submit");
    this.errorMessage = page.getByTestId("login-error");
    this.forgotPasswordLink = page.getByRole("link", {
      name: "Forgot password",
    });
    this.rememberMeCheckbox = page.getByLabel("Remember me");
  }

  // --- Actions ---
  async goto(): Promise<void> {
    await this.navigate("/login");
  }

  async login(email: string, password: string): Promise<void> {
    await this.fillField(this.emailInput, email);
    await this.fillField(this.passwordInput, password);
    await this.loginButton.click();
  }

  async loginAndExpectDashboard(
    email: string,
    password: string,
  ): Promise<void> {
    await this.login(email, password);
    await this.expectUrl(/\/dashboard/);
  }

  async loginAndExpectError(email: string, password: string): Promise<void> {
    await this.login(email, password);
    await expect(this.errorMessage).toBeVisible();
  }

  // --- Assertions ---
  async expectErrorMessage(message: string): Promise<void> {
    await expect(this.errorMessage).toHaveText(message);
  }

  async expectEmailValidationError(): Promise<void> {
    const validationMsg = this.page.getByTestId("email-validation-error");
    await expect(validationMsg).toBeVisible();
  }
}
```

### Pattern 3: Reusable Component Object

```typescript
// pages/components/navbar.component.ts
import { Page, Locator, expect } from "@playwright/test";

export class NavbarComponent {
  readonly page: Page;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;
  readonly notificationBell: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.userMenu = page.getByTestId("navbar-user-menu");
    this.logoutButton = page.getByTestId("navbar-logout");
    this.notificationBell = page.getByTestId("navbar-notifications");
    this.searchInput = page.getByTestId("navbar-search");
  }

  async openUserMenu(): Promise<void> {
    await this.userMenu.click();
  }

  async logout(): Promise<void> {
    await this.openUserMenu();
    await this.logoutButton.click();
  }

  async search(query: string): Promise<void> {
    await this.searchInput.fill(query);
    await this.searchInput.press("Enter");
  }

  async expectUserName(name: string): Promise<void> {
    await expect(this.userMenu).toContainText(name);
  }
}

// pages/components/table.component.ts
import { Page, Locator, expect } from "@playwright/test";

export class TableComponent {
  readonly page: Page;
  readonly container: Locator;
  readonly rows: Locator;
  readonly emptyState: Locator;
  readonly pagination: Locator;

  constructor(page: Page, testId: string) {
    this.page = page;
    this.container = page.getByTestId(testId);
    this.rows = this.container.locator("tbody tr");
    this.emptyState = this.container.getByTestId("table-empty");
    this.pagination = this.container.getByTestId("table-pagination");
  }

  async getRowCount(): Promise<number> {
    return await this.rows.count();
  }

  async clickRow(index: number): Promise<void> {
    await this.rows.nth(index).click();
  }

  async expectRowCount(count: number): Promise<void> {
    await expect(this.rows).toHaveCount(count);
  }

  async expectCellText(row: number, col: number, text: string): Promise<void> {
    const cell = this.rows.nth(row).locator("td").nth(col);
    await expect(cell).toHaveText(text);
  }

  async expectEmpty(): Promise<void> {
    await expect(this.emptyState).toBeVisible();
  }

  async goToPage(pageNum: number): Promise<void> {
    await this.pagination.getByText(String(pageNum)).click();
  }
}
```

### Pattern 4: Custom Fixtures (Dependency Injection)

```typescript
// fixtures/base.fixture.ts
import { test as base } from "@playwright/test";
import { LoginPage } from "../pages/login.page";
import { DashboardPage } from "../pages/dashboard.page";
import { UserProfilePage } from "../pages/user-profile.page";
import { NavbarComponent } from "../pages/components/navbar.component";

// Declare fixture types
type PageFixtures = {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  userProfilePage: UserProfilePage;
  navbar: NavbarComponent;
};

// Extend base test with page objects
export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },
  userProfilePage: async ({ page }, use) => {
    await use(new UserProfilePage(page));
  },
  navbar: async ({ page }, use) => {
    await use(new NavbarComponent(page));
  },
});

export { expect } from "@playwright/test";

// fixtures/auth.fixture.ts
import { test as base } from "./base.fixture";
import path from "path";

const STORAGE_STATE = path.resolve("e2e/.auth/user.json");

// Setup: save authenticated state
export const setup = base.extend({
  // Run once to create auth state
  storageState: async ({ page }, use) => {
    const loginPage = new (await import("../pages/login.page")).LoginPage(page);
    await loginPage.goto();
    await loginPage.login(
      process.env.TEST_USER_EMAIL!,
      process.env.TEST_USER_PASSWORD!,
    );
    await page.waitForURL(/\/dashboard/);
    await page.context().storageState({ path: STORAGE_STATE });
    await use(STORAGE_STATE);
  },
});

// Reuse authenticated state in tests
export const authenticatedTest = base.extend({
  storageState: STORAGE_STATE,
});
```

### Pattern 5: Test Specs (Using Fixtures)

```typescript
// tests/auth/login.spec.ts
import { test, expect } from "../../fixtures/base.fixture";
import { users } from "../../data/test-data";

test.describe("Login", () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test("should login successfully with valid credentials", async ({
    loginPage,
  }) => {
    await loginPage.loginAndExpectDashboard(
      users.valid.email,
      users.valid.password,
    );
  });

  test("should show error with invalid password", async ({ loginPage }) => {
    await loginPage.loginAndExpectError(users.valid.email, "wrongpassword");
    await loginPage.expectErrorMessage("Invalid email or password");
  });

  test("should show validation error for empty email", async ({
    loginPage,
  }) => {
    await loginPage.login("", users.valid.password);
    await loginPage.expectEmailValidationError();
  });

  test("should redirect to requested page after login", async ({
    loginPage,
    page,
  }) => {
    await page.goto("/profile");
    // Expect redirect to login
    await loginPage.expectUrl(/\/login/);
    await loginPage.loginAndExpectDashboard(
      users.valid.email,
      users.valid.password,
    );
  });
});

// tests/auth/logout.spec.ts
import { authenticatedTest as test, expect } from "../../fixtures/auth.fixture";

test.describe("Logout", () => {
  test("should logout and redirect to login page", async ({
    dashboardPage,
    navbar,
    page,
  }) => {
    await dashboardPage.goto();
    await navbar.logout();
    await expect(page).toHaveURL(/\/login/);
  });
});
```

### Pattern 6: Test Data Management

```typescript
// data/test-data.ts
export const users = {
  valid: {
    email: process.env.TEST_USER_EMAIL || "test@example.com",
    password: process.env.TEST_USER_PASSWORD || "Test@12345",
    name: "Test User",
  },
  admin: {
    email: process.env.TEST_ADMIN_EMAIL || "admin@example.com",
    password: process.env.TEST_ADMIN_PASSWORD || "Admin@12345",
    name: "Admin User",
  },
  invalid: {
    email: "notexist@example.com",
    password: "wrongpass",
  },
} as const;

// data/environments.ts
import dotenv from "dotenv";

dotenv.config({ path: `.env.${process.env.TEST_ENV || "local"}` });

type Environment = {
  baseURL: string;
  apiURL: string;
};

function requireEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required env variable: ${key}`);
  }
  return value;
}

export const env: Environment = {
  baseURL: requireEnv("BASE_URL"),
  apiURL: requireEnv("API_URL"),
};

// .env.local (example, gitignored)
// BASE_URL=http://localhost:3000
// API_URL=http://localhost:8000/api/v1

// .env.staging
// BASE_URL=https://staging.example.com
// API_URL=https://staging-api.example.com/api/v1
```

### Pattern 7: API Helper (Setup/Teardown)

Env var (`TOKEN_PM`, `TOKEN_HR`, …) chứa toàn bộ Zustand auth-store JSON — cùng value được inject vào localStorage.

```typescript
// utils/api-helper.ts
import { APIRequestContext, request } from "@playwright/test";

export class ApiHelper {
  private context: APIRequestContext;

  constructor(context: APIRequestContext) {
    this.context = context;
  }

  // token: raw JWT string
  static async create(token: string): Promise<ApiHelper> {
    const baseURL = process.env["BASE_URL_API"] || "http://localhost:8000";
    const ctx = await request.newContext({
      baseURL,
      extraHTTPHeaders: { Authorization: `Bearer ${token}` },
    });
    return new ApiHelper(ctx);
  }

  async dispose(): Promise<void> {
    await this.context.dispose();
  }
}
```

### Pattern 8: Download & File Upload Handling

```typescript
// utils/file-helper.ts
import { Page, expect } from "@playwright/test";
import path from "path";
import fs from "fs";

export class FileHelper {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async downloadFile(triggerLocator: any): Promise<string> {
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      triggerLocator.click(),
    ]);
    const filePath = path.join(
      "reports/downloads",
      download.suggestedFilename(),
    );
    await download.saveAs(filePath);
    return filePath;
  }

  async uploadFile(inputLocator: any, filePath: string): Promise<void> {
    await inputLocator.setInputFiles(filePath);
  }

  async expectFileDownloaded(filePath: string): Promise<void> {
    expect(fs.existsSync(filePath)).toBeTruthy();
  }
}
```

### Pattern 9: Playwright Configuration

```typescript
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";
import { env } from "./e2e/data/environments";

export default defineConfig({
  testDir: "./e2e/tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ["html", { outputFolder: "e2e/reports/html" }],
    ["json", { outputFile: "e2e/reports/results.json" }],
    ["list"],
  ],
  use: {
    baseURL: env.baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
  },

  projects: [
    // Auth setup
    {
      name: "setup",
      testMatch: /.*\.setup\.ts/,
    },
    // Desktop browsers
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      dependencies: ["setup"],
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
      dependencies: ["setup"],
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      dependencies: ["setup"],
    },
    // Mobile
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 5"] },
      dependencies: ["setup"],
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 13"] },
      dependencies: ["setup"],
    },
  ],
});
```

## Testing

```typescript
// Example: Complete E2E test with setup/teardown via API
import { test, expect } from "../../fixtures/base.fixture";
import { ApiHelper } from "../../utils/api-helper";
import { env } from "../../data/environments";

let api: ApiHelper;
let createdUserId: string;

test.describe("User Profile Management", () => {
  test.beforeAll(async () => {
    api = await ApiHelper.create(env.apiURL);
    createdUserId = await api.createUser({
      email: "e2e-test@example.com",
      password: "Test@12345",
      name: "E2E User",
    });
  });

  test.afterAll(async () => {
    await api.deleteUser(createdUserId);
    await api.cleanup();
  });

  test("should update user profile name", async ({ userProfilePage, page }) => {
    await userProfilePage.goto();
    await userProfilePage.updateName("New Name");
    await userProfilePage.expectToastMessage("Profile updated");
    // Verify persistence
    await page.reload();
    await userProfilePage.expectName("New Name");
  });
});
```

## Best Practices

1. **Stable Selectors**: Always prefer `data-testid` over CSS/XPath
2. **No Hard Waits**: Use Playwright's auto-waiting and `expect` assertions
3. **Page Object per Page**: One class per page, one file per class
4. **Component Objects**: Extract repeated UI patterns (modals, tables, navbars)
5. **Fixtures for DI**: Use Playwright fixtures to inject page objects into tests
6. **API for Setup/Teardown**: Create test data via API, not through UI
7. **Isolated Tests**: Each test must be independent, no shared mutable state
8. **Environment Config**: Externalize URLs and credentials via env variables
9. **CI-Ready**: Configure retries, parallel execution, and failure artifacts
10. **Meaningful Reports**: Enable HTML reports, screenshots on failure, trace on retry

## Common Pitfalls

- **Flaky Selectors**: Using auto-generated class names or dynamic IDs
- **Test Coupling**: Tests depending on execution order or shared state
- **Hard-coded Waits**: Using `page.waitForTimeout(3000)` instead of proper waits
- **UI-based Setup**: Creating test data through the UI instead of API calls
- **God Page Object**: One huge Page Object for the entire app instead of per-page
- **No Base Page**: Duplicating common methods across all Page Objects
- **Ignoring Components**: Not extracting shared components (navbar, sidebar, modals)
- **Missing Assertions**: Tests that navigate but never assert outcomes
- **No Cleanup**: Test data accumulating across runs
- **Secrets in Code**: All sensitive information must be retrieved from the .env file.
- **Intervention**: All Data Setup data must be generated via the API; do not directly access the database unless specifically requested.
- **MissingStep**: All expected steps must be fully listed. Any steps that cannot be executed must still be shown in the test file with comment reason "Why it cannot be executed".
- **Hardcoding Locators in Test Files**: Locators must never be defined or hardcoded directly within a `test.spec.ts` file. All locators must be initialized within a **Page Object Class** or managed through dedicated **locator-getter functions**.

- **Why?** This centralizes UI references. If a UI component changes, you only need to update the Page Object, not dozens of test files.

- **Direct DOM Interaction in Specs**: In a `test.spec.ts` file, you are strictly prohibited from "searching" for elements manually (e.g., avoiding the direct use of `page.locator()` or `page.getBy...()`). Instead, you must:

- Utilize pre-defined locators exposed by the **Page Class**.
- Invoke Page Class functions that return a locator based on a provided parameter (e.g., `page.getItemByName('Apple')`).
- **Why?** This maintains a strict separation between test logic and UI structure.

- **Inline API Calls in Specs**: In a `test.spec.ts` file, you are strictly prohibited from declaring raw API calls (e.g., `request.get/post/patch/delete`, `fetch`, or `request.newContext` with custom headers) directly inside `test()`, `beforeAll`, `beforeEach`, `afterAll`, or `afterEach` blocks. Instead, you must:

- Add the call as a **method of the `ApiHelper` class** in `utils/api-helper.ts` when the call belongs to a sequence sharing one token (e.g., `lookupEmployeeIdByCode` → `createRedCard` → `approveRedCard`).
- Add the call as a **standalone exported function** in `utils/api-helper.ts` when the call is a one-shot setup/teardown using Playwright's `request` fixture directly (e.g., `reactivateEmployee`).
- Import the helper in the spec and invoke it — never inline the HTTP details.
- **Why?** Centralizing API contracts in one file means endpoint changes (URL, payload shape, auth header) require one edit, not a scan across dozens of spec files. Also prevents silently bypassing the project's `BASE_URL_API` / token conventions.

- **Lack of Clear Step Structure**: Test files must not be written as a continuous "wall of code." Every `test.spec.ts` file is required to be divided into clear, distinct steps that map directly to the steps described in the **Functional Test Case**.

- You must use the `test.step('Step Description', async () => { ... })` syntax to wrap your logic.
- **Why?** This improves report readability in Playwright HTML reports and makes it significantly easier to identify exactly where a test fails during the execution flow.

- **Output**: The content must be generated in the folder test/automation.
- **Precondition**: Preconditions will be handled in globalSetup. Except for behaviors like navigate....

## Project-Specific Conventions (adapt to your project)

> Cây thư mục dưới đây là **ví dụ tham chiếu** từ một project mẫu. Thay bằng infrastructure thật của project bạn (page objects, fixtures, helpers…).

### Existing infrastructure (do not recreate)

```text
test/automation/
├── pages/base.page.ts            — BasePage class
├── pages/red-card-list.page.ts   — example of complete POM
├── fixtures/base.fixture.ts      — base fixture (extend this)
├── utils/auth-helper.ts          — injectAuthStore(), loginAndNavigate()
├── utils/api-helper.ts           — ApiHelper with token-based auth
├── utils/token-helper.ts         — genTokenForUser(), saveTokenToEnv(), resolveOrGenToken()
├── utils/date-helper.ts          — formatDate(), addDays(), addMonths(), addMonthsTo(), getMonthRange()
├── data/test-accounts.ts         — TOKENS (per role), EMPLOYEES, BASE_URL_UI
└── playwright.config.ts          — workers:1, sequential, HTML+JSON reporter
```

Always **extend** existing files rather than recreating them.

### Hard Rules — Spec File Boundaries

These are **non-negotiable**. Any generated spec that violates them is rejected.

#### Rule 1 — No locators in spec

`page.getByTestId()`, `page.getByText()`, `page.locator()`, and any Playwright DOM query are **FORBIDDEN** directly in spec files — including inside `test.step()`, `beforeAll`, and `afterAll`.

```typescript
// ❌ NEVER in spec — locator lookup inline
await actor.page.getByTestId("hexr-unified-row").first().click();
await expect
  .soft(emp.page.getByTestId("hexr-unified-status-badge").first())
  .toContainText("...");
await emp.page.getByText("Success message", { exact: false }).toBeVisible();

// ✅ CORRECT — use page object method or locator property
await actor.listPage.clickFirstRow();
await expect.soft(emp.listPage.firstStatusBadge).toContainText("...");
await expect.soft(emp.schedulePage.successToast).toBeVisible();
```

Every locator must be:

- Declared as a `readonly` property in the Page Object constructor, **or**
- Returned by a named method on the Page Object (e.g., `getRowByName(name)`)

#### Rule 2 — Pages and db must come from fixtures

**FORBIDDEN** — instantiating page objects or DBHelper directly in spec:

```typescript
// ❌ NEVER in spec
const listPage = new SpecialRequestListPage(page);
const db = new DBHelper();
await db.connect();
```

**Two patterns depending on actor count — choose the right one:**

##### Pattern A — Single actor (one role/account throughout the test)

Use fixture-injected page objects bound to the default `page` (one shared context — efficient, no extra browser).
Add new page types as named fixture fields in `fixtures/base.fixture.ts`.

```typescript
// ✅ Single-actor test — pages come from fixture parameters directly
test("TC_E2E_XX — Employee views red card list", async ({
  redCardListPage,
  employeeEditPage,
  db,
}) => {
  const empId = await db.findEmployeeWithAssignUnder100();
  await redCardListPage.goto();
  await expect.soft(redCardListPage.container).toBeVisible();
});
```

##### Pattern B — Multi-actor (test switches between different roles)

Use `getActor(token)` — each distinct token gets its own `BrowserContext` with all page objects pre-attached.
Calling `getActor()` with the **same token twice** returns the **cached context** — no duplicate browsers created.

```typescript
// ✅ Multi-actor test — each role gets its own context via getActor()
test("TC_E2E_39 — Full approval flow", async ({ getActor, db }) => {
  const emp = await getActor(empToken); // BrowserContext for employee
  const pm = await getActor(pmToken); // BrowserContext for PM
  const hr = await getActor(TOKENS.hr); // BrowserContext for HR

  await emp.listPage.goto();
  await emp.formPage.submit();

  await pm.listPage.goto(); // different context, different session
  await pm.detailPage.approveWithQuota(2);

  await emp.listPage.goto(); // reuses employee's cached context — no new browser
  await expect
    .soft(emp.listPage.firstStatusBadge)
    .toContainText("Đã được duyệt");
});
```

`ActorHandle` shape (from `fixtures/base.fixture.ts`):

```typescript
type ActorHandle = {
  page: Page;
  listPage: SpecialRequestListPage;
  formPage: SpecialRequestFormPage;
  detailPage: SpecialRequestDetailPage;
  schedulePage: SpecialRequestSchedulePage;
};
```

When a new screen is needed for multi-actor tests, add the Page Object to `ActorHandle` in `fixtures/base.fixture.ts`.
All contexts are disposed automatically after the test — no manual cleanup needed.

**Decision rule:**

| Scenario                                       | Pattern                                                  |
| ---------------------------------------------- | -------------------------------------------------------- |
| All steps use the same account                 | **A** — fixture-injected pages                           |
| Steps switch between different roles           | **B** — `getActor(token)`                                |
| Mix: some steps single-actor, then multi-actor | **B** — `getActor()` for all actors, including the first |

#### Rule 3 — No inline helper logic in spec

Any multi-line utility logic is **FORBIDDEN** inline in spec body. This includes, but is not limited to:

- Token resolution / generation → `utils/token-helper.ts`
- Date construction / formatting → `utils/date-helper.ts`
- Repeated setup patterns → extract to a named function in the appropriate util file

```typescript
// ❌ NEVER — inline token resolution in spec
const hrAccessToken = extractAccessToken(TOKENS.hr);
empToken = await genTokenForUser(employeeUserId, BASE_URL_API, hrAccessToken);
saveTokenToEnv(envKey, empToken);
process.env[envKey] = empToken;

// ✅ CORRECT — call a helper from utils/token-helper.ts
empToken = await resolveOrGenToken({
  userId: employeeUserId,
  envKey,
  role: "employee",
});

// ❌ NEVER — inline date math in spec
const now = new Date();
const startMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  .toISOString()
  .slice(0, 7);
const endMonth = new Date(now.getFullYear(), now.getMonth() + 3, 1)
  .toISOString()
  .slice(0, 7);

// ✅ CORRECT — call a helper from utils/date-helper.ts
const { startMonth, endMonth } = getMonthRange();
```

If the needed helper does not exist yet, **add it to the appropriate util file first**, then import and call from the spec.

### Pattern 10: Per-Group Data Setup (beforeAll in spec file)

Each spec group owns its own data setup and cleanup via `beforeAll` / `afterAll`.
Do NOT put new test data into `globalSetup` — only truly shared, read-only fixtures belong there.

```typescript
// tests/g1-config/tc-e2e-01-02.spec.ts
import { test, expect } from "../../fixtures/base.fixture";
import { injectAuthStore } from "../../utils/auth-helper";
import { ApiHelper } from "../../utils/api-helper";
import { TOKENS, EMPLOYEES } from "../../data/test-accounts";

let hrApi: ApiHelper;

test.describe("G1 — TC_E2E_01 & TC_E2E_02", () => {
  test.beforeAll(async () => {
    hrApi = await ApiHelper.create(ApiHelper.extractToken(TOKENS.hr));
    // seed any data needed for this group — call a method defined on ApiHelper
    // (see utils/api-helper.ts for available methods; add a new method there
    // instead of inlining the HTTP call here).
    const empId = await hrApi.lookupEmployeeIdByCode(EMPLOYEES.EMP_06.code);
    // ... further setup via hrApi methods
  });

  test.afterAll(async () => {
    // cleanup: restore state via hrApi methods
    await hrApi.dispose();
  });

  test("TC_E2E_01 — ...", async ({ page }) => {
    await injectAuthStore(page.context(), TOKENS.hr);
    // ... test steps
  });
});
```

### Pattern 11: Multi-Role / Multi-Context Tests

Tests with multiple actors use the `getActor(token)` fixture from `fixtures/base.fixture.ts`.
Each token gets its own `BrowserContext` (created lazily on first call) with all page objects pre-attached.
Contexts are disposed automatically when the test ends — **no manual `close()` needed**.

```typescript
import { test, expect } from "../../fixtures/base.fixture";
import { TOKENS } from "../../data/test-accounts";
import { resolveOrGenToken } from "../../utils/token-helper";

test.describe("TC_E2E_39 — Full approval flow", () => {
  let empToken: string;
  let requestId: number | undefined;

  test.beforeAll(async ({ db }) => {
    // DB access only through the `db` fixture — never new DBHelper() in spec
    const employeeUserId = await db.findEmployeeWithAssignUnder100();
    empToken = await resolveOrGenToken({
      userId: employeeUserId,
      role: "employee",
    });
  });

  test.afterAll(async ({ db }) => {
    if (requestId !== undefined) await db.teardownSpecialRequest(requestId);
  });

  test("TC_E2E_39 — ...", async ({ getActor, db }) => {
    // Each call to getActor() returns an ActorHandle with page objects attached.
    // The same token always returns the same cached context — no duplicate browsers.
    const emp = await getActor(empToken);
    const pm = await getActor(TOKENS.pm);
    const hr = await getActor(TOKENS.hr);

    await test.step("Step 1 — Employee navigates to list", async () => {
      await emp.listPage.goto();
      await expect.soft(emp.listPage.container).toBeVisible();
    });

    await test.step("Step 2 — Employee creates request", async () => {
      await emp.listPage.newRequestBtn.click();
      await emp.formPage.selectTypeMonthly();
      await emp.formPage.fillReason("Lý do hybrid");
      await emp.formPage.submit();
      await emp.page.waitForLoadState("networkidle");
      // Capture IDs from DB — always via db fixture
      requestId = await db.findLatestRequestByUser(employeeUserId);
    });

    await test.step("Step 3 — PM approves", async () => {
      await pm.listPage.goto();
      await pm.listPage.clickFirstRow();
      await pm.detailPage.approveWithQuota(2);
      await pm.page.waitForLoadState("networkidle");
    });

    await test.step("Step 4 — HR approves", async () => {
      await hr.listPage.goto();
      await hr.listPage.clickTab("pending_hr");
      await hr.listPage.clickFirstRow();
      await hr.detailPage.approveWithQuota(2);
    });

    // Assertions use page object locator properties — never page.getByTestId() in spec
    await test.step("Step 5 — Employee sees APPROVED status", async () => {
      await emp.listPage.goto();
      await expect
        .soft(emp.listPage.firstStatusBadge)
        .toContainText("Đã được duyệt");
    });
  });
});
```

**Rules:**

- **`getActor(token)`** is the only way to obtain a browser context + page objects in multi-actor tests
- Never call `browser.newContext()` or `new XxxPage(page)` directly in spec
- Never call `page.getByTestId()` / `page.getByText()` / `page.locator()` directly in spec — use page object properties/methods
- All DB queries go through the `db` fixture parameter — never `new DBHelper()`
- Contexts are automatically disposed by the fixture — no `try/finally` needed

### Skipping blocked TCs

If a TC is marked `🚫 Blocked` in `E2E_testcases.md` (e.g., dependent US not yet implemented):

```typescript
test.skip("TC_E2E_14 — Blocked: US-3.3 not yet implemented", async () => {
  // Steps documented here for future implementation
});
```
