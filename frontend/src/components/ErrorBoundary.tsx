import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { View, Text } from 'react-native';
import { Button } from 'react-native-paper';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

interface FallbackProps {
  onRetry: () => void;
}

/**
 * Split out as a function component on purpose: `useTranslation()` subscribes to `languageChanged`,
 * so the fallback follows a language switch like every other mounted UI (US-6.1, BR-US6.1-2).
 * Calling `i18n.t()` inside the class `render()` would freeze this text in whichever language was
 * active when the error was caught.
 */
function ErrorBoundaryFallback({ onRetry }: FallbackProps) {
  const { t } = useTranslation();

  return (
    <View className="flex-1 items-center justify-center gap-4 p-4">
      <Text>{t('common.errorBoundary.title')}</Text>
      <Button mode="contained" onPress={onRetry} testID="error-boundary-retry-btn">
        {t('common.errorBoundary.retry')}
      </Button>
    </View>
  );
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorBoundaryFallback onRetry={() => this.setState({ hasError: false })} />;
    }

    return this.props.children;
  }
}
