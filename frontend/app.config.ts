import type { ExpoConfig, ConfigContext } from 'expo/config';
import appJson from './app.json';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(appJson.expo as ExpoConfig),
  ...config,
  extra: {
    // AI provider API key — nhúng qua EAS Secrets tại build time, KHÔNG hardcode (NFR3, security.md)
    aiProviderApiKey: process.env.AI_PROVIDER_API_KEY ?? '',
  },
});
