import { renderRouter, screen } from 'expo-router/testing-library';

import RootLayout from '../../app/_layout';
import { useAuthProvider, useIsFirstTime } from '@/lib';

jest.mock('../../global.css', () => ({}), { virtual: true });
jest.mock('@/api/common/interceptors', () => jest.fn());
jest.mock('@/lib', () => ({
  loadSelectedTheme: jest.fn(),
  Providers: ({ children }: { children: React.ReactNode }) => children,
  translate: (key: string) => key,
  useAppStore: () => 'en',
  useAuthProvider: jest.fn(),
  useIsFirstTime: jest.fn(),
  useSetupReactQueryLifecycle: jest.fn(),
}));

const Empty = () => null;
const routes = {
  _layout: RootLayout,
  '(app)/index': Empty,
  onboarding: Empty,
  'sign-in': Empty,
  'sign-up': Empty,
  'forgot-password': Empty,
  'update-password': Empty,
  www: Empty,
};

describe('RootLayout guards', () => {
  it.each([
    { isFirstTime: true, isAuthenticated: false, path: '/onboarding' },
    { isFirstTime: false, isAuthenticated: false, path: '/sign-in' },
    { isFirstTime: false, isAuthenticated: true, path: '/' },
  ])('opens $path', async ({ isFirstTime, isAuthenticated, path }) => {
    jest.mocked(useIsFirstTime).mockReturnValue([isFirstTime, jest.fn()]);
    jest
      .mocked(useAuthProvider)
      .mockReturnValue({ isAuthenticated, loading: false, ready: true });

    await renderRouter(routes, { initialUrl: '/' });

    expect(screen).toHavePathname(path);
  });
});
