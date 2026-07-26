import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ActivityIndicator } from 'react-native-paper';
import { useBootstrapLocale } from '../hooks/useBootstrapLocale';

interface LocaleBootGateProps {
  children: ReactNode;
}

/**
 * Holds the very first render back until the saved language has been applied (AC-2, BR-US6.1-3).
 *
 * Reading the key-value store is asynchronous, so without this gate the app would paint one frame in
 * the boot language and then swap — the visible flash of the wrong language. The placeholder shows a
 * spinner and no text at all, so it needs no language of its own.
 *
 * There is no error branch: the Repository turns an unreadable store into "no saved choice", so the
 * query always resolves and the app is never hidden behind this gate (§6 defines an error path for
 * the write only).
 */
export function LocaleBootGate({ children }: LocaleBootGateProps) {
  const { isPending } = useBootstrapLocale();

  if (isPending) {
    return (
      <View className="flex-1 items-center justify-center" testID="locale-boot-gate-loading">
        <ActivityIndicator />
      </View>
    );
  }

  return <>{children}</>;
}
