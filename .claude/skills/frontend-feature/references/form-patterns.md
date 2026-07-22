# React Hook Form + Zod Patterns

Quick-reference patterns for forms in this project.

## Basic Form Setup

```typescript
// features/teams/schemas.ts
import { z } from "zod";

export const teamCreateSchema = z.object({
  name: z.string().min(1, "team.nameRequired").max(100),
  departmentId: z.number().positive("team.departmentRequired"),
  description: z.string().optional(),
});

export type TeamCreateForm = z.infer<typeof teamCreateSchema>;
```

```tsx
// features/teams/pages/components/TeamCreateForm.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { teamCreateSchema, type TeamCreateForm } from "../../schemas";
import { useCreateTeam } from "../../hooks/useCreateTeam";

export function TeamCreateForm() {
  const { t } = useTranslation();
  const createTeam = useCreateTeam();

  const form = useForm<TeamCreateForm>({
    resolver: zodResolver(teamCreateSchema),
    defaultValues: {
      name: "",
      departmentId: 0,
      description: "",
    },
  });

  const onSubmit = (data: TeamCreateForm) => {
    createTeam.mutate(data, {
      onSuccess: () => form.reset(),
    });
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        data-testid="team-create-form"
      >
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t("team.name")}</FormLabel>
              <FormControl>
                <Input {...field} data-testid="team-name-input" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button
          type="submit"
          variant="brand"
          disabled={createTeam.isPending}
          data-testid="team-create-submit-btn"
        >
          {t("common.create")}
        </Button>
      </form>
    </Form>
  );
}
```

## isDirty Guard Pattern

```tsx
import { useBlocker } from "react-router-dom";

// Inside form component
const isDirty = form.formState.isDirty;

useBlocker(
  ({ currentLocation, nextLocation }) =>
    isDirty && currentLocation.pathname !== nextLocation.pathname,
);
```

## Create ↔ Edit Shared Form

```tsx
interface TeamFormProps {
  defaultValues?: TeamCreateForm;
  onSubmit: (data: TeamCreateForm) => void;
  isSubmitting: boolean;
  mode: "create" | "edit";
}

export function TeamForm({
  defaultValues,
  onSubmit,
  isSubmitting,
  mode,
}: TeamFormProps) {
  const { t } = useTranslation();

  const form = useForm<TeamCreateForm>({
    resolver: zodResolver(teamCreateSchema),
    defaultValues: defaultValues ?? {
      name: "",
      departmentId: 0,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        {/* ...fields... */}
        <Button type="submit" variant="brand" disabled={isSubmitting}>
          {mode === "create" ? t("common.create") : t("common.save")}
        </Button>
      </form>
    </Form>
  );
}
```

## Select/Dropdown with API Data

```tsx
<FormField
  control={form.control}
  name="departmentId"
  render={({ field }) => (
    <FormItem>
      <FormLabel>{t("team.department")}</FormLabel>
      <Select
        onValueChange={(val) => field.onChange(Number(val))}
        value={field.value ? String(field.value) : undefined}
      >
        <FormControl>
          <SelectTrigger data-testid="team-department-select">
            <SelectValue placeholder={t("team.selectDepartment")} />
          </SelectTrigger>
        </FormControl>
        <SelectContent>
          {departments?.map((dept) => (
            <SelectItem key={dept.id} value={String(dept.id)}>
              {dept.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FormMessage />
    </FormItem>
  )}
/>
```

## Key Rules

- Always use `zodResolver` — never manual validation
- Always add `data-testid` on form, inputs, and submit button
- All labels via `useTranslation()` — never hardcode strings
- Use `form.reset()` on success (create) or `form.reset(newData)` on success (edit)
- Use shadcn/ui `Form*` components — never raw `<input>`
- Nullable fields: use `z.string().optional()` or `z.number().nullable()`
