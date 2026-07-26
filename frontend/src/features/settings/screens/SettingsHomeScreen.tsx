import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { Appbar, Snackbar, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { errorMessageKey, toAppErrorCode, type AppErrorCode } from '@/lib/errors';
import { LanguageSelector } from '../components/LanguageSelector';
import { useActiveLocale } from '../hooks/useActiveLocale';
import { useChangeLocale } from '../hooks/useChangeLocale';
import type { AppLocale } from '../types';

const ERROR_SNACKBAR_DURATION_MS = 6000;

/**
 * SCR_SETTINGS_001 — SettingsHome (US-6.1).
 *
 * Main Flow: pick Vietnamese or English → the choice is saved → the whole UI switches immediately,
 * with no confirmation dialog (§10, BR-US6.1-2).
 *
 * Error path (§6): a failed write surfaces SETTINGS-001 — or the SYS-001 fallback for anything else
 * — in a Snackbar and leaves the language untouched, because the highlight follows the i18n runtime
 * and the runtime is only changed after the write succeeds (AC-3).
 *
 * The DailyGoal entry point that `screen-list.md` also places on this screen belongs to US-6.2 and is
 * deliberately not built here.
 */
export function SettingsHomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const activeLocale = useActiveLocale();
  const changeLocale = useChangeLocale();
  const [errorCode, setErrorCode] = useState<AppErrorCode | null>(null);

  const handleSelectLocale = (locale: AppLocale) => {
    if (locale === activeLocale) {
      // Re-picking the active language changes nothing — no write, no re-render.
      return;
    }

    setErrorCode(null);
    changeLocale.mutate(locale, {
      onError: (error) => setErrorCode(toAppErrorCode(error)),
    });
  };

  return (
    <ErrorBoundary>
      <View
        className="flex-1"
        style={{ paddingBottom: insets.bottom }}
        testID="settings-home-screen"
      >
        <Appbar.Header>
          <Appbar.BackAction onPress={() => router.back()} testID="settings-back-btn" />
          <Appbar.Content title={t('settings.title')} />
        </Appbar.Header>

        <ScrollView contentContainerClassName="gap-4 p-4">
          <View className="gap-1">
            <Text variant="titleMedium">{t('settings.language.sectionTitle')}</Text>
            <Text variant="bodyMedium">{t('settings.language.description')}</Text>
          </View>

          <LanguageSelector
            activeLocale={activeLocale}
            onSelect={handleSelectLocale}
            disabled={changeLocale.isPending}
          />
        </ScrollView>

        <Snackbar
          visible={errorCode !== null}
          onDismiss={() => setErrorCode(null)}
          duration={ERROR_SNACKBAR_DURATION_MS}
          testID="settings-error-snackbar"
        >
          {errorCode === null ? '' : t(errorMessageKey(errorCode))}
        </Snackbar>
      </View>
    </ErrorBoundary>
  );
}
