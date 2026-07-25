# Component Patterns

Quick-reference patterns for React Native (Expo) components trong dự án này.

## Route File Pattern (Expo Router)

Route file trong `app/` luôn MỎNG — chỉ render Screen component từ feature module.

```tsx
// app/meal/[id].tsx
import { useLocalSearchParams } from 'expo-router';
import { MealDetailScreen } from '@/features/meals/screens/MealDetailScreen';

export default function MealDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MealDetailScreen mealId={id} />;
}
```

## Screen Component Pattern

```tsx
// features/meals/screens/MealListScreen.tsx
import { View, FlatList } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { useGetMealsByDate } from '../hooks/useGetMealsByDate';
import { MealListItem } from '../components/MealListItem';

interface MealListScreenProps {
  date: string;
}

export function MealListScreen({ date }: MealListScreenProps) {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetMealsByDate(date);

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center" testID="meal-list-loading">
        <ActivityIndicator />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center p-4" testID="meal-list-error">
        <Text>{t('common.error')}</Text>
      </View>
    );
  }

  return (
    <View className="flex-1" testID="meal-list-screen">
      <FlatList
        data={data ?? []}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <MealListItem meal={item} />}
        contentContainerClassName="gap-2 p-4"
        ListEmptyComponent={<Text testID="meal-list-empty">{t('meal.emptyState')}</Text>}
      />
    </View>
  );
}
```

## List Pattern (FlatList thay cho Data Table)

> RN không có khái niệm HTML `<table>` — dùng `FlatList`/`SectionList` + component hàng tự thiết kế (Paper `Card`/`List.Item`).

```tsx
// features/meals/components/MealListItem.tsx
import { Card, Text } from 'react-native-paper';
import { View } from 'react-native';
import { Image } from 'expo-image'; // KHÔNG import Image từ 'react-native'
import { useTranslation } from 'react-i18next';
import type { Meal } from '../types';

interface MealListItemProps {
  meal: Meal;
}

export function MealListItem({ meal }: MealListItemProps) {
  const { t } = useTranslation();

  return (
    <Card testID={`meal-item-${meal.id}`} className="p-2">
      <Card.Content className="flex-row gap-3 items-center">
        <Image
          source={{ uri: meal.imageUri }}
          className="h-14 w-14 rounded-btn"
          contentFit="cover"
          transition={150}
          testID={`meal-item-image-${meal.id}`}
        />
        <View className="flex-1 flex-row justify-between">
          <Text variant="titleMedium">{meal.foodName}</Text>
          <Text variant="bodySmall">
            {Boolean(meal.calories) && t('meal.caloriesValue', { value: meal.calories })}
          </Text>
        </View>
      </Card.Content>
    </Card>
  );
}
```

> `expo-image` cache ảnh mặc định — không cần tự viết cache logic. `contentFit="cover"` thay cho CSS `object-fit`. Trong `FlatList`, mỗi `MealListItem` nhận `meal` (object) làm prop duy nhất thay đổi theo item — không truyền thêm style object/array literal tạo mới mỗi render (xem `common-mistakes-frontend.md`).

## Modal / Dialog Pattern (React Native Paper)

```tsx
import { Portal, Dialog, Button, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';

interface RepromptDialogProps {
  visible: boolean;
  onDismiss: () => void;
  onSubmit: (correctionText: string) => void;
}

export function RepromptDialog({ visible, onDismiss, onSubmit }: RepromptDialogProps) {
  const { t } = useTranslation();

  return (
    <Portal>
      <Dialog visible={visible} onDismiss={onDismiss} testID="reprompt-dialog">
        <Dialog.Title>{t('meal.repromptTitle')}</Dialog.Title>
        <Dialog.Content>
          <Text>{t('meal.repromptHint')}</Text>
          {/* form fields */}
        </Dialog.Content>
        <Dialog.Actions>
          <Button onPress={onDismiss} testID="reprompt-cancel-btn">
            {t('common.cancel')}
          </Button>
          <Button onPress={() => onSubmit('...')} testID="reprompt-submit-btn">
            {t('common.submit')}
          </Button>
        </Dialog.Actions>
      </Dialog>
    </Portal>
  );
}

// Usage in parent screen
function ProcessingScreen() {
  const [dialogVisible, setDialogVisible] = useState(false);

  return (
    <>
      <Button onPress={() => setDialogVisible(true)} testID="open-reprompt-btn">
        {t('meal.repromptBtn')}
      </Button>
      <RepromptDialog
        visible={dialogVisible}
        onDismiss={() => setDialogVisible(false)}
        onSubmit={handleReprompt}
      />
    </>
  );
}
```

> `<Portal>` bắt buộc để Dialog render đúng layer (tương tự portal overlay của shadcn `Dialog` trên web) — PHẢI có `<PaperProvider>` bọc app ở `app/_layout.tsx` để Portal hoạt động.

## Dropdown / Select Pattern (React Native Paper Menu)

> RN không có `<select>` native theo nghĩa web — dùng `Menu` (anchor + items) cho dropdown ngắn, hoặc màn hình picker riêng cho danh sách dài.

```tsx
import { useState } from 'react';
import { Menu, Button } from 'react-native-paper';

interface MealTypeMenuProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}

export function MealTypeMenu({ value, onChange, options }: MealTypeMenuProps) {
  const [visible, setVisible] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <Menu
      visible={visible}
      onDismiss={() => setVisible(false)}
      anchor={
        <Button onPress={() => setVisible(true)} testID="meal-type-menu-trigger">
          {selected?.label ?? ''}
        </Button>
      }
    >
      {options.map((opt) => (
        <Menu.Item
          key={opt.value}
          title={opt.label}
          onPress={() => {
            onChange(opt.value);
            setVisible(false);
          }}
          testID={`meal-type-option-${opt.value}`}
        />
      ))}
    </Menu>
  );
}

// React Hook Form integration (dùng Controller — Paper component không phải uncontrolled input)
import { Controller } from 'react-hook-form';

<Controller
  name="mealType"
  control={control}
  render={({ field }) => (
    <MealTypeMenu value={field.value} onChange={field.onChange} options={mealTypeOptions} />
  )}
/>;
```

## Key Rules

- **Route file mỏng** — logic thật nằm trong `screens/`, route file chỉ render + lấy route param
- **`testID` trên mọi phần tử tương tác** — thay cho `data-testid` của web (React Native Testing Library và công cụ automation RN đọc `testID`, không phải `data-testid`)
- **NativeWind `className`** cho layout/spacing (`flex-1`, `p-4`, `gap-2`) — **Paper component** cho widget phức tạp (Button, Dialog, Menu, TextInput, Snackbar, Card)
- **`Portal` bắt buộc** cho Dialog/Modal — cần `PaperProvider` ở root layout
- **`Menu` cho dropdown ngắn** (< ~10 item cố định); danh sách dài/động (vd. chọn ngày trong lịch sử) nên có màn hình/picker riêng thay vì nhồi vào Menu
- **`@expo/vector-icons` (`MaterialCommunityIcons`)** — không dùng icon library khác, khớp mặc định của Paper
- **`FlatList`** cho danh sách — không dùng `.map()` render trực tiếp trong `ScrollView` khi danh sách có thể dài (mất virtualization)
- **`expo-image`** (không phải RN `Image`) cho mọi ảnh hiển thị — cache/placeholder mặc định
- **`Pressable`** khi cần touchable ngoài Paper `<Button>` — không dùng `TouchableOpacity`
- **Loading/error state luôn hiển thị rõ ràng** — không ẩn toàn bộ UI khi lỗi (theo NFR1, không có offline queue nên cần feedback rõ)
