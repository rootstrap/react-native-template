import type { ConfigContext, ExpoConfig } from '@expo/config';
import type { AppIconBadgeConfig } from 'app-icon-badge/types';

import { ClientEnv, Env, parseAssociatedDomains } from './env';

const appIconBadgeConfig: AppIconBadgeConfig = {
  enabled: Env.APP_ENV !== 'production',
  badges: [
    {
      text: Env.APP_ENV,
      type: 'banner',
      color: 'white',
    },
    {
      text: Env.VERSION.toString(),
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
  name: Env.NAME,
  description: `${Env.NAME} Mobile App`,
  owner: Env.EXPO_ACCOUNT_OWNER,
  scheme: Env.SCHEME,
  slug: 'reactnativetemplate',
  version: Env.VERSION.toString(),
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
    bundleIdentifier: Env.BUNDLE_ID,
    config: {
      usesNonExemptEncryption: false,
    },
    associatedDomains: associatedDomainsIOS,
  },
  experiments: {
    typedRoutes: true,
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#2E3C4B',
    },
    package: Env.PACKAGE,
    intentFilters: intentFiltersAndroid,
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro',
  },
  plugins,
  extra: {
    ...ClientEnv,
    eas: {
      projectId: Env.EAS_PROJECT_ID,
    },
  },
});
