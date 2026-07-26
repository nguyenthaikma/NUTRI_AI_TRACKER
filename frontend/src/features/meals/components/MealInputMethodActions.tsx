import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, HelperText } from 'react-native-paper';

interface MealInputMethodActionsProps {
  onTakePhoto: () => void;
  onPickFromLibrary: () => void;
  /** Navigates to SCR_MEAL_002 (US-1.2). */
  onRecordVoice: () => void;
  /** Disables the entry actions while a capture is being processed. */
  disabled?: boolean;
}

/**
 * Entry actions of SCR_MEAL_001 (US-1.1 spec §8.5, US-1.2 spec §5 step 1).
 *
 * The two photo actions are peers, as required by the UI rules. Voice navigates to the recording
 * screen (US-1.2); text (US-1.3) stays disabled until that story ships — no screen to navigate to.
 */
export function MealInputMethodActions({
  onTakePhoto,
  onPickFromLibrary,
  onRecordVoice,
  disabled = false,
}: MealInputMethodActionsProps) {
  const { t } = useTranslation();

  return (
    <View className="gap-3" testID="meal-input-method-actions">
      <Button
        mode="contained"
        icon="camera"
        onPress={onTakePhoto}
        disabled={disabled}
        testID="meal-take-photo-btn"
      >
        {t('meal.logHome.takePhoto')}
      </Button>

      <Button
        mode="contained-tonal"
        icon="image-multiple"
        onPress={onPickFromLibrary}
        disabled={disabled}
        testID="meal-pick-library-btn"
      >
        {t('meal.logHome.pickFromLibrary')}
      </Button>

      <View className="mt-2 flex-row gap-3">
        <Button
          mode="outlined"
          icon="microphone"
          onPress={onRecordVoice}
          disabled={disabled}
          className="flex-1"
          testID="meal-voice-input-btn"
        >
          {t('meal.logHome.voiceInput')}
        </Button>

        <Button
          mode="outlined"
          icon="text-box-outline"
          disabled
          className="flex-1"
          testID="meal-text-input-btn"
        >
          {t('meal.logHome.textInput')}
        </Button>
      </View>

      <HelperText type="info" visible testID="meal-other-methods-hint">
        {t('meal.logHome.textInputUnavailable')}
      </HelperText>
    </View>
  );
}
