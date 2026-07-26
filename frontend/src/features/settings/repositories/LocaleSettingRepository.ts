import { keyValueStoreDataSource } from '@/data/datasources/KeyValueStoreDataSource';
import { AppError, ERROR_CODES } from '@/lib/errors';
import { appLocaleSchema } from '../schemas';
import type { AppLocale } from '../types';

/** Storage key of the language choice (US-6.1_spec.md §8.5: key-value entry, not a DB column). */
const LOCALE_STORAGE_KEY = 'settings.locale';

/**
 * Persistence half of the `LocaleService` participant (US-6.1_spec.md §3), modelled as a Repository
 * the same way US-1.3 mapped `MealTextCaptureService` onto `MealTextCaptureRepository`. It is the
 * only seam allowed to reach the key-value Data Source (ADR-004).
 *
 * Applying a locale to the i18n runtime is the other half of that participant and lives in
 * `@/i18n` (`applyLocaleToRuntime`), which keeps this file pure data access.
 */
export interface LocaleSettingRepository {
  /**
   * The saved choice, or `null` when the user has never chosen one (first launch) or the stored
   * value is not a supported locale. The spec defines no error path for the read, so an unreadable
   * store degrades to `null` rather than blocking app start.
   */
  getStoredLocale(): Promise<AppLocale | null>;

  /**
   * Persists the choice. Callers must await this BEFORE touching the i18n runtime: when the write
   * fails the UI language has to stay exactly as it was (AC-3).
   *
   * @throws {AppError} SETTINGS-001 (`LOCALE_SAVE_FAILED`) when the write fails.
   */
  saveLocale(locale: AppLocale): Promise<void>;
}

export const localeSettingRepository: LocaleSettingRepository = {
  getStoredLocale: async () => {
    let rawValue: string | null;

    try {
      rawValue = await keyValueStoreDataSource.getItem(LOCALE_STORAGE_KEY);
    } catch {
      // An unreadable store must not stop the app from starting: fall back to the boot default.
      return null;
    }

    const parsed = appLocaleSchema.safeParse(rawValue);

    return parsed.success ? parsed.data : null;
  },

  saveLocale: async (locale) => {
    try {
      await keyValueStoreDataSource.setItem(LOCALE_STORAGE_KEY, locale);
    } catch (error) {
      throw new AppError(
        ERROR_CODES.LOCALE_SAVE_FAILED,
        `Failed to persist the locale preference: ${String(error)}`,
      );
    }
  },
};
