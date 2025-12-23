'use client';

import { ToastProvider } from '@/contexts/ToastContext';
import { ToastContainer } from './Toast';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      {children}
      <ToastContainer />
    </ToastProvider>
  );
}
