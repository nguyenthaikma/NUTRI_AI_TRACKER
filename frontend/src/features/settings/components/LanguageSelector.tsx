import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';
import { isAppLocale } from '@/i18n/appLocale';
import type { AppLocale, LanguageOption } from '../types';

/**
 * Exactly the two options of US-6.1_spec.md §8.5 (items 1-2). Module scope, so the array identity is
 * stable across renders — the labels themselves are resolved per render through `t()`, which is what
 * lets them follow a language switch (BR-US6.1-2).
 */
const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { value: 'vi', labelKey: 'settings.language.optionVi', testID: 'settings-language-vi-btn' },
  { value: 'en', labelKey: 'settings.language.optionEn', testID: 'settings-language-en-btn' },
];

interface LanguageSelectorProps {
  /** The language currently applied to the UI — this is the highlighted option (§10). */
  activeLocale: AppLocale;
  onSelect: (locale: AppLocale) => void;
  /** Blocks a second tap while the previous choice is still being saved. */
  disabled?: boolean;
}

/**
 * Language picker of SCR_SETTINGS_001.
 *
 * §10 UI Rules: two mutually exclusive options (Paper `SegmentedButtons` — only one value can be
 * selected), the active one clearly highlighted (selected segment plus a check mark plus the caption
 * below it), and no confirmation dialog — selecting applies straight away.
 */
export function LanguageSelector({
  activeLocale,
  onSelect,
  disabled = false,
}: LanguageSelectorProps) {
  const { t } = useTranslation();
  const activeOption = LANGUAGE_OPTIONS.find((option) => option.value === activeLocale);

  return (
    <View className="gap-2" testID="settings-language-selector">
      <SegmentedButtons
        value={activeLocale}
        onValueChange={(value) => {
          // Paper types the callback value as `string`; the guard keeps anything unexpected out.
          if (isAppLocale(value)) {
            onSelect(value);
          }
        }}
        buttons={LANGUAGE_OPTIONS.map((option) => ({
          value: option.value,
          label: t(option.labelKey),
          showSelectedCheck: true,
          disabled,
          testID: option.testID,
        }))}
      />

      {activeOption !== undefined && (
        <Text variant="bodySmall" testID="settings-active-language-hint">
          {t('settings.language.activeHint', { language: t(activeOption.labelKey) })}
        </Text>
      )}
    </View>
  );
}
