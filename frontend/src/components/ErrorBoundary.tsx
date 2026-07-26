import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { View, Text } from 'react-native';
import { Button } from 'react-native-paper';
import i18n from '@/i18n';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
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
      return (
        <View className="flex-1 items-center justify-center gap-4 p-4">
          <Text>{i18n.t('common.errorBoundary.title')}</Text>
          <Button mode="contained" onPress={() => this.setState({ hasError: false })}>
            {i18n.t('common.errorBoundary.retry')}
          </Button>
        </View>
      );
    }

    return this.props.children;
  }
}
