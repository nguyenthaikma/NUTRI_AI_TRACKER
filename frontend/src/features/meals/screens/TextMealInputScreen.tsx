import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { Appbar, Snackbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ERROR_CODES, errorMessageKey, toAppErrorCode, type AppErrorCode } from '@/lib/errors';
import { MealTextDescriptionForm } from '../components/MealTextDescriptionForm';
import { useSubmitMealText } from '../hooks/useSubmitMealText';

const ERROR_SNACKBAR_DURATION_MS = 6000;
const SUCCESS_SNACKBAR_DURATION_MS = 3000;

/**
 * SCR_MEAL_003 — TextMealInput (US-1.3).
 *
 * Main Flow: type a description → submit → the text becomes the input of the meal being logged and
 * is handed over to AI processing (US-2.1). Nothing is written to the database here (BR-US1.3-2).
 *
 * Error paths (§6): VAL-001 renders inline under the input and never navigates away; any other
 * failure falls back to SYS-001 in a Snackbar while the typed text is kept for a retry.
 */
export function TextMealInputScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const submitText = useSubmitMealText();
  const [inlineErrorKey, setInlineErrorKey] = useState<string | null>(null);
  const [snackbarErrorCode, setSnackbarErrorCode] = useState<AppErrorCode | null>(null);

  const handleSubmit = (description: string) => {
    setInlineErrorKey(null);
    setSnackbarErrorCode(null);

    submitText.mutate(description, {
      onError: (error) => {
        const code = toAppErrorCode(error);

        if (code === ERROR_CODES.MEAL_TEXT_DESCRIPTION_EMPTY) {
          // §10: VAL-001 stays inline under the input, no modal and no navigation.
          setInlineErrorKey(errorMessageKey(code));
          return;
        }

        // SYS-001 fallback — the typed text is left untouched so the user can submit again (§6).
        setSnackbarErrorCode(code);
      },
    });
  };

  const handleDescriptionReady = () => {
    // TODO(US-2.1): replace with router.replace('/log-meal/processing') once SCR_AI_001 exists.
    // The description already sits in `useMealStore` as the input for AI processing.
    router.back();
  };

  return (
    <ErrorBoundary>
      <View className="flex-1" testID="text-meal-input-screen">
        <Appbar.Header>
          <Appbar.BackAction onPress={() => router.back()} testID="text-meal-input-back-btn" />
          <Appbar.Content title={t('meal.text.title')} />
        </Appbar.Header>

        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View className="flex-1 px-4 pt-4" style={{ paddingBottom: insets.bottom + 16 }}>
            <MealTextDescriptionForm
              onSubmit={handleSubmit}
              isSubmitting={submitText.isPending}
              submitErrorMessageKey={inlineErrorKey}
            />
          </View>
        </KeyboardAvoidingView>

        <Snackbar
          visible={snackbarErrorCode !== null}
          onDismiss={() => setSnackbarErrorCode(null)}
          duration={ERROR_SNACKBAR_DURATION_MS}
          testID="text-meal-input-error-snackbar"
        >
          {snackbarErrorCode === null ? '' : t(errorMessageKey(snackbarErrorCode))}
        </Snackbar>

        <Snackbar
          visible={submitText.isSuccess}
          onDismiss={handleDescriptionReady}
          duration={SUCCESS_SNACKBAR_DURATION_MS}
          testID="text-meal-input-ready-snackbar"
        >
          {t('meal.text.readyForAi')}
        </Snackbar>
      </View>
    </ErrorBoundary>
  );
}
