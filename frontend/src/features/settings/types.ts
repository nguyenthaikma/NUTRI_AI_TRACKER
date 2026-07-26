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
