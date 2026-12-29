<<<<<<< HEAD:src/api/common/api-provider.tsx
import type { ReactNode } from 'react';
=======
/* eslint-disable react-refresh/only-export-components */
>>>>>>> 004452d:src/lib/api/provider.tsx
import { useReactQueryDevTools } from '@dev-plugins/react-query';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export const queryClient = new QueryClient();

export function APIProvider({ children }: Readonly<{ children: ReactNode }>) {
  useReactQueryDevTools(queryClient);
  return (
    // Provide the client to your App
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
