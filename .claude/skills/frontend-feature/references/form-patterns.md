# React Hook Form + Zod Patterns

Quick-reference patterns for forms trong dự án này (React Native/Expo). Logic validation (Zod) giữ nguyên tinh thần so với web — chỉ khác input component (Paper thay vì shadcn/ui) và cách bind (`Controller` bắt buộc thay vì `register()`).

## Basic Form Setup — DailyGoal Settings Form

```typescript
// features/goals/schemas.ts
import { z } from 'zod';

export const dailyGoalSchema = z.object({
  calories: z.coerce.number().positive('goal.errors.caloriesRequired'),
  protein: z.coerce.number().nonnegative('goal.errors.proteinInvalid'),
  fat: z.coerce.number().nonnegative('goal.errors.fatInvalid'),
  carbs: z.coerce.number().nonnegative('goal.errors.carbsInvalid'),
});

export type DailyGoalFormData = z.infer<typeof dailyGoalSchema>;
```

```tsx
// features/goals/components/DailyGoalForm.tsx
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { TextInput, Button, HelperText } from 'react-native-paper';
import { dailyGoalSchema, type DailyGoalFormData } from '../schemas';

interface DailyGoalFormProps {
  defaultValues?: DailyGoalFormData;
  onSubmit: (data: DailyGoalFormData) => void;
  isSubmitting: boolean;
}

export function DailyGoalForm({ defaultValues, onSubmit, isSubmitting }: DailyGoalFormProps) {
  const { t } = useTranslation();
  const form = useForm<DailyGoalFormData>({
    resolver: zodResolver(dailyGoalSchema),
    mode: 'onChange',
    defaultValues: defaultValues ?? { calories: 0, protein: 0, fat: 0, carbs: 0 },
  });

  return (
    <View className="gap-4 p-4" testID="daily-goal-form">
      <Controller
        name="calories"
        control={form.control}
        render={({ field, fieldState }) => (
          <View>
            <TextInput
              label={t('goal.calories')}
              value={String(field.value)}
              onChangeText={field.onChange}
              keyboardType="numeric"
              testID="daily-goal-calories-input"
            />
            {fieldState.error && (
              <HelperText type="error">{t(fieldState.error.message ?? '')}</HelperText>
            )}
          </View>
        )}
      />
      {/* protein, fat, carbs fields — same Controller pattern */}
      <Button
        mode="contained"
        onPress={form.handleSubmit(onSubmit)}
        disabled={!form.formState.isDirty || !form.formState.isValid || isSubmitting}
        testID="daily-goal-submit-btn"
      >
        {t('common.save')}
      </Button>
    </View>
  );
}
```

## isDirty + isValid Guard Pattern

```tsx
const isDirty = form.formState.isDirty;
const isValid = form.formState.isValid;

<Button disabled={!isDirty || !isValid || isSubmitting} onPress={form.handleSubmit(onSubmit)}>
  {t('common.save')}
</Button>;
```

- `mode: 'onChange'` trong `useForm()` để `isValid` cập nhật real-time
- Không dùng riêng `isDirty` — field có thể "dirty" nhưng chưa hợp lệ

## Navigation Guard Pattern (rời màn hình khi form chưa lưu)

> Expo Router (React Navigation) API cho việc chặn rời màn hình khác `useBlocker` của `react-router-dom`. Xác nhận tên hook chính xác (`unstable_usePreventRemove` hoặc tương đương) qua Context7/docs Expo Router tại thời điểm implement — API này còn đang thay đổi giữa các version.

```tsx
import { unstable_usePreventRemove as usePreventRemove } from 'expo-router';

const isDirty = form.formState.isDirty;
usePreventRemove(isDirty, ({ data }) => {
  // hiển thị confirm dialog (Paper Dialog) trước khi cho phép rời màn hình
});
```

## Free-text Correction Form Pattern (Re-prompt, FR3/BR3.1)

> Không phải mọi form trong app đều là CRUD entity — luồng re-prompt là 1 ô nhập text/voice tự do để sửa kết quả AI, KHÔNG sửa tay từng field macro (BR3.1 cấm sửa tay).

```tsx
// features/meals/schemas.ts
export const repromptSchema = z.object({
  correctionText: z.string().min(1, 'meal.errors.correctionRequired').max(500),
});

export type RepromptFormData = z.infer<typeof repromptSchema>;
```

```tsx
const form = useForm<RepromptFormData>({
  resolver: zodResolver(repromptSchema),
  defaultValues: { correctionText: '' },
});

const onSubmit = (data: RepromptFormData) => {
  repromptMutation.mutate(data.correctionText, {
    onSuccess: () => form.reset(),
  });
};
```

## Select/Dropdown Field trong Form

Dùng `MealTypeMenu` (xem `component-patterns.md`) bọc trong `Controller` — không có pattern riêng cho form vì Paper `Menu` vốn đã cần `Controller` để tích hợp RHF.

## Key Rules

- Luôn dùng `zodResolver` — không tự viết validation thủ công
- **Luôn dùng `Controller`** cho Paper input trong RHF — Paper `TextInput`/`Menu` là controlled component, không tương thích an toàn với `register()` uncontrolled ref binding
- `testID` trên form container, mọi input, và submit button
- Toàn bộ label/placeholder/error message qua `useTranslation()` — không hardcode
- `form.reset()` sau khi submit thành công
- `keyboardType="numeric"` cho input số (calories, protein, fat, carbs) + `z.coerce.number()` trong schema để convert string input sang number trước validate
- Không có khái niệm "Create ↔ Edit" chung cho phần lớn form trong app này (không có sửa tay theo BR3.1) — chỉ áp dụng nếu 1 US cụ thể thật sự có 2 chế độ (vd. DailyGoal có thể tạo lần đầu hoặc cập nhật lại, nhưng dùng chung 1 form vì cùng field)
