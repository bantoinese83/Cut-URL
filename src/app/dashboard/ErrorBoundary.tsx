'use client';

import { ErrorBoundary as ReactErrorBoundary } from '@/components/ErrorBoundary';

/**
 * Dashboard-specific error boundary with custom fallback
 */
export function DashboardErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ReactErrorBoundary
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#050505] p-4">
          <div className="max-w-md w-full rounded-xl border border-white/10 bg-neutral-900/40 p-8 text-center backdrop-blur-sm">
            <div className="mb-4">
              <svg
                className="mx-auto h-12 w-12 text-orange-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h2 className="mb-2 text-xl font-semibold text-white">Dashboard Error</h2>
            <p className="mb-6 text-sm text-neutral-400">
              We couldn&apos;t load your dashboard. Please try refreshing the page or contact
              support if the problem persists.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="rounded-full bg-orange-500 px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
              >
                Refresh Page
              </button>
              <a
                href="/"
                className="rounded-full border border-white/20 bg-transparent px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      }
    >
      {children}
    </ReactErrorBoundary>
  );
}
