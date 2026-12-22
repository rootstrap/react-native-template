import { render, screen, within } from '@testing-library/react-native';

import { colors } from '@/components/ui';

import { Colors } from '@/features/style-guide/components/colors';

describe('Colors component', () => {
  it('should render the Title component', async () => {
    await render(<Colors />);
    expect(screen.getByText('Colors')).toBeTruthy();
  });

  it('should render Color components for each color group', async () => {
    await render(<Colors />);
    const colorNames = Object.keys(colors) as Array<keyof typeof colors>;

    colorNames.forEach((name: keyof typeof colors) => {
      if (typeof colors[name] !== 'string') {
        const colorTextLabel = screen.getByText(name.toUpperCase());
        expect(colorTextLabel).toBeTruthy();
        const list = screen.getByTestId(`color-list-${name}`);

        Object.entries(colors[name]).forEach(([color]) => {
          within(list).getByText(color);
        });
      }
    });
  });
});
