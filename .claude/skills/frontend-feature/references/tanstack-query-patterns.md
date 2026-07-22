# TanStack Query Patterns

Quick-reference patterns for TanStack React Query v5 used in this project.

## Query Hook Pattern

```typescript
// features/teams/hooks/useGetTeams.ts
import { useQuery } from "@tanstack/react-query";
import { teamApi } from "../services/teamApi";
import type { TeamListResponse, TeamFilter } from "../types";

export const teamKeys = {
  all: ["teams"] as const,
  lists: () => [...teamKeys.all, "list"] as const,
  list: (filters: TeamFilter) => [...teamKeys.lists(), filters] as const,
  details: () => [...teamKeys.all, "detail"] as const,
  detail: (id: number) => [...teamKeys.details(), id] as const,
};

export function useGetTeams(filters: TeamFilter) {
  return useQuery({
    queryKey: teamKeys.list(filters),
    queryFn: () => teamApi.getTeams(filters),
  });
}

export function useGetTeam(id: number) {
  return useQuery({
    queryKey: teamKeys.detail(id),
    queryFn: () => teamApi.getTeam(id),
    enabled: id > 0,
  });
}
```

## Mutation Hook Pattern

```typescript
// features/teams/hooks/useCreateTeam.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { teamApi } from "../services/teamApi";
import { teamKeys } from "./useGetTeams";
import type { TeamCreate } from "../types";

export function useCreateTeam() {
  const queryClient = useQueryClient();
  const { t } = useTranslation();

  return useMutation({
    mutationFn: (data: TeamCreate) => teamApi.createTeam(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.lists() });
      toast.success(t("team.createSuccess"));
    },
    onError: () => {
      toast.error(t("team.createError"));
    },
  });
}
```

## Service Layer Pattern

```typescript
// features/teams/services/teamApi.ts
import { apiClient } from "@/config/apiClient";
import type {
  TeamCreate,
  TeamResponse,
  TeamListResponse,
  TeamFilter,
} from "../types";

const BASE_URL = "/api/v1/teams";

export const teamApi = {
  getTeams: (filters: TeamFilter): Promise<TeamListResponse> =>
    apiClient.get(BASE_URL, { params: filters }),

  getTeam: (id: number): Promise<TeamResponse> =>
    apiClient.get(`${BASE_URL}/${id}`),

  createTeam: (data: TeamCreate): Promise<TeamResponse> =>
    apiClient.post(BASE_URL, data),

  updateTeam: (id: number, data: TeamUpdate): Promise<TeamResponse> =>
    apiClient.patch(`${BASE_URL}/${id}`, data),

  deleteTeam: (id: number): Promise<void> =>
    apiClient.delete(`${BASE_URL}/${id}`),
};
```

## Key Rules

- **Query keys**: Use factory pattern (`teamKeys.all`, `teamKeys.list(filters)`)
- **Invalidation**: Use `invalidateQueries` with broad key to refresh related queries
- **Error handling**: Global `onError` in `queryClient.ts` handles toast; mutation-level for custom UX
- **Enabled**: Use `enabled` to conditionally skip queries (e.g., `enabled: id > 0`)
- **Never store in Zustand**: Server data belongs in TanStack Query cache only
- **apiClient only**: Never call `fetch()` directly — always use `@/config/apiClient`

## Pagination Pattern

```typescript
export function useGetTeams(
  page: number,
  pageSize: number,
  filters: TeamFilter,
) {
  return useQuery({
    queryKey: teamKeys.list({ page, pageSize, ...filters }),
    queryFn: () => teamApi.getTeams({ page, pageSize, ...filters }),
    placeholderData: keepPreviousData, // smooth pagination UX
  });
}
```

## Optimistic Update Pattern

```typescript
export function useToggleTeamStatus(id: number) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (isActive: boolean) => teamApi.updateTeam(id, { isActive }),
    onMutate: async (isActive) => {
      await queryClient.cancelQueries({ queryKey: teamKeys.detail(id) });
      const previous = queryClient.getQueryData<TeamResponse>(
        teamKeys.detail(id),
      );
      queryClient.setQueryData(
        teamKeys.detail(id),
        (old: TeamResponse | undefined) => (old ? { ...old, isActive } : old),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(teamKeys.detail(id), context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: teamKeys.detail(id) });
    },
  });
}
```
