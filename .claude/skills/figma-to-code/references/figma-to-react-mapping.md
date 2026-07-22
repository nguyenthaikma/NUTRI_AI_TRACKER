# Figma → React/shadcn/Tailwind Mapping Guide

Reference document for converting Figma designs into React components following project conventions.

---

## 1. Figma → shadcn/ui Component Mapping

| Figma Element            | shadcn/ui Component                         | Notes                                                        |
| ------------------------ | ------------------------------------------- | ------------------------------------------------------------ |
| Text input field         | `<Input />`                                 | With `<Label />` wrapper                                     |
| Dropdown / Select        | `<Select />`                                | FK fields → always `<Select>`, never `<Input type="number">` |
| Checkbox                 | `<Checkbox />`                              | -                                                            |
| Radio group              | `<RadioGroup />`                            | -                                                            |
| Toggle / Switch          | `<Switch />`                                | -                                                            |
| Primary button           | `<Button />`                                | `variant="default"`                                          |
| **Brand button**         | `<Button variant="brand" />`                | Brand bg + white text + shadow. Use for main CTAs            |
| **Brand outline button** | `<Button variant="brand-outline" />`        | Brand border + brand text. Use for secondary brand actions   |
| Secondary button         | `<Button variant="outline" />`              | -                                                            |
| Destructive button       | `<Button variant="destructive" />`          | -                                                            |
| Ghost / icon button      | `<Button variant="ghost" size="icon" />`    | -                                                            |
| **Small icon button**    | `<Button variant="ghost" size="icon-sm" />` | `h-7 w-7`. Use for table row action icons                    |
| Modal / Dialog           | `<Dialog />`                                | `<DialogContent>`, `<DialogHeader>`, etc.                    |
| Side panel / Sheet       | `<Sheet />`                                 | -                                                            |
| Data table               | `<Table />` + TanStack Table                | Virtualize if >100 rows                                      |
| Card / Panel             | `<Card />`                                  | `<CardHeader>`, `<CardContent>`, `<CardFooter>`              |
| Tabs                     | `<Tabs />`                                  | `<TabsList>`, `<TabsTrigger>`, `<TabsContent>`               |
| Toast / Notification     | `toast()` from `sonner`                     | `toast.success()`, `toast.error()`                           |
| Breadcrumb               | `<Breadcrumb />`                            | -                                                            |
| Badge / Tag              | `<Badge />`                                 | Status chips, category tags                                  |
| Tooltip                  | `<Tooltip />`                               | Info icons, hover hints                                      |
| Progress bar             | `<Progress />`                              | Upload progress, step indicator                              |
| Alert / Banner           | `<Alert />`                                 | Warning, info, error banners                                 |
| Separator / Divider      | `<Separator />`                             | -                                                            |
| Avatar                   | `<Avatar />`                                | User photos, initials                                        |
| Skeleton loader          | `<Skeleton />`                              | Loading states                                               |
| Date picker              | Date input + Calendar popover               | Use `dayjs` for formatting                                   |
| Pagination               | Custom with `<Button />`                    | Match project pagination pattern                             |
| Stepper / Wizard         | Custom step indicators                      | Use `as const` step objects                                  |

---

## 2. Figma Layout → Tailwind CSS Mapping

### Flex / Auto Layout

| Figma Property           | Tailwind Class        |
| ------------------------ | --------------------- |
| Auto layout → Horizontal | `flex flex-row`       |
| Auto layout → Vertical   | `flex flex-col`       |
| Gap: 8px                 | `gap-2`               |
| Gap: 16px                | `gap-4`               |
| Gap: 24px                | `gap-6`               |
| Align items: Center      | `items-center`        |
| Justify: Space between   | `justify-between`     |
| Justify: Center          | `justify-center`      |
| Padding: 16px            | `p-4`                 |
| Padding: H 24px, V 16px  | `px-6 py-4`           |
| Fill container (width)   | `w-full` or `flex-1`  |
| Hug contents             | `w-fit` or `w-auto`   |
| Fixed width 320px        | `w-80` or `w-[320px]` |

### Grid

| Figma Property        | Tailwind Class                                   |
| --------------------- | ------------------------------------------------ |
| Grid 2 columns        | `grid grid-cols-2`                               |
| Grid 3 columns        | `grid grid-cols-3`                               |
| Grid 4 columns        | `grid grid-cols-4`                               |
| Responsive 1→2→3 cols | `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3` |
| Grid gap 16px         | `gap-4`                                          |
| Column span 2         | `col-span-2`                                     |

### Spacing Scale Reference (Tailwind)

| Figma px | Tailwind | rem     |
| -------- | -------- | ------- |
| 4px      | `1`      | 0.25rem |
| 8px      | `2`      | 0.5rem  |
| 12px     | `3`      | 0.75rem |
| 16px     | `4`      | 1rem    |
| 20px     | `5`      | 1.25rem |
| 24px     | `6`      | 1.5rem  |
| 32px     | `8`      | 2rem    |
| 40px     | `10`     | 2.5rem  |
| 48px     | `12`     | 3rem    |
| 64px     | `16`     | 4rem    |

---

## 3. Figma Typography → Tailwind

| Figma Style               | Tailwind Class            |
| ------------------------- | ------------------------- |
| Heading 1 (24px bold)     | `text-2xl font-bold`      |
| Heading 2 (20px semibold) | `text-xl font-semibold`   |
| Heading 3 (16px semibold) | `text-base font-semibold` |
| Body (14px regular)       | `text-sm` (default)       |
| Body small (12px)         | `text-xs`                 |
| Caption (11px)            | `text-[11px]`             |
| Muted text                | `text-muted-foreground`   |
| Error text                | `text-destructive`        |
| Success text              | `text-green-600`          |

---

## 4. Figma Colors → CSS Variables (shadcn theme)

| Figma Color Role | CSS Variable                                 | Usage                                               |
| ---------------- | -------------------------------------------- | --------------------------------------------------- |
| Background       | `bg-background`                              | Page background                                     |
| Card background  | `bg-card`                                    | Card, dialog                                        |
| Primary          | `bg-primary text-primary-foreground`         | Primary buttons                                     |
| Secondary        | `bg-secondary text-secondary-foreground`     | Secondary elements                                  |
| Muted            | `bg-muted text-muted-foreground`             | Disabled, hints                                     |
| Destructive      | `bg-destructive text-destructive-foreground` | Error, delete                                       |
| Border           | `border-border`                              | Default borders                                     |
| Input border     | `border-input`                               | Form input borders                                  |
| Ring (focus)     | `ring-ring`                                  | Focus ring                                          |
| **Brand**        | `bg-brand text-brand-foreground`             | Brand-colored buttons, icons, badges, active states |
| Brand border     | `border-brand`                               | Brand-outlined buttons, highlighted borders         |
| Brand text       | `text-brand`                                 | Brand-colored text, links, quota badges             |

### Project Brand Color

The brand color `rgb(141, 130, 102)` is defined as CSS variable `--brand: 43 16% 48%` (HSL) in `index.css`.

| Need                   | Tailwind Class          | ❌ Do NOT use                                     |
| ---------------------- | ----------------------- | ------------------------------------------------- |
| Brand background       | `bg-brand`              | `style={{ backgroundColor: 'rgb(141,130,102)' }}` |
| Brand text             | `text-brand`            | `style={{ color: 'rgb(141,130,102)' }}`           |
| Brand border           | `border-brand`          | `style={{ borderColor: 'rgb(141,130,102)' }}`     |
| White text on brand bg | `text-brand-foreground` | `text-white` (use semantic token)                 |
| Brand hover            | `hover:bg-brand/90`     | —                                                 |

> **Do NOT hardcode hex/rgb colors.** Always use shadcn CSS variables and Tailwind theme tokens for theme consistency.

---

## 5. Figma States → Tailwind Variants

| Figma State       | Tailwind                                                     |
| ----------------- | ------------------------------------------------------------ |
| Hover             | `hover:bg-accent hover:text-accent-foreground`               |
| Focus             | `focus-visible:ring-2 focus-visible:ring-ring`               |
| Disabled          | `disabled:opacity-50 disabled:pointer-events-none`           |
| Active / Selected | `data-[state=active]:bg-background`                          |
| Error             | `border-destructive` on input, `text-destructive` on message |
| Loading           | `<Skeleton />` or spinner icon with `animate-spin`           |

---

## 6. Figma Border Radius → Tailwind

| Figma Radius  | Tailwind                                                    |
| ------------- | ----------------------------------------------------------- |
| 0             | `rounded-none`                                              |
| 4px           | `rounded-sm`                                                |
| 6px           | `rounded-md` (shadcn default)                               |
| 8px           | `rounded-lg`                                                |
| **10px**      | **`rounded-btn`** — buttons, inputs, selects                |
| 12px          | `rounded-xl`                                                |
| **14px**      | **`rounded-card`** — cards, filter panels, table containers |
| Full / Circle | `rounded-full`                                              |

### Project-Specific Tokens

| Token          | Value                           | Usage                                                   |
| -------------- | ------------------------------- | ------------------------------------------------------- |
| `rounded-btn`  | `10px`                          | All buttons, inputs, badges, selects                    |
| `rounded-card` | `14px`                          | Cards, filter panels, table wrappers, dialog containers |
| `shadow-brand` | `0px 1px 3px rgba(0,0,0,0.08)`  | Subtle elevation for brand buttons                      |
| `shadow-card`  | `0px 20px 25px rgba(0,0,0,0.1)` | Card/panel elevation (login card, modals)               |

> **Use project tokens over generic Tailwind**: `rounded-btn` not `rounded-[10px]`, `rounded-card` not `rounded-[14px]`, `shadow-brand` not `shadow-sm`.

---

## 7. Responsive Breakpoints

| Figma Frame Width | Tailwind Prefix | Description   |
| ----------------- | --------------- | ------------- |
| < 640px           | (default)       | Mobile first  |
| ≥ 640px           | `sm:`           | Small tablet  |
| ≥ 768px           | `md:`           | Tablet        |
| ≥ 1024px          | `lg:`           | Desktop       |
| ≥ 1280px          | `xl:`           | Large desktop |
| ≥ 1536px          | `2xl:`          | Extra large   |

---

## 8. Icons

Use `lucide-react` for all icons. Import only the icons you need (tree-shakeable).

```tsx
import { Users, ChevronRight, LogOut } from "lucide-react";
// Usage: <Users className="h-5 w-5" />
```

| Figma Icon         | lucide-react                                 | Common sizes                        |
| ------------------ | -------------------------------------------- | ----------------------------------- |
| User / People      | `Users`, `User`                              | `h-5 w-5` (nav), `h-4 w-4` (inline) |
| Dashboard / Grid   | `LayoutDashboard`                            | `h-5 w-5`                           |
| Chevron            | `ChevronRight`, `ChevronDown`, `ChevronLeft` | `h-3.5 w-3.5`                       |
| Log out            | `LogOut`                                     | `h-5 w-5`                           |
| Edit / Pencil      | `Pencil`, `SquarePen`                        | `h-4 w-4`                           |
| Sliders / Settings | `SlidersHorizontal`                          | `h-4 w-4`                           |
| Plus               | `Plus`                                       | `h-4 w-4`                           |
| Search             | `Search`                                     | `h-4 w-4`                           |
| Download / Export  | `Download`                                   | `h-4 w-4`                           |
| Upload             | `Upload`                                     | `h-4 w-4`                           |
| Clock              | `Clock`                                      | `h-5 w-5`                           |
| Alert              | `AlertTriangle`                              | `h-5 w-5`                           |
| Clipboard          | `ClipboardCheck`                             | `h-5 w-5`                           |
| Calendar           | `Calendar`                                   | `h-4 w-4`                           |
| Building           | `Building2`                                  | `h-4 w-4`                           |
| Wifi               | `Wifi`                                       | `h-3 w-3`                           |
| Bell               | `Bell`                                       | `h-5 w-5`                           |

> **Do NOT** use inline SVGs when a matching lucide-react icon exists. Only use inline SVG for custom/brand icons not available in lucide.

---

## 9. Common Figma Patterns → React Patterns

### Form Layout

```text
Figma: Vertical stack, label + input + error per field, submit button at bottom
React: <form> with React Hook Form + Zod, shadcn/ui <Label>, <Input>, <Button>
```

### Data Table

```text
Figma: Header row + body rows + pagination
React: TanStack Table + shadcn <Table>, column definitions, pagination component
```

### Step Wizard

```text
Figma: Step indicator (circles with numbers) + content area + prev/next buttons
React: State machine with step const object, conditional rendering per step
```

### Empty State

```text
Figma: Illustration + title + description + CTA button
React: Centered flex column with text + <Button>
```

### Sidebar Navigation

```text
Figma: Vertical list with icons + text, active indicator
React: Layout component with <nav>, active state from React Router
```
