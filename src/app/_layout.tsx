<<<<<<< HEAD
import type { NativeStackNavigationOptions } from 'expo-router';

import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { Stack, ThemeProvider, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import * as React from 'react';
import { Platform, StyleSheet } from 'react-native';
=======
import type { ViewProps } from 'react-native';
import type { EdgeInsets } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';

import { Stack } from 'expo-router';
import { ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import * as React from 'react';
import { I18nManager, StyleSheet } from 'react-native';
>>>>>>> 004452d
import FlashMessage from 'react-native-flash-message';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaListener, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Uniwind } from 'uniwind';
import { useThemeConfig } from '@/components/ui/use-theme-config';
import { hydrateAuth } from '@/features/auth/use-auth-store';

<<<<<<< HEAD
import interceptors from '@/api/common/interceptors';
import { rememberProtectedLink } from '@/app/+native-intent';
import { AnalyticsProvider } from '@/components/providers/analytics';
import { useAnalyticsScreenTracking, useAnalyticsSessionReset } from '@/components/providers/analytics-tracking';
import { AuthProvider, hasValidSession, useAuth } from '@/components/providers/auth';
import { consoleAnalyticsProvider, hydrateAuth, loadSelectedTheme, useIsFirstTime } from '@/lib';
import { AUTH_SCREENS, AUTHENTICATED_SCREENS, isOnScreen, ONBOARDING_SCREENS, toReturnToPath } from '@/lib/auth/deep-link-path';
import { getFallbackRoute } from '@/lib/auth/get-fallback-route';
import { clearPendingDeepLink, usePendingDeepLink } from '@/lib/auth/pending-deep-link';
import { useSyncLanguageWithOS } from '@/lib/i18n';
import { useThemeConfig } from '@/lib/use-theme-config';
=======
import { APIProvider } from '@/lib/api';
import { loadSelectedTheme } from '@/lib/hooks/use-selected-theme';
>>>>>>> 004452d
// Import  global CSS file
import '../global.css';

export { ErrorBoundary } from 'expo-router';

// eslint-disable-next-line react-refresh/only-export-components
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

function useOpenPendingDeepLink({ isAuthenticated }: { isAuthenticated: boolean }) {
  const router = useRouter();
  const segments: ReadonlyArray<string> = useSegments();
  const pendingDeepLink = usePendingDeepLink.use.path();

  React.useEffect(() => {
    if (pendingDeepLink === null) {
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
      || isOnScreen(segments, ONBOARDING_SCREENS)
      || isOnScreen(segments, AUTH_SCREENS)
      || isOnScreen(segments, AUTHENTICATED_SCREENS);
    if (!isWaitingForLogin) {
      clearPendingDeepLink();
    }
  }, [isAuthenticated, pendingDeepLink, router, segments]);
}

function GuardedStack() {
  const { isAuthenticated } = useAuth();
  const [isFirstTime] = useIsFirstTime();
  const fallbackRoute = getFallbackRoute({ isFirstTime, isAuthenticated });
  useOpenPendingDeepLink({ isAuthenticated });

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
<<<<<<< HEAD
  useSyncLanguageWithOS();

  return (
    <Providers>
      <RouterContent />
=======
  const hasHiddenSplashRef = React.useRef(false);

  const onLayoutRootView = React.useCallback(() => {
    if (hasHiddenSplashRef.current) {
      return;
    }

    hasHiddenSplashRef.current = true;
    SplashScreen.hide();
  }, []);

  return (
    <Providers onLayout={onLayoutRootView}>
      {/* iOS 26+ headers are transparent by default since SDK 58. Keep them opaque so content starts below the header. */}
      <Stack screenOptions={{ headerTransparent: false }}>
        <Stack.Screen name="(app)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack>
>>>>>>> 004452d
    </Providers>
  );
}

<<<<<<< HEAD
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

=======
// React Native swaps left and right padding in RTL. Insets are physical screen edges,
// so swap them first to keep the padding on the correct side.
function updateUniwindInsets(insets: EdgeInsets) {
  Uniwind.updateInsets(
    I18nManager.isRTL
      ? { ...insets, left: insets.right, right: insets.left }
      : insets,
  );
}

function Providers({
  children,
  onLayout,
}: {
  children: React.ReactNode;
  onLayout: ViewProps['onLayout'];
}) {
  const theme = useThemeConfig();
  // Edge-to-edge is always on (SDK 55+), so offset flash messages by the real status bar inset.
  const insets = useSafeAreaInsets();
>>>>>>> 004452d
  return (
    <GestureHandlerRootView
      onLayout={onLayout}
      style={styles.container}
      // eslint-disable-next-line better-tailwindcss/no-unknown-classes
      className={theme.dark ? `dark` : undefined}
    >
      <KeyboardProvider>
<<<<<<< HEAD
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
=======
        {/* Gives Uniwind the real insets, so classes like `px-safe` work. */}
        <SafeAreaListener onChange={({ insets }) => updateUniwindInsets(insets)}>
          <ThemeProvider value={theme}>
            <APIProvider>
              <BottomSheetModalProvider>
                {children}
                <FlashMessage position="top" statusBarHeight={insets.top} />
              </BottomSheetModalProvider>
            </APIProvider>
          </ThemeProvider>
        </SafeAreaListener>
>>>>>>> 004452d
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
