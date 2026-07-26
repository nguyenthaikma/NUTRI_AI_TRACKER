import { View } from 'react-native';
import { Button, HelperText } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { MIN_RECORDING_DURATION_SECONDS } from '../constants';
import { RECORDING_STATUS, type RecordingStatus } from '../types';

interface VoiceRecordingControlsProps {
  status: RecordingStatus;
  canFinish: boolean;
  isBusy: boolean;
  onStart: () => void;
  onFinish: () => void;
  onCancel: () => void;
}

/**
 * Recording actions for SCR_MEAL_002 (US-1.2_spec.md §8.5 items 2-3, §10 UI Rules):
 * "Kết thúc" only enables past the minimum duration; "Hủy" stays visible and enabled throughout.
 */
export function VoiceRecordingControls({
  status,
  canFinish,
  isBusy,
  onStart,
  onFinish,
  onCancel,
}: VoiceRecordingControlsProps) {
  const { t } = useTranslation();
  const isRecording = status === RECORDING_STATUS.recording;

  return (
    <View className="gap-3" testID="voice-recording-controls">
      {isRecording ? (
        <View>
          <Button
            mode="contained"
            icon="check"
            onPress={onFinish}
            disabled={!canFinish || isBusy}
            testID="voice-finish-btn"
          >
            {t('meal.voice.finishBtn')}
          </Button>
          <HelperText type="info" visible={!canFinish}>
            {t('meal.voice.minDurationHint', { seconds: MIN_RECORDING_DURATION_SECONDS })}
          </HelperText>
        </View>
      ) : (
        <Button
          mode="contained"
          icon="microphone"
          onPress={onStart}
          disabled={isBusy || status === RECORDING_STATUS.completed}
          testID="voice-start-btn"
        >
          {t('meal.voice.startBtn')}
        </Button>
      )}

      <Button mode="outlined" onPress={onCancel} disabled={isBusy} testID="voice-cancel-btn">
        {t('common.cancel')}
      </Button>
    </View>
  );
}
