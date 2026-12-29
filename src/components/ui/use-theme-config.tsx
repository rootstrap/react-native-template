import type { Theme } from 'expo-router/react-navigation';
<<<<<<< HEAD:src/lib/use-theme-config.tsx
import { DarkTheme as _DarkTheme, DefaultTheme } from 'expo-router';
import { useColorScheme } from 'nativewind';
=======
import { DarkTheme as _DarkTheme, DefaultTheme } from 'expo-router/react-navigation';
import { useUniwind } from 'uniwind';
>>>>>>> 004452d:src/components/ui/use-theme-config.tsx

import colors from '@/components/ui/colors';

export const DarkTheme: Theme = {
  ..._DarkTheme,
  colors: {
    ..._DarkTheme.colors,
    primary: colors.primary[200],
    background: colors.charcoal[950],
    text: colors.charcoal[100],
    border: colors.charcoal[500],
    card: colors.charcoal[850],
  },
};

export const LightTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary[400],
    background: colors.white,
  },
};

export function useThemeConfig() {
  const { theme } = useUniwind();

<<<<<<< HEAD:src/lib/use-theme-config.tsx
  if (colorScheme === 'dark') {
=======
  if (theme === 'dark')
>>>>>>> 004452d:src/components/ui/use-theme-config.tsx
    return DarkTheme;
  }

  return LightTheme;
}
