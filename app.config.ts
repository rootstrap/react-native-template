import type { ConfigContext, ExpoConfig } from '@expo/config';

import type { AppIconBadgeConfig } from 'app-icon-badge/types';

<<<<<<< HEAD
import { ClientEnv, Env, parseAssociatedDomains } from './env';
=======
import 'tsx/cjs';

// adding lint exception as we need to import tsx/cjs before env.ts is imported
// eslint-disable-next-line perfectionist/sort-imports
import Env from './env';

const EXPO_ACCOUNT_OWNER = 'obytes';
const EAS_PROJECT_ID = 'c3e1075b-6fe7-4686-aa49-35b46a229044';
>>>>>>> 004452d

const appIconBadgeConfig: AppIconBadgeConfig = {
  enabled: Env.EXPO_PUBLIC_APP_ENV !== 'production',
  badges: [
    {
      text: Env.EXPO_PUBLIC_APP_ENV,
      type: 'banner',
      color: 'white',
    },
    {
      text: Env.EXPO_PUBLIC_VERSION.toString(),
      type: 'ribbon',
      color: 'white',
    },
  ],
};

const associatedDomains = parseAssociatedDomains(Env.ASSOCIATED_DOMAIN);
const hasAssociatedDomains = associatedDomains.length > 0;

// mode=developer skips Apple's CDN cache so non-production builds pick up AASA changes right away
const associatedDomainsIOS = hasAssociatedDomains
  ? associatedDomains.map(domain => `applinks:${domain}${Env.APP_ENV === 'production' ? '' : '?mode=developer'}`)
  : undefined;

const intentFiltersAndroid = hasAssociatedDomains
  ? [
      {
        action: 'VIEW',
        autoVerify: true,
        category: ['BROWSABLE', 'DEFAULT'],
        data: associatedDomains.flatMap(host => [
          { scheme: 'https', host },
          { scheme: 'http', host },
        ]),
      },
    ]
  : undefined;

const plugins: NonNullable<ExpoConfig['plugins']> = [
  [
    'expo-build-properties',
    {
      ios: {
        deploymentTarget: '16.4',
      },
    },
  ],
  [
    'expo-splash-screen',
    {
      backgroundColor: '#000000',
      image: './assets/splash-icon.png',
      imageWidth: 150,
    },
  ],
  [
    'expo-font',
    {
      fonts: ['./assets/fonts/Inter.ttf'],
    },
  ],
  'expo-dev-client',
  'expo-localization',
  ['expo-router', { sitemap: Env.APP_ENV !== 'production' }],
  ['app-icon-badge', appIconBadgeConfig],
];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
<<<<<<< HEAD
  name: Env.NAME,
  description: `${Env.NAME} Mobile App`,
  owner: Env.EXPO_ACCOUNT_OWNER,
  scheme: Env.SCHEME,
  slug: 'reactnativetemplate',
  version: Env.VERSION.toString(),
=======
  name: Env.EXPO_PUBLIC_NAME,
  description: `${Env.EXPO_PUBLIC_NAME} Mobile App`,
  owner: EXPO_ACCOUNT_OWNER,
  scheme: Env.EXPO_PUBLIC_SCHEME,
  slug: 'obytesapp',
  version: Env.EXPO_PUBLIC_VERSION.toString(),
>>>>>>> 004452d
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  updates: {
    fallbackToCacheTimeout: 0,
    url: `https://u.expo.dev/${Env.EAS_PROJECT_ID}`,
  },
  runtimeVersion: {
    policy: 'appVersion',
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
<<<<<<< HEAD
    bundleIdentifier: Env.BUNDLE_ID,
    config: {
      usesNonExemptEncryption: false,
=======
    bundleIdentifier: Env.EXPO_PUBLIC_BUNDLE_ID,
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
>>>>>>> 004452d
    },
    associatedDomains: associatedDomainsIOS,
  },
  experiments: {
    typedRoutes: true,
    reactCompiler: true,
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#2E3C4B',
    },
<<<<<<< HEAD
    package: Env.PACKAGE,
    intentFilters: intentFiltersAndroid,
=======
    package: Env.EXPO_PUBLIC_PACKAGE,
>>>>>>> 004452d
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
<<<<<<< HEAD
  plugins,
=======
  plugins: [
    [
      'expo-splash-screen',
      {
        backgroundColor: '#2E3C4B',
        image: './assets/splash-icon.png',
        imageWidth: 150,
      },
    ],
    [
      'expo-font',
      {
        ios: {
          fonts: [
            'node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf',
            'node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf',
            'node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf',
            'node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf',
          ],
        },
        android: {
          fonts: [
            {
              fontFamily: 'Inter',
              fontDefinitions: [
                {
                  path: 'node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf',
                  weight: 400,
                },
                {
                  path: 'node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf',
                  weight: 500,
                },
                {
                  path: 'node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf',
                  weight: 600,
                },
                {
                  path: 'node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf',
                  weight: 700,
                },
              ],
            },
          ],
        },
      },
    ],
    'expo-localization',
    'expo-router',
    ['app-icon-badge', appIconBadgeConfig],
    'expo-image',
    'expo-status-bar',
  ],
>>>>>>> 004452d
  extra: {
    eas: {
      projectId: EAS_PROJECT_ID,
    },
  },
});
