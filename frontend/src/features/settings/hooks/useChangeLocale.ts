import { useMutation, useQueryClient } from '@tanstack/react-query';
import { applyLocaleToRuntime } from '@/i18n';
import { localeSettingRepository } from '../repositories/LocaleSettingRepository';
import type { AppLocale } from '../types';
import { settingsKeys } from './useBootstrapLocale';

/**
 * Main Flow steps 3-4 (US-6.1_spec.md §5), in the order the error path forces: persist first, apply
 * to the i18n runtime only after the write succeeded.
 *
 * Applying first would break AC-3 twice over — the UI would switch to a language that the next
 * launch does not restore, and the user would see a success and an error at the same time. Because
 * `saveLocale` throws SETTINGS-001 before `applyLocaleToRuntime` is reached, a failed write leaves
 * the language exactly as it was.
 *
 * Data access goes through `localeSettingRepository` only (ADR-004).
 */
export function useChangeLocale() {
  const queryClient = useQueryClient();

  return useMutation<AppLocale, Error, AppLocale>({
    mutationFn: async (locale) => {
      await localeSettingRepository.saveLocale(locale);
      await applyLocaleToRuntime(locale);

      return locale;
    },
    onSuccess: (locale) => {
      // Keeps the bootstrap cache entry truthful without a pointless re-read of the store.
      queryClient.setQueryData(settingsKeys.locale(), locale);
    },
  });
}
