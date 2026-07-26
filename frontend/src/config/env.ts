import Constants from 'expo-constants';

export const env = {
  aiProviderApiKey: (Constants.expoConfig?.extra?.aiProviderApiKey as string) ?? '',
} as const;
