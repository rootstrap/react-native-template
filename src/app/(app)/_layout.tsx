<<<<<<< HEAD
import type { ColorValue } from 'react-native';
import { Link, Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/components/providers/auth';
import { Pressable, Text } from '@/components/ui';
import {
  Feed as FeedIcon,
  Settings as SettingsIcon,
  Style as StyleIcon,
} from '@/components/ui/icons';
import { useIsFirstTime } from '@/lib';

type TabBarIconProps = { color: ColorValue };

function renderFeedIcon({ color }: TabBarIconProps) {
  return <FeedIcon color={color} />;
}

function renderStyleIcon({ color }: TabBarIconProps) {
  return <StyleIcon color={color} />;
}

function renderSettingsIcon({ color }: TabBarIconProps) {
  return <SettingsIcon color={color} />;
}

function renderCreateNewPostLink() {
  return <CreateNewPostLink />;
}

export default function TabLayout() {
  const { isAuthenticated, ready } = useAuth();
  const [isFirstTime] = useIsFirstTime();
  const { t } = useTranslation();
=======
import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { useTheme } from 'expo-router/react-navigation';
import * as React from 'react';
import { I18nManager } from 'react-native';

import palette from '@/components/ui/colors';
import { useAuthStore as useAuth } from '@/features/auth/use-auth-store';
import { useIsFirstTime } from '@/lib/hooks/use-is-first-time';
import { translate } from '@/lib/i18n';

export default function TabLayout() {
  const status = useAuth(state => state.status);
  const [isFirstTime] = useIsFirstTime();
  const { colors, dark } = useTheme();
>>>>>>> 004452d

  if (isFirstTime) {
    return <Redirect href="/onboarding" />;
  }
  if (!isAuthenticated && ready) {
    return <Redirect href="/sign-in" />;
  }
  return (
<<<<<<< HEAD
    <Tabs>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.feed'),
          tabBarIcon: renderFeedIcon,
          headerRight: renderCreateNewPostLink,
          tabBarButtonTestID: 'feed-tab',
        }}
      />
      <Tabs.Screen
        name="style"
        options={{
          title: t('tabs.style'),
          tabBarIcon: renderStyleIcon,
          tabBarButtonTestID: 'style-tab',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: t('settings.title'),
          tabBarIcon: renderSettingsIcon,
          tabBarButtonTestID: 'settings-tab',
        }}
      />
    </Tabs>
  );
}

function CreateNewPostLink() {
  const { t } = useTranslation();

  return (
    <Link href="/feed/add-post" asChild>
      <Pressable>
        <Text className="px-3 text-primary-300">{t('tabs.create')}</Text>
      </Pressable>
    </Link>
=======
    <NativeTabs
      tintColor={colors.primary}
      // Android only: iOS 26+ draws its own tab bar background.
      backgroundColor={colors.card}
      indicatorColor={dark ? palette.charcoal[700] : palette.primary[50]}
      // iOS follows the device language, not `I18nManager`, so pass the app's direction.
      unstable_nativeProps={{ direction: I18nManager.isRTL ? 'rtl' : 'ltr' }}
    >
      <NativeTabs.Trigger name="(feed)" testID="feed-tab">
        <NativeTabs.Trigger.Icon sf="doc.text.fill" md="article" />
        <NativeTabs.Trigger.Label>{translate('tabs.feed')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="style" testID="style-tab">
        <NativeTabs.Trigger.Icon sf="circle.grid.2x2.fill" md="grid_view" />
        <NativeTabs.Trigger.Label>{translate('tabs.style')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings" testID="settings-tab">
        <NativeTabs.Trigger.Icon sf="gearshape.fill" md="settings" />
        <NativeTabs.Trigger.Label>{translate('tabs.settings')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
>>>>>>> 004452d
  );
}
