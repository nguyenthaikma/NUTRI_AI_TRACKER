# TanStack Query Patterns

Quick-reference patterns for TanStack React Query v5 trong dự án này.

> Khác biệt cốt lõi so với web: KHÔNG có REST backend. `queryFn`/`mutationFn` gọi **Repository method** (không phải `apiClient`/HTTP call) — Repository bên trong gọi `expo-sqlite`, `expo-file-system`, hoặc `AIServiceClient` (Gemini/OpenAI). Xem `docs/infra/system-architecture.md` §5.3 cho kiến trúc đầy đủ.

## Query Hook Pattern

```typescript
// features/meals/hooks/useGetMealsByDate.ts
import { useQuery } from '@tanstack/react-query';
import { mealRepository } from '../repositories/mealRepository';
import type { Meal } from '../types';

export const mealKeys = {
  all: ['meals'] as const,
  byDate: (date: string) => [...mealKeys.all, 'byDate', date] as const,
  byRange: (start: string, end: string) => [...mealKeys.all, 'byRange', start, end] as const,
  detail: (id: string) => [...mealKeys.all, 'detail', id] as const,
};

export function useGetMealsByDate(date: string) {
  return useQuery({
    queryKey: mealKeys.byDate(date),
    queryFn: () => mealRepository.getMealsByDate(date),
  });
}

export function useGetMeal(id: string) {
  return useQuery({
    queryKey: mealKeys.detail(id),
    queryFn: () => mealRepository.getMealById(id),
    enabled: !!id,
  });
}
```

## Date Range Query Pattern (Dashboard, FR7)

> Thay cho pagination — Dashboard truy vấn theo khoảng ngày (ngày/tuần/tháng), không phân trang.

```typescript
// features/meals/hooks/useGetMealsByRange.ts
export function useGetMealsByRange(startDate: string, endDate: string) {
  return useQuery({
    queryKey: mealKeys.byRange(startDate, endDate),
    queryFn: () => mealRepository.getMealsByRange(startDate, endDate),
  });
}
```

## Mutation Hook Pattern — Log Meal (FR1, FR2)

```typescript
// features/meals/hooks/useLogMeal.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mealRepository } from '../repositories/mealRepository';
import { mealKeys } from './useGetMealsByDate';
import type { MealInput } from '../types';

export function useLogMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: MealInput) => mealRepository.processMealImage(input),
    onSuccess: (savedMeal) => {
      queryClient.invalidateQueries({ queryKey: mealKeys.byDate(savedMeal.dateKey) });
    },
    // onError: xử lý ở component qua isError/error — network/AI error phải hiển thị rõ (NFR1), không nuốt lỗi
  });
}
```

## Mutation Hook Pattern — Re-prompt Correction (FR3, BR3.1)

```typescript
// features/meals/hooks/useRepromptMeal.ts
export function useRepromptMeal(mealDraftId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (correctionText: string) =>
      mealRepository.reanalyzeMeal(mealDraftId, correctionText),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mealKeys.detail(mealDraftId) });
    },
  });
}
```

## Repository Layer Pattern

> Repository là interface duy nhất mà Store/Hook được phép gọi (ADR-004). Bên trong Repository mới compose các Data Source (`expo-sqlite`, `expo-file-system`, `AIServiceClient`).

```typescript
// features/meals/repositories/mealRepository.ts
import { sqliteMealDataSource } from '@/data/datasources/SqliteMealDataSource';
import { imageFileDataSource } from '@/data/datasources/ImageFileDataSource';
import { aiServiceClient } from '@/data/datasources/AIServiceClient';
import type { Meal, MealInput } from '../types';

export const mealRepository = {
  getMealsByDate: (date: string): Promise<Meal[]> => sqliteMealDataSource.findByDate(date),

  getMealsByRange: (start: string, end: string): Promise<Meal[]> =>
    sqliteMealDataSource.findByRange(start, end),

  getMealById: (id: string): Promise<Meal | null> => sqliteMealDataSource.findById(id),

  processMealImage: async (input: MealInput): Promise<Meal> => {
    const compressedUri = await imageFileDataSource.compressAndSave(input.imageUri);
    const macroResult = await aiServiceClient.analyzeMeal({ imageUri: compressedUri });
    return sqliteMealDataSource.create({ ...input, imageUri: compressedUri, ...macroResult });
  },

  reanalyzeMeal: async (mealId: string, correctionText: string): Promise<Meal> => {
    const existing = await sqliteMealDataSource.findById(mealId);
    if (!existing) throw new Error('Meal not found');
    const macroResult = await aiServiceClient.analyzeMeal({
      context: existing,
      correctionText,
    });
    return sqliteMealDataSource.update(mealId, macroResult);
  },
};
```

## Key Rules

- **Query keys**: Factory pattern (`mealKeys.all`, `mealKeys.byDate(date)`) — giữ nguyên convention từ web
- **`queryFn`/`mutationFn` gọi Repository, KHÔNG gọi Data Source trực tiếp** — Screen/Hook không bao giờ import `SqliteMealDataSource`/`AIServiceClient` (ADR-004)
- **Invalidation**: `invalidateQueries` với key rộng để refresh các query liên quan (vd. log 1 meal mới → invalidate `mealKeys.byDate(date)` VÀ `mealKeys.byRange(...)` nếu Dashboard đang mở)
- **`enabled`**: dùng để skip query có điều kiện (vd. `enabled: !!id`)
- **Không lưu trong Zustand**: Toàn bộ data từ Repository (Meal, DailyGoal) thuộc về TanStack Query cache, không duplicate vào Zustand store
- **Network-aware**: trước khi gọi mutation liên quan AI, kiểm tra kết nối mạng (NFR1) — hiển thị lỗi rõ ràng nếu offline thay vì để mutation treo/timeout im lặng
- **Không có optimistic update cho AI-dependent mutation** (log meal, re-prompt) — kết quả macro chỉ có SAU khi AI trả về, không thể đoán trước để optimistic. Optimistic update chỉ hợp lý cho mutation thuần local (vd. cập nhật `DailyGoal` không qua AI)

## Optimistic Update Pattern (chỉ cho mutation thuần local, không qua AI)

```typescript
// features/goals/hooks/useUpdateDailyGoal.ts
export function useUpdateDailyGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (goal: DailyGoalFormData) => goalRepository.updateDailyGoal(goal),
    onMutate: async (goal) => {
      await queryClient.cancelQueries({ queryKey: goalKeys.current() });
      const previous = queryClient.getQueryData(goalKeys.current());
      queryClient.setQueryData(goalKeys.current(), goal);
      return { previous };
    },
    onError: (_err, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(goalKeys.current(), context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: goalKeys.current() });
    },
  });
}
```
