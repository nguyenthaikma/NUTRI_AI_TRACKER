import { z } from 'zod';
import { ERROR_CODES, errorMessageKey } from '@/lib/errors';
import { MEAL_TEXT_MAX_LENGTH } from './constants';

/**
 * Typed meal description form (SCR_MEAL_003, US-1.3_spec.md §9).
 *
 * `.trim()` runs before `.min(1)`, so a whitespace-only value fails validation and the submit
 * button stays disabled (BR-US1.3-1, §10 UI Rules). Messages are i18n keys, resolved by the
 * component through `t(...)` — VAL-001 maps to its catalog message via `errorMessageKey`
 * (error-catalog.md §6: map by code, never hardcode the user message).
 */
export const mealTextDescriptionSchema = z.object({
  // isDirty + isValid required on submit — see MealTextDescriptionForm.
  description: z
    .string()
    .trim()
    .min(1, errorMessageKey(ERROR_CODES.MEAL_TEXT_DESCRIPTION_EMPTY))
    .max(MEAL_TEXT_MAX_LENGTH, 'meal.text.errors.tooLong'),
});

export type MealTextDescriptionFormData = z.infer<typeof mealTextDescriptionSchema>;
