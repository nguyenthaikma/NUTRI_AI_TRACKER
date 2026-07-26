import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { APP_LOCALES, FALLBACK_APP_LOCALE, type AppLocale } from './appLocale';
import vi from './locales/vi.json';
import en from './locales/en.json';

// eslint-disable-next-line import/no-named-as-default-member -- standard i18next chained API (i18n.use().init())
i18n.use(initReactI18next).init({
  resources: {
    vi: { translation: vi },
    en: { translation: en },
  },
  // Boot language: init is synchronous, reading the saved choice is not. `LocaleBootGate` replaces
  // this with the stored locale before the first screen renders (US-6.1, BR-US6.1-3).
  lng: FALLBACK_APP_LOCALE, // Vietnamese on first launch — spec §10 v1.1, không theo locale thiết bị
  fallbackLng: FALLBACK_APP_LOCALE, // Fallback tiếng Việt (frontend-developer.md §Internationalization)
  supportedLngs: APP_LOCALES,
  interpolation: { escapeValue: false },
});

/**
 * Applies a locale to the i18next runtime — the "apply to the whole UI" half of the `LocaleService`
 * participant (US-6.1_spec.md §3).
 *
 * Every screen reads its text through `useTranslation()`, and react-i18next re-renders all mounted
 * consumers on `languageChanged`, so the switch needs no app restart (BR-US6.1-2).
 */
export async function applyLocaleToRuntime(locale: AppLocale): Promise<void> {
  // eslint-disable-next-line import/no-named-as-default-member -- i18next exposes changeLanguage on the default instance
  await i18n.changeLanguage(locale);
}

export default i18n;
