import { View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

/**
 * SCR_MEAL_001 — LogMealHome, the meal logging entry point (PRD §6.3, screen-list.md).
 *
 * US-1.2 owns only the voice entry point. The photo entry points (US-1.1) and the text entry point
 * (US-1.3) are added by their own FE tasks, which extend the action list below.
 */
export function LogMealHomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View
      className="flex-1 px-6"
      style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}
      testID="log-meal-home-screen"
    >
      <View className="gap-2">
        <Text variant="headlineMedium">{t('meal.logHome.title')}</Text>
        <Text variant="bodyMedium">{t('meal.logHome.subtitle')}</Text>
      </View>

      <View className="mt-10 gap-3">
        <Button
          mode="contained"
          icon="microphone"
          onPress={() => router.push('/log-meal/voice')}
          testID="log-meal-voice-btn"
        >
          {t('meal.logHome.voiceOption')}
        </Button>
      </View>
    </View>
  );
}
