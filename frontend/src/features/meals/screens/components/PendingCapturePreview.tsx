import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button, Card, Text } from 'react-native-paper';
import type { CapturedMealImage } from '../../types';

interface PendingCapturePreviewProps {
  image: CapturedMealImage;
  onDiscard: () => void;
}

/**
 * Shows the compressed image that is ready to be handed to AI processing (US-2.1).
 *
 * US-1.1 ends here: nothing is written to the database until AI processing
 * succeeds (BR-US1.1-3), which is why the card states the meal is not saved yet.
 */
export function PendingCapturePreview({ image, onDiscard }: PendingCapturePreviewProps) {
  const { t } = useTranslation();

  const sourceLabel =
    image.source === 'camera'
      ? t('meal.capturePreview.sourceCamera')
      : t('meal.capturePreview.sourceLibrary');

  return (
    <Card testID="meal-capture-preview">
      <Card.Content className="gap-3">
        <Text variant="titleMedium">{t('meal.capturePreview.title')}</Text>

        <Image
          source={{ uri: image.uri }}
          className="h-48 w-full rounded-lg"
          contentFit="cover"
          transition={150}
          testID="meal-capture-preview-image"
        />

        <View className="gap-1">
          <Text variant="bodySmall">{sourceLabel}</Text>
          <Text variant="bodySmall">{t('meal.capturePreview.aiPending')}</Text>
        </View>
      </Card.Content>

      <Card.Actions>
        <Button mode="text" onPress={onDiscard} testID="meal-discard-capture-btn">
          {t('meal.capturePreview.discard')}
        </Button>
      </Card.Actions>
    </Card>
  );
}
