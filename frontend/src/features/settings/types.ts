import type { AppLocale } from '@/i18n/appLocale';

/**
 * The locale union lives in the i18n layer because `src/i18n/index.ts` needs it at init time, before
 * any feature module loads. Re-exported here so the feature keeps one import surface.
 */
export type { AppLocale };

/** One selectable language on SCR_SETTINGS_001 (US-6.1_spec.md §8.5 items 1-2). */
export interface LanguageOption {
  value: AppLocale;
  /** i18n key of the label — translated, so the option names follow the active language (BR9.1). */
  labelKey: string;
  /** `testID` of the option, kept stable for the manual/IT test cases of US-6.1. */
  testID: string;
}

/**
 * The daily nutrition target the user types in at Settings (US-6.2).
 *
 * Only the four macro columns of `daily_goals` (`docs/database/schema.md`) are modelled: US-6.2
 * §8.5 lists exactly these as the screen fields, and `created_at`/`updated_at` are written by the
 * Data Source without ever being shown, so lifting them into the feature type would add a field no
 * component renders.
 */
export interface DailyGoal {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

/** Name of one macro field — the four keys of `DailyGoal`, kept in sync by construction. */
export type DailyGoalMacro = keyof DailyGoal;

/** One row of the DailyGoal form (US-6.2_spec.md §8.5 items 1-4). */
export interface DailyGoalMacroField {
  name: DailyGoalMacro;
  /** i18n key of the input label — translated, so the labels follow the active language (BR9.1). */
  labelKey: string;
  /** `testID` of the input, kept stable for the manual/IT test cases of US-6.2. */
  testID: string;
  /** `testID` of the inline error slot below the input (§10: errors render inline, never in a modal). */
  errorTestID: string;
}
