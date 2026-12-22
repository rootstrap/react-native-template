import React from 'react';
import { Linking, Platform } from 'react-native';

import { LinkItem } from '@/features/settings/components/link-item';
import { fireEvent, render, screen, waitFor } from '@/lib/test-utils';

describe('LinkItem', () => {
  const originalOS = Platform.OS;
  afterEach(() => {
    Platform.OS = originalOS;
    jest.restoreAllMocks();
  });

  it('opens the url in the browser on web', async () => {
    Platform.OS = 'web';
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue();

    await render(<LinkItem text="settings.terms" url="https://a.test" />);
    await fireEvent.press(screen.getByText('Terms of Service'));

    await waitFor(() => expect(openURL).toHaveBeenCalledWith('https://a.test'));
  });
});
