'use client';

import { DashboardErrorBoundary } from './ErrorBoundary';

/**
 * Client wrapper for dashboard content with error boundary
 */
export function DashboardContent({ children }: { children: React.ReactNode }) {
  return <DashboardErrorBoundary>{children}</DashboardErrorBoundary>;
}
