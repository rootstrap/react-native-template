import type { NativeStackNavigationOptions } from 'expo-router';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as React from 'react';
import { Platform, StyleSheet } from 'react-native';
import FlashMessage from 'react-native-flash-message';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { APIProvider } from '@/api';

import interceptors from '@/api/common/interceptors';
import { rememberProtectedLink } from '@/app/+native-intent';
import { AnalyticsProvider } from '@/components/providers/analytics';
import { useAnalyticsScreenTracking, useAnalyticsSessionReset } from '@/components/providers/analytics-tracking';
import { AuthProvider, hasValidSession, useAuth } from '@/components/providers/auth';
import { consoleAnalyticsProvider, hydrateAuth, loadSelectedTheme, useIsFirstTime } from '@/lib';
import { AUTH_SCREENS, AUTHENTICATED_SCREENS, isOnScreen, toReturnToPath } from '@/lib/auth/deep-link-path';
import { getFallbackRoute } from '@/lib/auth/get-fallback-route';
import { clearPendingDeepLink, usePendingDeepLink } from '@/lib/auth/pending-deep-link';
import { useSyncLanguageWithOS } from '@/lib/i18n';
import { useThemeConfig } from '@/lib/use-theme-config';
// Import  global CSS file
import '../../global.css';

export { ErrorBoundary } from 'expo-router';

export const unstable_settings = {
  anchor: '(app)',
};

hydrateAuth();
loadSelectedTheme();
interceptors();
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  rememberProtectedLink(window.location.href);
}
// Analytics providers the app reports to. Add real vendor adapters here.
const analyticsProviders = [consoleAnalyticsProvider];
// Prevent the splash screen from auto-hiding before asset loading is complete.
void SplashScreen.preventAutoHideAsync();
// Set the animation options. This is optional.
SplashScreen.setOptions({
  duration: 500,
  fade: true,
});

const GUARDED_SCREEN_OPTIONS: Readonly<Partial<Record<string, NativeStackNavigationOptions>>> = {
  '(app)': { headerShown: false },
  'sign-in': { headerShown: false },
};

function renderGuardedScreens(screens: ReadonlyArray<string>) {
  return screens.map(name => (
    <Stack.Screen key={name} name={name} options={GUARDED_SCREEN_OPTIONS[name]} />
  ));
}

function AnalyticsTrackers() {
  useAnalyticsSessionReset();
  useAnalyticsScreenTracking();
  return null;
}

function useOpenPendingDeepLink({ isAuthenticated, isFirstTime }: { isAuthenticated: boolean; isFirstTime: boolean }) {
  const router = useRouter();
  const segments: ReadonlyArray<string> = useSegments();
  const pendingDeepLink = usePendingDeepLink.use.path();

  React.useEffect(() => {
    if (pendingDeepLink === null) {
      return;
    }
    if (isFirstTime) {
      clearPendingDeepLink();
      return;
    }
    if (isAuthenticated && hasValidSession() && segments[0] === '(app)') {
      clearPendingDeepLink();
      const returnTo = toReturnToPath(pendingDeepLink);
      if (returnTo !== null) {
        router.push(returnTo);
      }
      return;
    }
    const isWaitingForLogin = segments.length === 0
      || isOnScreen(segments, AUTH_SCREENS)
      || isOnScreen(segments, AUTHENTICATED_SCREENS);
    if (!isWaitingForLogin) {
      clearPendingDeepLink();
    }
  }, [isAuthenticated, isFirstTime, pendingDeepLink, router, segments]);
}

function GuardedStack() {
  const { isAuthenticated } = useAuth();
  const [isFirstTime] = useIsFirstTime();
  const fallbackRoute = getFallbackRoute({ isFirstTime, isAuthenticated });
  useOpenPendingDeepLink({ isAuthenticated, isFirstTime });

  return (
    <>
      <AnalyticsTrackers />
      <Stack>
        <Stack.Protected guard={isFirstTime} redirectTo={fallbackRoute}>
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        </Stack.Protected>

        <Stack.Protected guard={isAuthenticated} redirectTo={fallbackRoute}>
          {renderGuardedScreens(AUTHENTICATED_SCREENS)}
        </Stack.Protected>

        <Stack.Protected guard={!isAuthenticated} redirectTo={fallbackRoute}>
          {renderGuardedScreens(AUTH_SCREENS)}
        </Stack.Protected>

        <Stack.Screen
          name="www"
          options={{
            presentation: 'modal',
            title: '',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  useSyncLanguageWithOS();

  return (
    <Providers>
      <RouterContent />
    </Providers>
  );
}

function RouterContent() {
  const { ready } = useAuth();

  React.useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  return <GuardedStack />;
}

function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  const theme = useThemeConfig();

  return (
    <GestureHandlerRootView
      style={styles.container}
      className={theme.dark ? `dark` : undefined}
    >
      <KeyboardProvider>
        <ThemeProvider value={theme}>
          <APIProvider>
            <AuthProvider>
              <AnalyticsProvider providers={analyticsProviders}>
                <BottomSheetModalProvider>
                  {children}
                  <FlashMessage position="top" />
                </BottomSheetModalProvider>
              </AnalyticsProvider>
            </AuthProvider>
          </APIProvider>
        </ThemeProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
