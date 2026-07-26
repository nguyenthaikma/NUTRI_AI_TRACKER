import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, HelperText, TextInput } from 'react-native-paper';
import { MEAL_TEXT_MAX_LENGTH } from '../constants';
import { mealTextDescriptionSchema, type MealTextDescriptionFormData } from '../schemas';

/** Multi-line input (US-1.3_spec.md §8.5 item 1) — keeps a stable height across renders. */
const DESCRIPTION_INPUT_STYLE = { minHeight: 120 };

const DESCRIPTION_INPUT_LINES = 4;

interface MealTextDescriptionFormProps {
  onSubmit: (description: string) => void;
  isSubmitting: boolean;
  /**
   * i18n key of an error raised by the submit itself (VAL-001 from the Repository guard).
   * Rendered in the same inline slot as the validation error — §10 forbids a modal/popup here.
   */
  submitErrorMessageKey?: string | null;
}

/**
 * Meal description form of SCR_MEAL_003 (US-1.3).
 *
 * §10 UI Rules: submit stays disabled until the field holds at least one non-whitespace character,
 * and the VAL-001 message appears inline below the input — never as a modal (BR-US1.3-1).
 *
 * `mode: 'onChange'` keeps `isValid` live so the button enables on the first non-whitespace
 * character without needing a blur; leaving the field also validates it, so an empty or
 * whitespace-only description surfaces VAL-001 inline instead of failing silently (AC-2).
 */
export function MealTextDescriptionForm({
  onSubmit,
  isSubmitting,
  submitErrorMessageKey = null,
}: MealTextDescriptionFormProps) {
  const { t } = useTranslation();
  const form = useForm<MealTextDescriptionFormData>({
    resolver: zodResolver(mealTextDescriptionSchema),
    mode: 'onChange',
    defaultValues: { description: '' },
  });
  const { isDirty, isValid } = form.formState;

  return (
    <View className="gap-4" testID="meal-text-description-form">
      <Controller
        name="description"
        control={form.control}
        render={({ field, fieldState }) => {
          const inlineErrorKey = fieldState.error?.message ?? submitErrorMessageKey;

          return (
            <View>
              <TextInput
                mode="outlined"
                label={t('meal.text.descriptionLabel')}
                placeholder={t('meal.text.descriptionPlaceholder')}
                value={field.value}
                onChangeText={field.onChange}
                onBlur={() => {
                  field.onBlur();
                  // `mode: 'onChange'` alone never validates a field the user only focused,
                  // which would leave AC-2 (empty description) without its inline VAL-001.
                  void form.trigger('description');
                }}
                error={inlineErrorKey !== null && inlineErrorKey !== undefined}
                multiline
                numberOfLines={DESCRIPTION_INPUT_LINES}
                maxLength={MEAL_TEXT_MAX_LENGTH}
                style={DESCRIPTION_INPUT_STYLE}
                testID="meal-text-description-input"
              />
              <HelperText
                type="error"
                visible={inlineErrorKey !== null && inlineErrorKey !== undefined}
                testID="meal-text-description-error"
              >
                {inlineErrorKey ? t(inlineErrorKey, { max: MEAL_TEXT_MAX_LENGTH }) : ''}
              </HelperText>
            </View>
          );
        }}
      />

      <Button
        mode="contained"
        icon="send"
        onPress={form.handleSubmit((data) => onSubmit(data.description))}
        disabled={!isDirty || !isValid || isSubmitting}
        testID="meal-text-submit-btn"
      >
        {t('common.submit')}
      </Button>
    </View>
  );
}
