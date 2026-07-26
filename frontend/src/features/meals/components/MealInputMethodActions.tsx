import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, HelperText } from 'react-native-paper';

interface MealInputMethodActionsProps {
  onTakePhoto: () => void;
  onPickFromLibrary: () => void;
  /** Disables the entry actions while a capture is being processed. */
  disabled?: boolean;
}

/**
 * Entry actions of SCR_MEAL_001 (US-1.1 spec §8.5).
 *
 * The two photo actions are peers, as required by the UI rules. Voice (US-1.2)
 * and text (US-1.3) are shown as the remaining input methods but stay disabled
 * until those stories ship — no screen exists to navigate to yet.
 */
export function MealInputMethodActions({
  onTakePhoto,
  onPickFromLibrary,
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
          disabled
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
        {t('meal.logHome.otherMethodsUnavailable')}
      </HelperText>
    </View>
  );
}
