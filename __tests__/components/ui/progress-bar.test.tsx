import { render, screen } from '@testing-library/react-native';
import { createRef } from 'react';
import { getAnimatedStyle as _getAnimatedStyle } from 'react-native-reanimated';

import type { ProgressBarRef } from '../../../src/components/ui/progress-bar';
import { ProgressBar } from '../../../src/components/ui/progress-bar';

// TypeScript resolves reanimated's web typings, where this helper takes no args
const getAnimatedStyle = _getAnimatedStyle as unknown as (
  component: object,
) => object;

describe('ProgressBar component', () => {
  const PROGRESS_BAR = 'progress-bar';
  it.skip('renders correctly', async () => {
    await render(<ProgressBar className="custom-class" />);
    expect(screen.getByTestId('progress-bar-container')).toBeTruthy();
  });

  it.skip('sets initial progress correctly', async () => {
    await render(<ProgressBar initialProgress={50} />);
    const progressBar = screen.getByTestId(PROGRESS_BAR);
    expect(getAnimatedStyle(progressBar)).toMatchObject({ width: '50%' });
  });

  it.skip('setProgress function works correctly', async () => {
    const finalValue = 75;
    const progressAnimationDuration = 250;
    const ref = createRef<ProgressBarRef>();
    await render(<ProgressBar ref={ref} initialProgress={0} />);
    const progressBar = screen.getByTestId(PROGRESS_BAR);

    // Call setProgress and check the updated value
    if (ref.current) {
      expect(getAnimatedStyle(progressBar)).toMatchObject({ width: '0%' });
      jest.useFakeTimers();
      ref.current.setProgress(finalValue);
      jest.advanceTimersByTime(progressAnimationDuration); // Duration of the animation
      const updatedProgressBar = await screen.findByTestId(PROGRESS_BAR);
      expect(getAnimatedStyle(updatedProgressBar)).toMatchObject({
        width: `${finalValue}%`,
      });
    }
  });
});
