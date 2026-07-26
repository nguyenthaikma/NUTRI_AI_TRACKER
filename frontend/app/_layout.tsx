import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider } from 'react-native-paper';
import { QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { queryClient } from '@/config/queryClient';
import { paperTheme } from '@/theme/tokens';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LocaleBootGate } from '@/features/settings/components/LocaleBootGate';
import '@/i18n';
import '../global.css';

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <PaperProvider theme={paperTheme}>
            <StatusBar style="auto" />
            {/* No screen renders before the saved language is applied (US-6.1, BR-US6.1-3). */}
            <LocaleBootGate>
              <Stack screenOptions={{ headerShown: false }} />
            </LocaleBootGate>
          </PaperProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
