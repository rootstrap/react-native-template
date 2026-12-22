import React from 'react';

import { cleanup, fireEvent, render, screen } from '@/lib/test-utils';

import { ImageViewing } from '@/lib/providers/image-viewing.web';

afterEach(cleanup);

describe('ImageViewing (web)', () => {
  it('shows the selected image and closes on press', async () => {
    const onRequestClose = jest.fn();
    await render(
      <ImageViewing
        images={[
          { uri: 'https://a.test/1.png' },
          { uri: 'https://a.test/2.png' },
        ]}
        imageIndex={1}
        visible
        onRequestClose={onRequestClose}
      />,
    );

    expect(JSON.stringify(screen.toJSON())).toContain('https://a.test/2.png');
    await fireEvent.press(screen.getByLabelText('Close'));
    expect(onRequestClose).toHaveBeenCalledTimes(1);
  });
});
