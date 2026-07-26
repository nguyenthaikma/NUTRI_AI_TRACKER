import { View } from 'react-native';
import { Text } from 'react-native-paper';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useTranslation } from 'react-i18next';
import { BRAND_COLOR } from '@/theme/tokens';
import { formatDurationMmSs } from '@/lib/duration';
import { RECORDING_STATUS, type RecordingStatus } from '../types';

/** US-1.2_spec.md §10: SCR_MEAL_002 must clearly show the "recording" state (running timer). */
const STATUS_LABEL_KEYS = {
  [RECORDING_STATUS.idle]: 'meal.voice.statusReady',
  [RECORDING_STATUS.recording]: 'meal.voice.statusRecording',
  [RECORDING_STATUS.completed]: 'meal.voice.statusCompleted',
} satisfies Record<RecordingStatus, string>;

interface RecordingIndicatorProps {
  status: RecordingStatus;
  durationMillis: number;
}

export function RecordingIndicator({ status, durationMillis }: RecordingIndicatorProps) {
  const { t } = useTranslation();
  const isRecording = status === RECORDING_STATUS.recording;

  return (
    <View className="items-center gap-4" testID="voice-recording-indicator">
      <View
        className={`h-32 w-32 items-center justify-center rounded-full ${
          isRecording ? 'bg-brand' : 'bg-neutral-200'
        }`}
      >
        <MaterialCommunityIcons
          name={isRecording ? 'microphone' : 'microphone-outline'}
          size={64}
          color={isRecording ? '#FFFFFF' : BRAND_COLOR}
        />
      </View>
      <Text variant="displaySmall" testID="voice-recording-timer">
        {formatDurationMmSs(durationMillis)}
      </Text>
      <Text variant="bodyLarge" testID="voice-recording-status">
        {t(STATUS_LABEL_KEYS[status])}
      </Text>
    </View>
  );
}
