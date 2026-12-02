import { cleanup, render, screen } from '@/lib/test-utils';

import Post from '@/app/feed/[id]';

const mockParams = jest.fn();

jest.mock('expo-router', () => ({
  Stack: { Screen: () => null },
  useIsFocused: () => true,
  useLocalSearchParams: () => mockParams(),
}));

afterEach(cleanup);

describe('post screen', () => {
  it('shows the id and the rest of the params', () => {
    mockParams.mockReturnValue({ id: '42', ref: 'email', utm: 'a b', tag: ['x', 'y'] });
    render(<Post />);

    expect(screen.getByTestId('post-id')).toHaveTextContent('id: 42');
    expect(screen.getByTestId('post-params')).toHaveTextContent('params: {"ref":"email","utm":"a b","tag":["x","y"]}');
  });
});
