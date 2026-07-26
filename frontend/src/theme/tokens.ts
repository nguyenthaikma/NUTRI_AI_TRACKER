import { MD3LightTheme } from 'react-native-paper';

export const BRAND_COLOR = '#FF7F50'; // Coral — SAD §6.5, dùng chung NativeWind + Paper

export const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: BRAND_COLOR,
  },
};
