import * as Localization from 'expo-localization';

/**
 * Locales the app ships translations for (`src/i18n/locales/*.json`).
 * Every user-facing string must exist in all of them (BR9.1, BR-US6.1-1).
 */
export const APP_LOCALES = ['vi', 'en'] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

/** Used whenever no supported locale can be resolved — also i18next `fallbackLng`. */
export const FALLBACK_APP_LOCALE: AppLocale = 'vi';

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (APP_LOCALES as readonly string[]).includes(value);
}

/**
 * First-launch default, applied only while no saved choice exists: follow the device language when
 * the app ships it, Vietnamese otherwise.
 *
 * ASSUMPTION — US-6.1_spec.md §10 leaves the first-launch default `[TBD]`. This keeps the behaviour
 * the i18n scaffold already had; it still needs BA/PM confirmation (see `US-6.1-FE-output.md`).
 */
export function detectDeviceLocale(): AppLocale {
  const deviceLanguage = Localization.getLocales()[0]?.languageCode;

  return isAppLocale(deviceLanguage) ? deviceLanguage : FALLBACK_APP_LOCALE;
}
