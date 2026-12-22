import React from 'react';
import { showMessage } from 'react-native-flash-message';

import { FocusAwareStatusBar } from '@/components/ui';
import { useLogin } from '@/features/auth/api/use-login';
import {
  LoginForm,
  type LoginFormProps,
} from '@/features/auth/components/login-form';

export default function Login() {
  const { mutate: login, isPending } = useLogin({
    onError: (error) => showMessage({ message: error.message, type: 'danger' }),
  });

  const onSubmit: LoginFormProps['onSubmit'] = (data) => {
    login(data);
  };
  return (
    <>
      <FocusAwareStatusBar />
      <LoginForm onSubmit={onSubmit} isLoading={isPending} />
    </>
  );
}
