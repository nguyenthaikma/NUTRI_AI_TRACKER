import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { DAILY_GOAL_MACRO_FIELDS } from '../constants';
import {
  dailyGoalFormSchema,
  type DailyGoalFormOutput,
  type DailyGoalFormValues,
} from '../schemas';
import type { DailyGoal } from '../types';

/** An untouched form: every input empty, no invented default (§10, branch 5b). */
const EMPTY_FORM_VALUES: DailyGoalFormValues = {
  calories: '',
  protein: '',
  fat: '',
  carbs: '',
};

function toFormValues(goal: DailyGoal | null): DailyGoalFormValues {
  if (goal === null) {
    return EMPTY_FORM_VALUES;
  }

  return {
    calories: String(goal.calories),
    protein: String(goal.protein),
    fat: String(goal.fat),
    carbs: String(goal.carbs),
  };
}

interface DailyGoalFormProps {
  /** The stored goal to pre-fill (§10, branch 5a), or `null` when it has never been set. */
  storedGoal: DailyGoal | null;
  onSubmit: (goal: DailyGoalFormOutput) => void;
  isSubmitting: boolean;
}

/**
 * DailyGoal form of SCR_SETTINGS_002 (US-6.2).
 *
 * §10 UI Rules: four numeric inputs, pre-filled when a goal exists, Save disabled until all four are
 * valid, and VAL-002 rendered inline under the offending field — never in a modal.
 *
 * `mode: 'onChange'` keeps `isValid` live so Save enables as soon as the last field becomes valid.
 * The values the user typed are never cleared on failure: the screen keeps this component mounted
 * so a failed save (SETTINGS-002, AC-4) leaves the form exactly as it was.
 */
export function DailyGoalForm({ storedGoal, onSubmit, isSubmitting }: DailyGoalFormProps) {
  const { t } = useTranslation();
  const form = useForm<DailyGoalFormValues, unknown, DailyGoalFormOutput>({
    resolver: zodResolver(dailyGoalFormSchema),
    mode: 'onChange',
    defaultValues: toFormValues(storedGoal),
  });
  const { isDirty, isValid } = form.formState;

  return (
    <View className="gap-4" testID="daily-goal-form">
      {DAILY_GOAL_MACRO_FIELDS.map((macroField) => (
        <Controller
          key={macroField.name}
          name={macroField.name}
          control={form.control}
          render={({ field, fieldState }) => {
            const errorKey = fieldState.error?.message;
            const hasError = errorKey !== undefined;

            return (
              <View>
                <TextInput
                  mode="outlined"
                  label={t(macroField.labelKey)}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={() => {
                    field.onBlur();
                    // `mode: 'onChange'` never validates a field the user only focused and left, so
                    // an untouched empty input would keep its VAL-002 hidden (§9: all four required).
                    void form.trigger(macroField.name);
                  }}
                  error={hasError}
                  keyboardType="numeric"
                  testID={macroField.testID}
                />
                <HelperText type="error" visible={hasError} testID={macroField.errorTestID}>
                  {hasError ? t(errorKey) : ''}
                </HelperText>
              </View>
            );
          }}
        />
      ))}

      <Button
        mode="contained"
        icon="content-save"
        onPress={form.handleSubmit(onSubmit)}
        disabled={!isDirty || !isValid || isSubmitting}
        testID="daily-goal-submit-btn"
      >
        {t('common.save')}
      </Button>
    </View>
  );
}
