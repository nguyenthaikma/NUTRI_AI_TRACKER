import { useTranslation } from 'react-i18next';
import { FALLBACK_APP_LOCALE, isAppLocale } from '@/i18n/appLocale';
import type { AppLocale } from '../types';

/**
 * The language the UI is *actually* rendering in, read straight from the i18next runtime.
 *
 * Deliberately not component state: `useTranslation()` subscribes to `languageChanged`, so the
 * highlighted option can never drift away from the visible language. That is also what makes AC-3
 * hold — a failed save leaves the runtime untouched, so the highlight stays on the old language
 * without any extra rollback code.
 */
export function useActiveLocale(): AppLocale {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.resolvedLanguage ?? i18n.language;

  return isAppLocale(currentLanguage) ? currentLanguage : FALLBACK_APP_LOCALE;
}
