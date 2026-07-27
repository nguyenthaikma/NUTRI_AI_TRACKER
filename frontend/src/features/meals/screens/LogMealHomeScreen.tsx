import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { ActivityIndicator, IconButton, Snackbar, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RECOVERY_ACTIONS, errorMessageKey, recoveryActionFor, toAppErrorCode } from '@/lib/errors';
import type { AppErrorCode } from '@/lib/errors';
import { MealInputMethodActions } from '../components/MealInputMethodActions';
import { useCaptureMealImage } from '../hooks/useCaptureMealImage';
import { useMealStore } from '../store';
import type { MealImageSource } from '../types';
import { PendingCapturePreview } from './components/PendingCapturePreview';

/**
 * SCR_MEAL_001 — LogMealHome. Entry point of the meal logging flow (US-1.1, US-1.2, US-1.3).
 *
 * Photo capture happens on this screen (US-1.1); voice navigates to SCR_MEAL_002 (US-1.2) and text
 * to SCR_MEAL_003 (US-1.3).
 * Capture errors surface as a Snackbar here and never navigate away, per the spec UI rules;
 * cancelling the OS picker is a normal outcome and shows nothing.
 */
export function LogMealHomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const pendingImage = useMealStore((state) => state.pendingImage);
  const clearPendingImage = useMealStore((state) => state.clearPendingImage);
  const capture = useCaptureMealImage();
  const [errorCode, setErrorCode] = useState<AppErrorCode | null>(null);

  const handleCapture = (source: MealImageSource) => {
    setErrorCode(null);
    capture.mutate(source, {
      onError: (error) => setErrorCode(toAppErrorCode(error)),
    });
  };

  return (
    <ErrorBoundary>
      <View
        className="flex-1"
        style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}
        testID="log-meal-home-screen"
      >
        <ScrollView contentContainerClassName="gap-6 p-4">
          <View className="flex-row items-start justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text variant="headlineSmall">{t('meal.logHome.title')}</Text>
              <Text variant="bodyMedium">{t('meal.logHome.subtitle')}</Text>
            </View>

            {/* Entry point of SCR_SETTINGS_001 (US-6.1 spec §5 step 1). */}
            <IconButton
              icon="cog-outline"
              accessibilityLabel={t('settings.title')}
              onPress={() => router.push('/settings')}
              testID="open-settings-btn"
            />
          </View>

          <MealInputMethodActions
            onTakePhoto={() => handleCapture('camera')}
            onPickFromLibrary={() => handleCapture('library')}
            onRecordVoice={() => router.push('/log-meal/voice')}
            onEnterText={() => router.push('/log-meal/text')}
            disabled={capture.isPending}
          />

          {capture.isPending && (
            <View className="flex-row items-center gap-3" testID="meal-capture-loading">
              <ActivityIndicator />
              <Text variant="bodyMedium">{t('meal.logHome.compressing')}</Text>
            </View>
          )}

          {pendingImage !== null && !capture.isPending && (
            <PendingCapturePreview image={pendingImage} onDiscard={clearPendingImage} />
          )}
        </ScrollView>

        <Snackbar
          visible={errorCode !== null}
          onDismiss={() => setErrorCode(null)}
          action={
            // BR-US1.1-5: the affordance follows the code's RecoveryAction, not a screen-local list.
            errorCode !== null && recoveryActionFor(errorCode) === RECOVERY_ACTIONS.OPEN_OS_SETTINGS
              ? {
                  label: t('common.openSettings'),
                  onPress: () => Linking.openSettings(),
                }
              : undefined
          }
          testID="meal-capture-error-snackbar"
        >
          {errorCode !== null ? t(errorMessageKey(errorCode)) : ''}
        </Snackbar>
      </View>
    </ErrorBoundary>
  );
}
