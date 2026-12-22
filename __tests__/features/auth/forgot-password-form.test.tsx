import { cleanup, fireEvent, render, screen, waitFor } from '@/lib/test-utils';

import {
  ForgotPasswordForm,
  type ForgotPasswordFormProps,
} from '@/features/auth/components/forgot-password-form';

afterEach(() => {
  cleanup();
  onSubmitMock.mockClear();
});

const onSubmitMock: jest.Mock<ForgotPasswordFormProps['onSubmit']> = jest.fn();

describe('ForgotPasswordForm', () => {
  const SEND_EMAIL_BUTTON = 'send-email-button';
  const EMAIL_INPUT = 'email-input';

  it('renders correctly', async () => {
    await render(<ForgotPasswordForm onSubmit={onSubmitMock} />);
    expect(await screen.findByText(/Forgot your password?/i)).toBeOnTheScreen();
  });

  it('should display error when email is empty', async () => {
    await render(<ForgotPasswordForm onSubmit={onSubmitMock} />);
    const button = screen.getByTestId(SEND_EMAIL_BUTTON);
    await fireEvent.press(button);
    expect(await screen.findByText(/Required/i)).toBeOnTheScreen();
  });

  it('should display error when email is invalid', async () => {
    await render(<ForgotPasswordForm onSubmit={onSubmitMock} />);
    const emailInput = screen.getByTestId(EMAIL_INPUT);
    const button = screen.getByTestId(SEND_EMAIL_BUTTON);

    await fireEvent.changeText(emailInput, 'invalid-email');
    await fireEvent.press(button);

    expect(await screen.findByText(/Invalid email format/i)).toBeOnTheScreen();
  });

  it('should call onSubmit with correct values when email is valid', async () => {
    await render(<ForgotPasswordForm onSubmit={onSubmitMock} />);
    const emailInput = screen.getByTestId(EMAIL_INPUT);
    const button = screen.getByTestId(SEND_EMAIL_BUTTON);

    await fireEvent.changeText(emailInput, 'test@example.com');
    await fireEvent.press(button);

    await waitFor(() => {
      expect(onSubmitMock).toHaveBeenCalledTimes(1);
    });

    expect(onSubmitMock).toHaveBeenCalledWith({
      email: 'test@example.com',
    });
  });
});
