<<<<<<< HEAD
import { NavigationBar } from 'expo-navigation-bar';
import { useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'nativewind';
import * as React from 'react';
import { Platform } from 'react-native';
=======
import { useIsFocused } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import * as React from 'react';
import { Platform } from 'react-native';
import { useUniwind } from 'uniwind';
>>>>>>> 004452d

type Props = { hidden?: boolean };
export function FocusAwareStatusBar({ hidden = false }: Props) {
  const isFocused = useIsFocused();
  const { theme } = useUniwind();

  if (Platform.OS === 'web') {
    return null;
  }

<<<<<<< HEAD
  if (!isFocused) {
    return null;
  }

  const style = colorScheme === 'light' ? 'dark' : 'light';

  return (
    <>
      <StatusBar style={style} hidden={hidden} />
      <NavigationBar style={style} hidden={hidden} />
    </>
  );
=======
  return isFocused
    ? (
        <StatusBar
          style={theme === 'light' ? 'dark' : 'light'}
          hidden={hidden}
        />
      )
    : null;
>>>>>>> 004452d
}
