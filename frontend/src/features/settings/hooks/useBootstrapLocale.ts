import { useQuery } from '@tanstack/react-query';
import { applyLocaleToRuntime } from '@/i18n';
import { detectDeviceLocale } from '@/i18n/appLocale';
import { localeSettingRepository } from '../repositories/LocaleSettingRepository';

export const settingsKeys = {
  all: ['settings'] as const,
  locale: () => [...settingsKeys.all, 'locale'] as const,
};

/**
 * Resolves the language the app must start in and applies it before the first screen renders
 * (BR-US6.1-3, AC-2). Resolution order: saved choice → device language → Vietnamese fallback.
 *
 * The value comes from a Repository, so TanStack Query owns it rather than Zustand. `staleTime:
 * Infinity` because on-device storage only changes through `useChangeLocale`, which writes the new
 * value straight into this cache entry — there is nothing to refetch.
 */
export function useBootstrapLocale() {
  return useQuery({
    queryKey: settingsKeys.locale(),
    queryFn: async () => {
      const locale = (await localeSettingRepository.getStoredLocale()) ?? detectDeviceLocale();
      await applyLocaleToRuntime(locale);

      return locale;
    },
    staleTime: Infinity,
    retry: false,
  });
}
