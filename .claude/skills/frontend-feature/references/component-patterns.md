# Component Patterns

Quick-reference patterns for React components in this project.

## Page Component Pattern

```tsx
// features/teams/pages/TeamListPage.tsx
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import { useGetTeams } from "../hooks/useGetTeams";
import { TeamTable } from "./components/TeamTable";
import { TeamFilters } from "./components/TeamFilters";

export default function TeamListPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page") ?? "1");
  const filters = {
    departmentId: searchParams.get("departmentId")
      ? Number(searchParams.get("departmentId"))
      : undefined,
    search: searchParams.get("search") ?? undefined,
  };

  const { data, isLoading, isError } = useGetTeams({
    page,
    pageSize: 20,
    ...filters,
  });

  return (
    <div className="space-y-4" data-testid="team-list-page">
      <h1 className="text-2xl font-bold">{t("team.listTitle")}</h1>
      <TeamFilters filters={filters} onFilterChange={setSearchParams} />
      {isLoading && <div>{t("common.loading")}</div>}
      {isError && <div>{t("common.error")}</div>}
      {data && <TeamTable data={data.data} total={data.total} page={page} />}
    </div>
  );
}
```

## Data Table Pattern (TanStack Table)

```tsx
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { useTranslation } from "react-i18next";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface TeamTableProps {
  data: TeamResponse[];
}

export function TeamTable({ data }: TeamTableProps) {
  const { t } = useTranslation();

  const columns: ColumnDef<TeamResponse>[] = [
    {
      accessorKey: "name",
      header: t("team.name"),
    },
    {
      accessorKey: "departmentName",
      header: t("team.department"),
    },
    {
      accessorKey: "isActive",
      header: t("common.status"),
      cell: ({ row }) => (
        <span data-testid={`team-status-${row.original.id}`}>
          {row.original.isActive ? t("common.active") : t("common.inactive")}
        </span>
      ),
    },
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Table data-testid="team-table">
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <TableHead key={header.id}>
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <TableRow key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <TableCell key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

## Modal / Dialog Pattern

```tsx
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface CreateTeamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateTeamDialog({
  open,
  onOpenChange,
}: CreateTeamDialogProps) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="create-team-dialog">
        <DialogHeader>
          <DialogTitle>{t("team.createTitle")}</DialogTitle>
        </DialogHeader>
        <TeamForm
          mode="create"
          onSubmit={(data) => {
            // handle submit
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

// Usage in parent
function TeamListPage() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <>
      <Button
        variant="brand"
        onClick={() => setDialogOpen(true)}
        data-testid="create-team-btn"
      >
        <Plus className="mr-2 h-4 w-4" />
        {t("team.createBtn")}
      </Button>
      <CreateTeamDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </>
  );
}
```

## Dropdown / Select Pattern

**ALWAYS use `CustomSelect` for ALL dropdowns** (filter bars, form selects, status pickers). Never use native `<select>`.

```tsx
import { CustomSelect } from '@/components/ui/custom-select';

// Filter bar dropdown
<CustomSelect
  value={teamId}
  onChange={(val) => { setTeamId(val); setPage(1); }}
  options={[
    { value: '', label: t('feature.filter.allTeams') },
    ...teams.map((t) => ({ value: String(t.id), label: t.name })),
  ]}
  data-testid="feature-filter-team"
/>

// React Hook Form integration (use Controller)
import { Controller } from 'react-hook-form';
<Controller
  name="teamId"
  control={control}
  render={({ field }) => (
    <CustomSelect value={field.value} onChange={field.onChange} options={...} />
  )}
/>
```

**Why**: Native `<select>` renders OS-native popup — cannot be styled, looks inconsistent across browsers. `CustomSelect` provides `data-testid-trigger` and `data-testid-option-{value}` for testing. The old shadcn `<Select>` from `@/components/ui/select` is **deprecated** — do not use for new code.

## Key Rules

- **No `useMemo`/`useCallback`/`React.memo`** — React Compiler handles this
- **All strings via `useTranslation()`** — never hardcode user-facing text
- **Theme tokens only** — `bg-brand`, `rounded-btn`, `rounded-card`, `shadow-card`
- **`data-testid` on everything interactive** — buttons, inputs, tables, modals, page sections
- **shadcn/ui components** — never raw `<button>`, `<input>`, `<table>`, `<select>`
- **`CustomSelect` for all dropdowns** — never native `<select>`, never deprecated shadcn `<Select>`
- **lucide-react icons** — never raw SVGs or other icon libraries
- **URL state for filters/pagination** — use `useSearchParams`, not local state
- **Loading/error states** — always handle `isLoading` and `isError` from queries
