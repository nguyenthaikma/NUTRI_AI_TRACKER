import { z } from 'zod';
import { APP_LOCALES } from '@/i18n/appLocale';
import { ERROR_CODES, errorMessageKey } from '@/lib/errors';

/**
 * Validation boundary for the persisted locale (`.claude/rules/security.md`: validate input at the
 * boundary). The stored string is untrusted — it may come from an older build, a partial write or a
 * manual edit of the device store — so an unknown value must never reach the i18n runtime and is
 * treated as "no choice saved yet" instead.
 *
 * US-6.1_spec.md §9 has no field-level rules: there is no free-text input, only these two values.
 */
export const appLocaleSchema = z.enum(APP_LOCALES);

/**
 * Every validation failure on the DailyGoal form is the same catalog code — US-6.2_spec.md §9 maps
 * all four fields to VAL-002 ("must be a number and not negative"), so the message is one i18n key.
 */
const INVALID_GOAL_VALUE_KEY = errorMessageKey(ERROR_CODES.DAILY_GOAL_INVALID_VALUE);

/**
 * One macro input: a string coming out of a Paper `TextInput`, validated into a number.
 *
 * The order matters. `.trim().min(1)` runs first because `Number('')` and `Number('   ')` are both
 * `0` — coercing straight away would silently turn an empty field into a valid goal of zero and
 * break the "required" half of §9. Only then is the text coerced, with `.finite()` rejecting
 * `Infinity` (which `Number('Infinity')` produces and `.nonnegative()` would happily accept) and
 * `.nonnegative()` rejecting negatives (BR-US6.2-2). NaN from something like `'abc'` is caught by
 * the coercion itself, which is why the invalid-type message is set too.
 *
 * No upper bound on length or magnitude: §9 defines exactly three rules per field and the reviewer
 * confirmed on 2026-07-26 that the form follows the spec rather than adding a fourth.
 */
const macroValueSchema = z
  .string()
  .trim()
  .min(1, INVALID_GOAL_VALUE_KEY)
  .pipe(
    z.coerce
      .number({
        required_error: INVALID_GOAL_VALUE_KEY,
        invalid_type_error: INVALID_GOAL_VALUE_KEY,
      })
      .finite(INVALID_GOAL_VALUE_KEY)
      .nonnegative(INVALID_GOAL_VALUE_KEY),
  );

/**
 * Form contract of SCR_SETTINGS_002 — input is what the user types (strings), output is the
 * `DailyGoal` handed to the Repository (numbers).
 */
export const dailyGoalFormSchema = z.object({
  calories: macroValueSchema,
  protein: macroValueSchema,
  fat: macroValueSchema,
  carbs: macroValueSchema,
});

/** What the form holds while typing — one string per input. */
export type DailyGoalFormValues = z.input<typeof dailyGoalFormSchema>;

/** What a valid submit produces — the parsed numbers, structurally a `DailyGoal`. */
export type DailyGoalFormOutput = z.output<typeof dailyGoalFormSchema>;

/**
 * Validation boundary for a row read back from `daily_goals` (`.claude/rules/security.md`: validate
 * at the boundary). The row is untrusted — an older build, a partial write or a manual edit during
 * debugging could leave a value the app cannot render — so anything unexpected is treated as
 * "no goal stored yet" rather than pre-filling the form with a broken value.
 */
export const dailyGoalRowSchema = z.object({
  calories: z.number().finite().nonnegative(),
  protein: z.number().finite().nonnegative(),
  fat: z.number().finite().nonnegative(),
  carbs: z.number().finite().nonnegative(),
});
