import { View } from 'react-native';
import { Appbar, Snackbar } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Linking from 'expo-linking';
import { useTranslation } from 'react-i18next';
import { RECOVERY_ACTIONS, errorMessageKey, recoveryActionFor } from '@/lib/errors';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { RecordingIndicator } from '../components/RecordingIndicator';
import { VoiceRecordingControls } from '../components/VoiceRecordingControls';
import { RECORDING_STATUS } from '../types';

const ERROR_SNACKBAR_DURATION_MS = 6000;
const SUCCESS_SNACKBAR_DURATION_MS = 3000;

/**
 * SCR_MEAL_002 — VoiceRecording (US-1.2).
 *
 * Main Flow: ready → record → finish, then the recording is handed over as input for AI processing
 * (US-2.1). Cancelling returns to SCR_MEAL_001 without creating a meal (BR-US1.2-1); permission and
 * recording failures show MEAL-004 / MEAL-005 / SYS-001 and then return to SCR_MEAL_001 (§10).
 */
export function VoiceRecordingScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { status, durationMillis, canFinish, isBusy, errorCode, start, finish, cancel } =
    useVoiceRecorder();

  const returnToLogMealHome = () => router.back();

  const handleCancel = () => {
    cancel();
    // §10: cancelling returns to SCR_MEAL_001 immediately, with no error shown.
    returnToLogMealHome();
  };

  const handleRecordingReady = () => {
    // TODO(US-2.1): replace with router.replace('/log-meal/processing') once SCR_AI_001 exists.
    // The recording itself already sits in `useMealStore` as the input for AI processing.
    returnToLogMealHome();
  };

  return (
    <View className="flex-1" testID="voice-recording-screen">
      <Appbar.Header>
        <Appbar.BackAction onPress={handleCancel} testID="voice-recording-back-btn" />
        <Appbar.Content title={t('meal.voice.title')} />
      </Appbar.Header>

      <View
        className="flex-1 justify-between px-6 pt-10"
        style={{ paddingBottom: insets.bottom + 24 }}
      >
        <RecordingIndicator status={status} durationMillis={durationMillis} />
        <VoiceRecordingControls
          status={status}
          canFinish={canFinish}
          isBusy={isBusy}
          onStart={start}
          onFinish={finish}
          onCancel={handleCancel}
        />
      </View>

      <Snackbar
        visible={errorCode !== null}
        onDismiss={returnToLogMealHome}
        duration={ERROR_SNACKBAR_DURATION_MS}
        action={
          // BR-US1.2-4: MEAL-004 carries RecoveryAction = OPEN_OS_SETTINGS; read it off the code
          // instead of comparing against a hardcoded code here.
          errorCode !== null && recoveryActionFor(errorCode) === RECOVERY_ACTIONS.OPEN_OS_SETTINGS
            ? {
                label: t('common.openSettings'),
                onPress: () => Linking.openSettings(),
              }
            : undefined
        }
        testID="voice-recording-error-snackbar"
      >
        {errorCode === null ? '' : t(errorMessageKey(errorCode))}
      </Snackbar>

      <Snackbar
        visible={status === RECORDING_STATUS.completed}
        onDismiss={handleRecordingReady}
        duration={SUCCESS_SNACKBAR_DURATION_MS}
        testID="voice-recording-ready-snackbar"
      >
        {t('meal.voice.readyForAi')}
      </Snackbar>
    </View>
  );
}
