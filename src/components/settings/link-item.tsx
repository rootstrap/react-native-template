import { Link } from 'expo-router';
import type React from 'react';
import { type ReactNode } from 'react';
import { Platform } from 'react-native';

import { openLinkInBrowser, translate, type TxKeyPath } from '@/lib';

import { Item } from './item';

type LinkItemProps = {
  text: TxKeyPath;
  url: string;
  icon?: ReactNode;
};

// react-native-webview has no web support, so web opens the url in a new tab
export const LinkItem = ({
  text,
  url,
  icon,
}: LinkItemProps): React.JSX.Element =>
  Platform.OS === 'web' ? (
    <Item text={text} icon={icon} onPress={() => openLinkInBrowser(url)} />
  ) : (
    <Link
      asChild
      href={{ pathname: '/www', params: { url, title: translate(text) } }}
    >
      <Item text={text} icon={icon} />
    </Link>
  );
