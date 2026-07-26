import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import vi from './locales/vi.json';
import en from './locales/en.json';

const deviceLocale = Localization.getLocales()[0]?.languageCode ?? 'vi';

// eslint-disable-next-line import/no-named-as-default-member -- standard i18next chained API (i18n.use().init())
i18n.use(initReactI18next).init({
  resources: {
    vi: { translation: vi },
    en: { translation: en },
  },
  lng: deviceLocale === 'en' ? 'en' : 'vi',
  fallbackLng: 'vi', // Fallback tiếng Việt (frontend-developer.md §Internationalization)
  interpolation: { escapeValue: false },
});

export default i18n;
