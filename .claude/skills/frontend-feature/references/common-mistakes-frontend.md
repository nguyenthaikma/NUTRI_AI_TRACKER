# Common Mistakes to Avoid — Frontend

Single source of truth for frontend mistake patterns. Backend mistakes: `.claude/skills/api-layer/references/common-mistakes-backend.md`

---

## Frontend

### Architecture & Components

- **Component hidden when API returns error (e.g., 404)** — when spec says "component still shows with fallback data on error", the parent MUST check `isError` from TanStack Query and render the component with fallback props (e.g., `EMPTY_MILESTONES`). `{data && <Component>}` hides the component entirely on error — use `{(data || isError) && <Component fallbackProps>}` instead
- **API response field in types but never consumed in component** — when BE returns a field (e.g., `isHighlighted`) for role-based behavior, the FE component MUST read and apply it. Add visual differentiation (ring, bold, border) for highlighted vs non-highlighted states. Always cross-check: every field in `types.ts` must be used somewhere in component rendering
- **MSW handlers missing error scenarios** — every MSW handler set MUST include error cases that match spec ACs (404 not found, 403 forbidden, etc.). Export both happy-path handlers AND error handlers so tests can use `server.use(errorHandler)` to test error states
- **MSW auto-started in dev mode intercepting API calls** — MSW MUST NOT be auto-started in `main.tsx` for development. MSW intercepts all `fetch()` calls at the network level — if enabled in dev, the real backend never receives requests, and bugs are masked. MSW is for Vitest tests only (via `src/test/setup.ts` + `server.ts`). If temporarily needed for debugging, never commit the change
- **Server data in Zustand** — use TanStack Query for all API data
- **Raw `fetch()` calls** — use `apiClient` from `@/config/apiClient`
- **Hardcoded `/api/v1` prefix in `apiClient` path argument** — `API_BASE_URL` already contains `/api/v1` (`http://localhost:8000/api/v1`). Passing `apiClient('/api/v1/timesheets')` doubles the prefix → actual request hits `/api/v1/api/v1/timesheets`. ALWAYS pass only the suffix: `apiClient('/timesheets')`. Before writing any new service file, grep an existing one (e.g., `employeesApi.ts`) to confirm the convention. NEVER copy the full URL from API spec docs directly into the path argument. (BUG history: US-8.7 `timesheetsApi.ts` copied `/api/v1/admin/timesheets` from spec → double prefix bug undetected until runtime)
- **`useMemo` / `useCallback` / `React.memo`** — React Compiler handles memoization
- **Native `<button>` instead of `<Button>` component** — use `<Button>` with design system variants (`brand`, `brand-outline`, `outline`, etc.). Exceptions: pagination controls, sidebar nav items, ErrorBoundary fallback. Toggle buttons, filter chips, and inline action buttons are NOT exceptions — use `<Button variant="outline">` or `<Button variant="ghost">` with conditional `className` override for state-based styling
- **Native `<select>` instead of `CustomSelect` component** — use `CustomSelect` from `@/components/ui/custom-select` for ALL dropdowns (both filter dropdowns AND form selects). Native `<select>` popup is OS-native and cannot be styled — it looks inconsistent across browsers. For React Hook Form integration, wrap `CustomSelect` with `Controller` instead of `register`. Pattern: `<Controller name="field" control={control} render={({ field }) => <CustomSelect value={field.value} onChange={field.onChange} options={...} />} />`. The old `Select` component (`@/components/ui/select`) is deprecated — do not use for new code
- **Role-conditional rendering covering only one role when spec defines multiple** — when spec §3 Actors lists N roles with DIFFERENT UI per role (e.g., HR Admin sees 2 dropdowns, PM sees 1, TM sees combined), the code MUST have N conditional branches — one per role. `if (isHrAdmin) { ... }` with no `else if (isPM)` / `else if (isTM)` means N-1 roles have NO UI. After implementing, count the number of role branches and compare against spec actor count
- **`<Input type="number">` for FK fields** — use `<Select>` with lookup API
- **Components > 200 lines** — extract child components
- **Page-specific components in shared `components/`** — keep in feature module
- **`alert()` for notifications** — use `toast.success()` / `toast.error()` from `sonner`
- **`isAuthenticated()` not checking token expiry** — `isAuthenticated()` in auth store MUST decode the JWT payload and check `exp * 1000 > Date.now()`. Checking only `accessToken !== null` allows expired tokens to pass as "authenticated", causing 401s on every API call until user manually logs out
- **`Suspense fallback={null}`** — lazy-loaded pages wrapped in `<Suspense>` MUST use a visible fallback (e.g., `<PageLoader />` spinner), not `null`. `null` causes a blank flash during chunk loading, which looks like a broken page
- **Global query error not showing toast** — `queryClient` global `onError` handler MUST call `toast.error()` (from `sonner`), not `console.error()`. Users never see console — errors must be visible in the UI
- **ErrorBoundary only at root** — wrap `<AppLayout>` (or individual feature routes) with `<ErrorBoundary>` so a crash in one page doesn't take down the entire app. Root-level ErrorBoundary alone forces a full-page error screen for any component crash
- **Component receiving dynamic data without `key` prop** — when a component (form, detail card, editor) is rendered with data that changes based on user selection (e.g., selected member in a list), it MUST have `key={selectedItem.id}`. Without `key`, React reuses the same component instance → internal state (form values, local state) leaks from the previous item. This is especially critical for `useForm()` components where `defaultValues` only apply on mount
- **`form.watch()` not triggering re-render with React Compiler** — React Compiler auto-memoizes components. `form.watch('field')` subscribes to RHF's internal store but doesn't create a new prop reference when the value changes → memoized child component skips re-render → conditional UI (e.g., show reason field when "fail" selected) stays stale. Fix: use `useWatch({ control: form.control, name: 'field' })` from `react-hook-form` instead of `form.watch()` — `useWatch` triggers re-render by design and is compatible with React Compiler
- **Interactive-looking element without handler (`cursor-pointer` + `underline` on `<span>`)** — when rendering a clickable element (file download, external link, action trigger), use the correct semantic HTML element with the correct handler: `<a href={url} target="_blank">` for downloads/links, `<button onClick={handler}>` for actions. NEVER use `<span className="cursor-pointer underline">` without an `onClick` — it looks interactive but does nothing. After writing any element with `cursor-pointer` or `underline` class, verify it has an `onClick` or `href`. (BUG history: US-4.4 evidence file rendered as styled `<span>` with no click handler → user can't download)
- **Action button visibility based on overall status instead of current user's state** — in multi-actor approval flows (multi-approver, multi-reviewer), action buttons (approve/reject) MUST check the CURRENT USER's own record status, not the overall entity status. Pattern: `const myApproval = item.approvals.find(a => a.reviewerId === user.id); const canReview = item.status === 'pending' && myApproval?.status === 'pending';`. Using `item.status === 'pending'` alone means: (1) actor who already reviewed still sees buttons, (2) actor with no approval row sees buttons. Both lead to API errors (BIZ_016_005, BIZ_016_006). This requires `reviewerId` in the API response approval data and `useAuthStore` in the component
- **Binary state rendering ignoring intermediate states in multi-actor flows** — when a record has multiple actors (approvers, reviewers), there are 3+ states: all-pending, partially-done, all-done. Conditions like `!isPending && <ResultSection>` or `isApproved && <MultiIndicator>` hide UI in the "partially-done" intermediate state. Always enumerate ALL possible state combinations from spec and verify each has correct UI. For multi-approver: `reviewedApprovals.length > 0` shows individual results; `item.approvals.length > 1` shows role-by-role indicator — both independent of overall status. (BUG history: US-4.4 PM approved + TM pending → PM saw no feedback of their own approval)

### TypeScript & Code Quality

- **`type` instead of `interface`** for object shapes
- **`enum` keyword** — `erasableSyntaxOnly` forbids it. Use `as const` objects
- **Unused variables/imports** — `noUnusedLocals` fails. Remove or prefix `_`
- **Unused parameters** — `noUnusedParameters` fails. Prefix with `_`
- **Missing path alias `@/`** — never use relative `../../`
- **`any` types** — use `unknown` if truly unknown
- **`^` prefix in package versions** — must pin exact

### Styling & Design System

- **Badge/pill stretching full-width in `flex-col` container** — `flex-col` defaults to `align-items: stretch`, so inline elements like badges (`rounded-full`, `px-4 py-1.5`) stretch to match the width of longer siblings (e.g., description text). Fix: add `self-start` or `w-fit` on the badge element. Compare: `flex-row` (items-center) does NOT have this problem — that's why the same badge may look correct in one layout but broken in another
- **Inline brand colors** — use `bg-brand`, `text-brand`, `border-brand` tokens. NEVER inline `rgb()` / hex
- **`rounded-[10px]` / `rounded-[14px]`** — use `rounded-btn` (10px) / `rounded-card` (14px)
- **Inline shadows** — use `shadow-brand` / `shadow-card` tokens
- **Inline SVGs** — use `lucide-react` icons. Check mapping: `.claude/skills/figma-to-code/references/figma-to-react-mapping.md` Section 8
- **`min-h-screen` inside AppLayout** — use `min-h-full` or `h-full`
- **Double border on nested containers** — only keep structural classes on wrapper
- **tailwind-merge custom classes** — register new custom classes in `src/lib/utils.ts` via `extendTailwindMerge`
- **Missing leading icons in form fields** — when Figma design shows icons inside input/select fields, implement them. Do NOT skip icons just because shadcn/ui `<Input>` doesn't have a built-in icon slot — wrap with a relative container + absolute-positioned icon

### i18n & Content

- **Hardcoded user-facing strings** — use `useTranslation()` always
- **Missing i18n keys in BOTH locales** — must add to `vi.json` AND `en.json`
- **Hardcoded locale-specific strings** — day abbreviations (`T2`, `Mon`), month names (`Tháng 3`), date formats MUST use i18n keys, not hardcoded constants. Use `t('common.weekdays.abbr.mon')` pattern, never `const DAYS = ['T2', 'T3', ...]`
- **Toast messages missing spec context** — i18n must match AC/spec wording exactly. Never simplify or omit qualifying information
- **i18n text contradicting business rules** — cross-check against spec UI Rules section
- **i18n key with wrong semantic for action** — `common.back` is for navigation ("Quay lại"), NOT for collapse/toggle actions ("Thu gọn"). When a button toggles content visibility (show more / show less), use a dedicated key like `common.showLess` or feature-specific key. Reusing navigation keys for non-navigation actions confuses translators and users

### Forms & Validation

- **`.refine()` on `z.enum()` for required** — use `z.enum([...], { message: 'key' })` instead
- **Missing `id` on `<form>` with external submit** — `form="my-form-id"` requires `id`, not just `data-testid`
- **Missing date format validation** — `z.string().min(1)` doesn't validate format. Add `.regex(/^\d{4}-\d{2}-\d{2}$/)`
- **Missing hint text from spec** — render hints specified in UI Rules as `<p className="text-xs text-muted-foreground">`
- **Mixing `form.register()` with controlled `value` on same input** — `form.register()` creates an uncontrolled binding via DOM ref. Adding a `value` prop makes it controlled. RHF writes the internal value to DOM, but the controlled `value` overwrites it → input gets stuck or clears. For `type="month"` inputs that need value transformation (YYYY-MM ↔ YYYY-MM-DD), use ONLY controlled mode: `<Controller>` or `form.watch()` + `form.setValue()` in `onChange` — do NOT combine with `register()`
- **Falsy check `!value` conflating empty string with null** — `!''` is `true` in JavaScript, same as `!null`. When a form field uses `null` to mean "no value" and `''` to mean "cleared by user", `!value` cannot distinguish them. Use explicit checks: `value === null || value === undefined` when null has semantic meaning (e.g., "no end date" checkbox)
- **`useEffect` resetting form with `form` in deps** — `form` from `useForm()` in useEffect deps causes form reset on every render (React Compiler may change reference). For conditionally-mounted dialogs, rely on `defaultValues` only — remove the useEffect. If reset is needed, use `item.id` as dep, not `form`
- **Nullable optional field with `.regex()` blocking form** — when a field is `nullable().optional()` (e.g., `contractStartDate`), empty string `''` passes `z.string()` but fails `.regex()`. Use `.regex(...).or(z.literal(''))` or `.transform(v => v || null)` BEFORE `.regex()` to handle empty-to-null conversion. Always test: `null` → pass, `undefined` → pass, `''` → pass (convert to null), `'invalid'` → fail, `'2026-01-15'` → pass
- **Missing "not future date" validation** — when spec says "không được là ngày trong tương lai", `.regex(/YYYY-MM-DD/)` alone is NOT enough. Add `.refine(v => !v || new Date(v) <= new Date(), { message: '...' })` after format validation. Check BOTH create and edit schemas for the same field
- **Submit button enabled when required fields are empty** — ALL forms with required fields MUST disable the submit button until validation passes. Use `useForm({ mode: 'onChange' })` so `isValid` updates in real-time. Pattern: `disabled={!isDirty || !isValid || isSubmitting}`. Do NOT rely solely on `isDirty` or `isSubmitting/isLoading` — `isDirty` only checks if any field changed, NOT if required fields are filled. The `isValid` check ensures Zod schema validation passes before enabling submit. Exception: approve/confirm buttons where all fields are optional (e.g., optional note field)
- **Inconsistent UI treatment between Create and Edit forms** — same field MUST use the same input type in both forms (e.g., don't use `<Input type="number">` in Create but `<Select>` in Edit for the same field). When implementing Edit form, cross-check Create form for consistency
- **Missing "no end date" / "unlimited" checkbox for nullable date fields** — when spec says a date field can be null (meaning "no limit"), provide a checkbox to explicitly set null. Without it, the user has no way to clear the field back to null once a date is entered
- **Temporal scope function ignoring endMonth** — when computing whether a date-range record (e.g., repeating anchor with startMonth..endMonth) is past/current/future, MUST consider BOTH bounds: if `endMonth` is null (no end), the record is still active even if `startMonth` is past. Only mark as `past` when `endMonth < currentMonth`
- **Form panel replacing sibling content instead of showing alongside** — when Figma shows a 2-column layout (list on left, form on right), the form MUST appear as a sibling, NOT replace the list. Check Figma node hierarchy: if list and form are siblings under a flex container, use `flex-row` layout with both always rendered
- **Calendar only highlighting specific-mode items, missing repeating-generated dates** — when a calendar shows existing anchor days, it MUST include dates generated from repeating rules (expand weekday × month range into concrete dates). Without this, users can create conflicting entries. Use a utility function to generate dates from repeating rules for the visible month
- **Missing schema unit tests** — every Zod schema (`createXxxSchema`, `editXxxSchema`) MUST have a dedicated `.test.ts` covering: required fields empty → fail, nullable/optional fields as null/undefined/'' → pass, format validation → fail on bad input, boundary values (min/max), transform outputs. Missing schema tests means validation bugs (like nullable date regex) go undetected

### Figma Design Compliance

- **Proceeding with implementation when Figma is inaccessible** — when Figma MCP is rate-limited or unavailable, **DO NOT guess**. Fallback order:
  1. **Try Figma REST API** (images endpoint for PNG screenshot + nodes endpoint for layout data):
     - Screenshot: `GET /v1/images/{file_key}?ids={node_id}&format=png&scale=1` with `X-Figma-Token`
     - Node tree: `GET /v1/files/{file_key}/nodes?ids={node_id}&depth=4` with `X-Figma-Token`
     - Token: `FIGMA_API_KEY` from `.env`. File key + node IDs: from spec §10 UI Rules table (convert `-` in URL to `:` in API)
     - If token expired → update `.env` with fresh token (Personal Access Token from Figma → Settings → Personal access tokens)
  2. **If REST API also fails** (token expired, network error) → STOP. Report blocker. Ask reviewer to provide exact values (title, placeholder, button label, button color, button positions). Do NOT proceed with guesses.

  Do NOT guess UI copy text (form title, placeholder text, button labels) or button colors/layout from spec text or codebase patterns. Spec §10 UI Rules describes behavior and rules, NOT exact visual copy. Guessed text is always wrong and causes rework.
  (BUG history: US-6.1-FE Round 1 — Figma MCP rate-limited → agent guessed "Cấp Red Card" / "Tìm kiếm theo tên hoặc mã nhân viên" / variant="brand" amber button → all wrong → rework_major × 2; correct values were "Tạo mới Red Card" / "Tìm theo tên hoặc mã NV..." / red button / both buttons right-aligned)

- **Reusing shared components without checking Figma** — when Figma design shows a component (stepper, card, badge) that LOOKS similar to an existing shared component but differs in structure/style, do NOT blindly reuse the shared component. ALWAYS compare Figma node tree against the shared component's rendered output. If they differ (e.g., pill-style stepper vs circle+line stepper), create a feature-scoped component instead
- **Placing elements in wrong container** — ALWAYS check the Figma node hierarchy to determine which elements are siblings vs parent-child. E.g., if Figma shows StepBar OUTSIDE the sticky header (as sibling of content), do NOT place it INSIDE the sticky header. The Figma tree structure = the DOM nesting structure
- **Button placement mismatch vs Figma** — buttons MUST be in the exact location shown in Figma design. Check: order (left/right), variant (outline/filled/ghost), icons, and container (which section they belong to)
- **Figma icon mismatch** — use EXACTLY the icons from Figma, not assumptions. **NEVER guess icons from Figma vector dimensions** (e.g., `Vector 13x16`) — export the icon's parent node as PNG (`GET /v1/images/{file_key}?ids={node_id}&format=png`) and view the image. If still uncertain, ASK the user. Vector dimensions are ambiguous and AI has guessed wrong repeatedly (CalendarDays → ClipboardList → CalendarDays → ShieldCheck for the same icon)
- **Missing Figma structural elements** — when Figma shows section headings, dividers, card wrappers, or back links that aren't in the spec text, they MUST still be implemented. The Figma design is the visual source of truth for layout structure
- **Card/container border mismatch** — check Figma `stroke` color for borders (e.g., brand border vs gray border vs green border). Don't default to `border-gray-200` when Figma shows a different color
- **Layout mismatch (single-column vs multi-column)** — when Figma shows 2 items side-by-side (e.g., 2-column grid for summary fields), do NOT render them as single-column. Check Figma node widths and sibling relationships
- **Interaction model mismatch** — if Figma shows an inline edit/add panel (clicking a date opens a form panel that replaces the list), do NOT implement auto-add-on-click (directly calling API without user confirmation). Always check ALL Figma screen variants — if there's an edit/add screen, the interaction requires a form step. The interaction model MUST come from the Figma design, not assumptions
- **PageHeader icon missing background wrapper** — when Figma shows the page icon inside a colored circular background (e.g., orange-100 circle with orange-600 icon), implement the wrapper div. Don't render the icon bare
- **PageHeader with subtitle when Figma has none** — only add `subtitle` prop if Figma design shows subtitle text below the title. Don't assume every PageHeader needs a subtitle
- **Form action buttons not justify-between** — when spec/Figma shows Cancel on left and Submit on right, use `flex justify-between`, not `flex gap-3` (which groups both on the left)
- **Wrong lucide-react icon for action buttons** — match spec/Figma exactly: e.g., `Send` for submit actions, `Check` for confirm/approve. Don't assume icons
- **Missing default form values from spec** — when spec defines a default selection (e.g., first violation type card pre-selected), set it in `defaultValues`. Empty string `''` as default for a required enum field means no card is visually selected initially, which contradicts the design
- **Step 3 summary using same i18n keys as Step 2 cards** — when spec defines DIFFERENT display labels for card vs summary (e.g., "Kỷ luật" in card, "Vi phạm kỷ luật / hành vi" in summary), create separate i18n keys with `Summary` suffix
- **Date format missing Vietnamese weekday** — when spec says `"Th N, DD/MM/YYYY"`, use dayjs with `locale('vi')` and custom formatting to produce `Th 2, 13/03/2026`. Do NOT use just `DD/MM/YYYY`
- **Locale/format mismatch** — if Figma shows Vietnamese day headers (T2-CN), do NOT use English (Mo-Su). If Figma shows "Tháng 3 2026", do NOT format as "03/2026". Match the exact locale and format from the design
- **Data view model mismatch** — if Figma shows a single-month synced view (calendar + list showing same month, navigating together), do NOT implement multi-month grouped list. Check whether Figma panels share the same month context or show all data at once
- **Item-level layout mismatch** — if Figma shows day abbreviation badge + date + note + text action links, do NOT implement date + note + icon buttons. Match the exact structure of list items including element types (text links vs icon buttons), order, and visual hierarchy
- **Using default/zero spacing (gap-0, p-0) without Figma verification** — NEVER use `gap-0` or zero spacing as a "safe default" for layout containers. Every `gap-*`, `p-*`, `m-*` value in components with Figma reference MUST be traced to a specific Figma node's `itemSpacing`, `paddingLeft/Right/Top/Bottom` value. If Figma data hasn't been fetched yet → STOP and fetch it first. Map Figma px to Tailwind: 4px→1, 8px→2, 12px→3, 16px→4, 20px→5, 24px→6. (BUG history: US-4.3 `gap-0` instead of `gap-2` because Figma wasn't checked for `itemSpacing: 8`)
- **Coding before visually verifying Figma** — ALWAYS export Figma screens as PNG images and view them BEFORE writing any component code. The node tree (fills, strokes, vectors) is supplementary data for spacing/colors — the exported image is the source of truth for layout, icons, and visual appearance. Coding from node tree alone leads to repeated corrections
- **Connecting line layout wrong** — when Figma shows a timeline/stepper with circles connected by a line, check if the line goes THROUGH the circles (continuous behind them) or BETWEEN them (segments with gaps). Use `grid` with left-half-line + circle + right-half-line per cell for continuous lines. Check line color: Figma may use brand color for ALL lines regardless of step state
- **Hardcoding line/element colors as state-dependent when Figma shows constant** — when Figma data shows ALL connecting lines as the same color (e.g., `rgb(141,130,102)` = brand), do NOT make them state-dependent (gray for inactive, brand for active). Use the exact color from Figma
- **Using opacity variants (bg-brand/40) when Figma shows full opacity** — check the exact RGB value in Figma fills. If it's `rgb(141,130,102)` (= brand), use `bg-brand` not `bg-brand/40`. Only use opacity when Figma fill has `opacity < 1.0`

### Layout & Navigation

- **Component built but never mounted in consumer page** — when building a modal/dialog/widget component, it MUST be mounted in the page that triggers it (per spec Main Flow entry point). After completing the component, grep the codebase for its import — if zero consumers import it → the component is unreachable. Trace spec §5 Main Flow Step 0 ("User vào màn hình X, click button Y") to identify the exact consumer page and trigger element. This includes: adding `useState` for open state, adding the trigger button with role-based visibility, and mounting the component with props
- **Missing navigation wiring** — new pages need `onClick` + `useNavigate()` on existing entry points
- **Missing role-based route guards** — wrap with `<RoleGuard roles={[...]}>` per spec actor/role
- **Hardcoded sidebar/nav path when destination depends on role or business state** — when a menu item's destination varies by user role (e.g., Dashboard: employee→`/dashboard`, hr_admin→`/dashboard/hr`) or business state (e.g., milestone phase), do NOT hardcode a single path. Use a dynamic resolver function (e.g., `resolveDashboardPath(role)`, `resolveHybridCyclePath(milestones)`). Check if such a resolver already exists in the codebase (e.g., `getDashboardPath` in auth store) before creating a new one. When adding a NEW route/page, grep Sidebar.tsx and all navigation components for hardcoded paths that should now be dynamic. (BUG history: US-4.3 Sidebar hardcoded `/dashboard/hr` for all roles, blocking employee/pm/tm/tl from reaching EmployeeDashboardPage)
- **Non-sticky headers on Create/Edit pages** — use `sticky top-0 z-10`
- **Missing responsive layout** — `px-4 sm:px-6`, `flex-col sm:flex-row`, `overflow-x-auto` on tables
- **Missing search debounce** — use `useDebouncedCallback` (300ms) for search inputs
- **Clear/reset filter button not checking ALL filter dimensions** — when a page has multiple filters (month, member, team, project, search), the "clear filter" button visibility condition MUST include ALL of them. If the condition only checks 3 out of 5 filters, the button is hidden when the other 2 filters are active → user cannot reset. Compare each filter state against its default value (e.g., `selectedMonth !== dayjs().format('YYYY-MM')`)
- **Hardcoded API query params that violate BE validation** — when FE hardcodes a query param value (e.g., `pageSize: '100'`), verify it passes BE validation. If BE only accepts `{10, 20, 50}`, hardcoding `100` causes 400 error → feature entirely broken. Always check spec §9 Validation for allowed values before hardcoding
- **Mounting page directly without process wrapper** — when Figma shows a page inside a multi-step process (e.g., 4-step stepper), the page MUST be wrapped in a process layout component (e.g., `HybridProcessPage` with `<Outlet>`), not mounted as a standalone route. Check Figma for shared sticky steppers/headers above the page content
- **Nav item at wrong sidebar level** — when Figma shows a page as a child of a collapsible sidebar group (e.g., "Đăng ký lịch Hybrid" under "Đánh giá Hybrid"), do NOT add it as a top-level nav item. Match the exact sidebar hierarchy from Figma including parent groups and children
- **Splitting Figma single card into multiple cards** — when Figma shows header + content in ONE card container (single border/shadow), do NOT split into separate cards with independent borders/shadows. Check Figma node hierarchy: if header and content are siblings inside one frame with border/shadow, render as one `<div>` with shared styling
- **Inline side panel inside flex container when spec says "modal"** — when spec says "modal Chi tiết" / "modal" / "dialog" / "popup", implement as `<Dialog>` (shadcn/ui) overlay, NOT inline `<div>` inside a `flex` layout. Inline side panel shrinks the sibling (e.g., table becomes narrow) when opened — violates the overlay intent. Pattern: table stays full-width always; dialog renders as portal/overlay via `<Dialog open={...} onOpenChange={...}><DialogContent><DialogTitle className="sr-only">...</DialogTitle>...</DialogContent></Dialog>`. `data-testid` naming MUST match spec terminology: `xxx-detail-modal`, NOT `xxx-detail-panel`. If tests use `panel` naming but spec says modal → update BOTH code and tests to use `modal`. When hiding shadcn's built-in X close button in favor of a custom one with testid, use `[&>button:last-child]:hidden` on `DialogContent`. Add `<DialogTitle className="sr-only">` for Radix accessibility. (BUG history: US-8.7 initial implementation used inline side panel with testid `timesheets-detail-panel-*` — table shrunk when panel opened, spec consistently said "modal")
- **Static text where Figma shows dynamic data** — when Figma shows data like deadline dates, status with dates, counters with specific values, these MUST be dynamic from API response. Do NOT render as static i18n text. Add the necessary field to the API response if it doesn't exist
- **Missing label/heading above data sections** — when Figma shows a label like "Ngày làm remote đã đăng ký" above a data block (chips, list, etc.), it MUST be rendered. Do NOT skip labels just because the component itself seems self-explanatory
- **Wrong component style between edit and read-only states** — when Figma shows DIFFERENT component styles for edit mode (e.g., tall square chips with checkmarks) vs read-only/summary mode (e.g., compact horizontal pills), create separate components or variants. Do NOT reuse the edit-mode component for the summary view

### Testing

- **`__tests__/` directories** — tests MUST be colocated as `.test.ts`/`.test.tsx` siblings
- **Skipping tests after implementation** — tests are mandatory (Phase 8)
- **Missing `data-testid`** — every interactive element MUST have one
- **Hardcoded API URLs in MSW** — use `env.API_BASE_URL` from `@/config/env`
- **Sharing QueryClient between tests** — each test needs fresh instance
- **`snake_case` in mock responses** — API returns `camelCase`
- **Missing `interpolation: { escapeValue: false }` in test i18n** — without it, i18next HTML-escapes special chars (`/` → `&#x2F;`), causing `toHaveTextContent` mismatches. React already escapes, so always set `escapeValue: false` in test i18n configs
- **Missing i18n keys in test configs** — when components use i18n keys (e.g., `common.weekdays.abbr.*`, `common.monthFormat`), test i18n resources MUST include those keys. Missing keys render as the raw key string, silently breaking assertions
- **`findByTestId` on always-present elements before interacting with data-dependent behavior** — `findByTestId('some-input')` resolves immediately if the input renders unconditionally (before API data loads). If the interaction tests behavior that depends on fetched data (e.g. filtering a list), there is a race condition: `fireEvent.change` fires → `setSearch` queued → fetch resolves → React Query notifies synchronously (via `notifyManager.setScheduler`) → re-render with old state wins the slot → filter never applied. **Fix: always wait for a data-dependent element first** (`await screen.findByTestId('page-container')` or `await screen.findByTestId('member-item-XXX')`), then `getByTestId` the input synchronously. Correct pattern: `await screen.findByTestId('review-member-page'); const input = screen.getByTestId('member-search-input'); fireEvent.change(input, ...)`. Wrong pattern: `const input = await screen.findByTestId('member-search-input'); fireEvent.change(input, ...)`
- **Trailing `await act(async () => {})` after `waitFor`/`findBy`** — the `notifyManager.setScheduler((fn) => fn())` in `setup.ts` makes all React Query notifications synchronous; trailing empty `act()` flushes are no longer needed and should NOT be added. Remove any existing trailing `await act(async () => {})` that appear after `waitFor(...)` or `await screen.findBy*(...)` unless wrapping actual side-effectful code (e.g., `vi.advanceTimersByTime`)
- **`await act(async () => {})` in `renderPage` helpers** — the `notifyManager` global fix makes this redundant. `renderPage` helpers must NOT call `await act(async () => {})` after `render()`. Each test handles its own async loading via `waitFor` or `findBy`

### Environment

- **Env vars without `.env.example` and `.env.test`** — all three files must stay in sync
- **Missing responsive `overflow-x-auto`** on data tables

---

## Phase 9f Checklist — Detailed Items by Category

> These items are referenced by SKILL.md Phase 9f. Answer Yes/No + evidence for each applicable category.

### Flex layouts

- [ ] Do any `flex-col` containers have inline elements (badges, pills, tags) as children WITHOUT `self-start` or `w-fit`? — Must be No. `flex-col` defaults to `align-items: stretch` — badges will stretch full-width.
- [ ] Are error states handled? (`isError` from TanStack Query → show fallback, NOT hide component) — Must be Yes.

### Dropdowns / Selects

- [ ] Does any native `<select>` exist? — Must be No. Use `CustomSelect` from `@/components/ui/custom-select` for ALL dropdowns (filter bars + forms). The deprecated shadcn `<Select>` from `@/components/ui/select` is also NOT acceptable for new code.
- [ ] Do all dropdowns load options from an API or data source (no empty dropdowns with only a default option)? — Must be Yes.

### Filters / List pages

- [ ] Does the "clear/reset filter" button visibility check ALL filter dimensions (month, search, member, team, project, etc.)? — Must be Yes. Compare each filter against its default value.
- [ ] Do any hardcoded API query params (pageSize, etc.) violate BE validation constraints? — Must be No. Check spec §9 for allowed values.

### Forms

- [ ] Submit button uses `disabled={!isDirty || isSubmitting}` (not just `isSubmitting`)? — Must be Yes.
- [ ] Nullable fields with `.regex()` also have `.or(z.literal(''))` or `.transform()`? — Must be Yes.
- [ ] Every nullable date/select field has a way for user to SET it back to null (checkbox, clear button)? — Must be Yes.
- [ ] Create ↔ Edit forms use the same input types for the same fields? — Must be Yes.

### Navigation / Routes

- [ ] Does any sidebar/nav item hardcode a path that should change based on business state? — Must be No. Use dynamic routing.
- [ ] New pages have `onClick` + `useNavigate()` wired on existing entry points? — Must be Yes.
- [ ] Role-based routes wrapped with `<RoleGuard>`? — Must be Yes.

### i18n

- [ ] All user-facing strings use `useTranslation()` (no hardcoded text)? — Must be Yes.
- [ ] Keys added to BOTH `vi.json` AND `en.json`? — Must be Yes.
- [ ] No hardcoded locale-specific strings (day names, month names, date formats)? — Must be Yes.
- [ ] Are all i18n keys semantically correct for their context? (e.g., `common.back` only for navigation, NOT for collapse/toggle actions) — Must be Yes.

### Figma

- [ ] Exported Figma screens as PNG and visually verified BEFORE coding? — Must be Yes.
- [ ] Component structure matches Figma node hierarchy (siblings vs parent-child)? — Must be Yes.
- [ ] Icons match Figma exactly (not guessed from vector dimensions)? — Must be Yes.
- [ ] Every `gap-*`, `p-*`, `m-*` value traces to a Figma node's spacing? (No `gap-0` without verification) — Must be Yes. Check: `grep -rn "gap-0" src/features/{name}/` — each hit must be justified by Figma showing 0px spacing.

### Modal / Dialog components

- [ ] Component is imported and mounted in a consumer page? — Must be Yes. Run: `grep -rn "import.*{ComponentName}" src/ | grep -v "\.test\."` — must have at least 1 consumer outside the component's own directory.
- [ ] Consumer page has a trigger button/action that opens the component? — Must be Yes.
- [ ] Trigger button has correct role-based visibility per spec §3 Actors? — Must be Yes.

### Zod schemas

- [ ] Every schema (`createXxxSchema`, `editXxxSchema`) has a dedicated `schemas.unit.test.ts`? — Must be Yes. Cover: required fields empty → fail, nullable/optional as null/undefined/'' → pass, format validation, boundary values.
- [ ] Nullable date fields tested with `null` → pass, `''` → pass (convert to null), `'invalid'` → fail? — Must be Yes.

### Environment vars

- [ ] All three files in sync when adding new `VITE_*` env vars: `src/config/env.ts`, `.env.example`, `.env.test`? — Must be Yes.

---

## Historical Bug Timeline (Frontend)

> Context cho **tại sao** rules tồn tại. Không phải enforcement — chỉ là lịch sử.

| US      | Bugs Found                                                                                                                                                                                                                                                                                              | Rules Added To                                                    |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| US-10.3 | Layout mismatch, falsy null check, register+controlled mix                                                                                                                                                                                                                                              | common-mistakes                                                   |
| US-5.3  | Missing role branches, native select, hardcoded pageSize                                                                                                                                                                                                                                                | common-mistakes                                                   |
| US-4.3  | Modal not mounted in consumer, Sidebar hardcode path, gap-0 without Figma                                                                                                                                                                                                                               | frontend-feature Phase 7+9                                        |
| US-4.4  | Evidence span no handler, action buttons check overall not user status, binary state ignoring partial approval, tab count hidden                                                                                                                                                                        | frontend-feature Phase 9d                                         |
| US-8.7  | `timesheetsApi.ts` hardcoded `/api/v1/admin/timesheets` from spec URL → double prefix at runtime                                                                                                                                                                                                        | common-mistakes (apiClient path), frontend-feature Phase 3        |
| US-8.7  | Detail rendered as inline side panel (data-testid `timesheets-detail-panel-*`) instead of Dialog modal — table shrunk when opened; spec consistently said "modal Chi tiết"                                                                                                                              | common-mistakes (Layout & Navigation: inline side panel vs modal) |
| US-8.7  | Native `<select>` used for Team and Excuse Status filter dropdowns despite rule in common-mistakes — root cause: Phase 9f text said "shadcn `<Select>`" not `CustomSelect`, and component-patterns.md had no `CustomSelect` section → agent used native during code gen, Phase 9f gave wrong fix target | component-patterns.md (new Dropdown section), SKILL.md Phase 9f   |
