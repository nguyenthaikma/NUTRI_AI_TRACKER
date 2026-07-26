/**
 * Locales the app ships translations for (`src/i18n/locales/*.json`).
 * Every user-facing string must exist in all of them (BR9.1, BR-US6.1-1).
 */
export const APP_LOCALES = ['vi', 'en'] as const;

export type AppLocale = (typeof APP_LOCALES)[number];

/**
 * Vietnamese serves two roles, both decided in US-6.1_spec.md §10 (v1.1, confirmed 2026-07-26):
 *
 * 1. **First-launch default** — the language the app opens in while no choice has been saved yet.
 *    The device language is deliberately NOT consulted: the target user is Vietnamese (PRD §3.1),
 *    so a Vietnamese user whose phone is set to English still gets a Vietnamese app on first run.
 * 2. **i18next `fallbackLng`** — used whenever a key is missing from the active locale.
 */
export const FALLBACK_APP_LOCALE: AppLocale = 'vi';

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === 'string' && (APP_LOCALES as readonly string[]).includes(value);
}
