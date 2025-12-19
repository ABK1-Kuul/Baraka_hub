'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { AuthProvider } from '@/contexts/auth-context';

// Initialize IndexedDB on mount (lazy import to avoid errors if file doesn't exist)
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  useEffect(() => {
    // Initialize IndexedDB if available
    import('@/lib/offline/indexeddb')
      .then(({ dbManager }) => {
        dbManager.init().catch(console.error);
      })
      .catch(() => {
        // IndexedDB not available yet, skip initialization
        console.log('IndexedDB offline support will be available after setup');
      });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}

