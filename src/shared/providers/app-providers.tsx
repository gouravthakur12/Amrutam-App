import { QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

import { queryClient } from '@/src/shared/state/query-client';
import { AppErrorBoundary } from '@/src/shared/ui/error-boundary';
import { ToastProvider } from '@/src/shared/ui/toast/toast-provider';

type AppProvidersProps = {
  children: React.ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>{children}</ToastProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}
