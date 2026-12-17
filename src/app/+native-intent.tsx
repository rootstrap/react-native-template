import type { Href, NativeIntent } from 'expo-router';

import { hasValidSession, syncSession } from '@/components/providers/auth';
import { toAppPath, toReturnToPath } from '@/lib/auth/deep-link-path';
import { getFallbackRoute } from '@/lib/auth/get-fallback-route';
import { clearPendingDeepLink, setPendingDeepLink } from '@/lib/auth/pending-deep-link';
import { getIsFirstTime } from '@/lib/hooks/use-is-first-time';

type RedirectSystemPathEvent = Parameters<NonNullable<NativeIntent['redirectSystemPath']>>[0];

export function rememberProtectedLink(url: string): Extract<Href, string> | null {
  try {
    const returnTo = toReturnToPath(toAppPath(url));
    if (returnTo === null || hasValidSession()) {
      clearPendingDeepLink();
      return null;
    }

    syncSession();
    // Remember the link even on first launch: the user still has to go through onboarding and sign-in
    setPendingDeepLink(returnTo);
    return getFallbackRoute({ isFirstTime: getIsFirstTime(), isAuthenticated: false });
  }
  catch {
    clearPendingDeepLink();
    return null;
  }
}

export function redirectSystemPath({ path }: RedirectSystemPathEvent): string {
  return rememberProtectedLink(path) ?? path;
}
