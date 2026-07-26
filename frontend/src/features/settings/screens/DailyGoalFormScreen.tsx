import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { ActivityIndicator, Appbar, Snackbar, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { errorMessageKey, toAppErrorCode, type AppErrorCode } from '@/lib/errors';
import { DailyGoalForm } from '../components/DailyGoalForm';
import { useDailyGoal } from '../hooks/useDailyGoal';
import { useSaveDailyGoal } from '../hooks/useSaveDailyGoal';
import type { DailyGoal } from '../types';

const ERROR_SNACKBAR_DURATION_MS = 6000;
const SUCCESS_SNACKBAR_DURATION_MS = 3000;

/**
 * Remount key of the form. `defaultValues` are read once per mount, so the form has to be remounted
 * when the stored goal changes — otherwise the pre-fill of AC-2 would keep showing the values from
 * the first render. Keying on the values themselves (rather than on `dataUpdatedAt`) means a
 * background refetch that returns the same goal does NOT wipe what the user is currently typing.
 */
function formKeyOf(goal: DailyGoal | null): string {
  if (goal === null) {
    return 'daily-goal-unset';
  }

  return `daily-goal-${goal.calories}-${goal.protein}-${goal.fat}-${goal.carbs}`;
}

/**
 * SCR_SETTINGS_002 — DailyGoalForm (US-6.2).
 *
 * Main Flow: open the form pre-filled with the stored goal (or empty on the very first visit) →
 * type the four macro targets → save. One UPSERT covers both "set for the first time" (AC-1) and
 * "update afterwards" (AC-2), so this screen never branches on which one it is.
 *
 * Error paths (§6): VAL-002 is handled inline by the form and never reaches this screen through a
 * normal submit; a failed write surfaces SETTINGS-002 — or the SYS-001 fallback — in a Snackbar
 * while the form stays mounted, so the values the user typed survive for a retry (AC-4).
 *
 * A failed READ is not an error path of §6. The form is still rendered, empty, with the SYS-001
 * fallback in the Snackbar: hiding the form would leave the user unable to set a goal at all.
 */
export function DailyGoalFormScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const storedGoal = useDailyGoal();
  const saveGoal = useSaveDailyGoal();
  const [errorCode, setErrorCode] = useState<AppErrorCode | null>(null);
  const [isReadErrorDismissed, setIsReadErrorDismissed] = useState(false);

  const readErrorCode =
    storedGoal.isError && !isReadErrorDismissed ? toAppErrorCode(storedGoal.error) : null;
  const visibleErrorCode = errorCode ?? readErrorCode;

  const handleDismissError = () => {
    setErrorCode(null);
    setIsReadErrorDismissed(true);
  };

  const handleSubmit = (goal: DailyGoal) => {
    setErrorCode(null);

    saveGoal.mutate(goal, {
      onError: (error) => {
        // SETTINGS-002 when the write failed, SYS-001 for anything else. VAL-002 can only appear
        // here if the Repository guard disagreed with the form schema — it still shows its own
        // catalog message rather than a generic one.
        setErrorCode(toAppErrorCode(error));
      },
    });
  };

  const handleSaved = () => {
    // The goal applies to Dashboard comparisons from now on (BR-US6.2-3); the cache was already
    // updated by the mutation, so leaving the screen is all that is left to do.
    router.back();
  };

  return (
    <ErrorBoundary>
      <View className="flex-1" testID="daily-goal-form-screen">
        <Appbar.Header>
          <Appbar.BackAction onPress={() => router.back()} testID="daily-goal-back-btn" />
          <Appbar.Content title={t('settings.dailyGoal.title')} />
        </Appbar.Header>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {storedGoal.isPending ? (
            <View className="flex-1 items-center justify-center" testID="daily-goal-loading">
              <ActivityIndicator accessibilityLabel={t('common.loading')} />
            </View>
          ) : (
            <ScrollView
              contentContainerClassName="gap-4 px-4 pt-4"
              contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text variant="bodyMedium">{t('settings.dailyGoal.formIntro')}</Text>

              <DailyGoalForm
                key={formKeyOf(storedGoal.data ?? null)}
                storedGoal={storedGoal.data ?? null}
                onSubmit={handleSubmit}
                isSubmitting={saveGoal.isPending}
              />
            </ScrollView>
          )}
        </KeyboardAvoidingView>

        <Snackbar
          visible={visibleErrorCode !== null}
          onDismiss={handleDismissError}
          duration={ERROR_SNACKBAR_DURATION_MS}
          testID="daily-goal-error-snackbar"
        >
          {visibleErrorCode === null ? '' : t(errorMessageKey(visibleErrorCode))}
        </Snackbar>

        <Snackbar
          visible={saveGoal.isSuccess}
          onDismiss={handleSaved}
          duration={SUCCESS_SNACKBAR_DURATION_MS}
          testID="daily-goal-saved-snackbar"
        >
          {t('settings.dailyGoal.savedMessage')}
        </Snackbar>
      </View>
    </ErrorBoundary>
  );
}
