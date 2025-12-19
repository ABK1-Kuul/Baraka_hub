'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from '@/navigation';
import { isAuthenticated } from '@/lib/auth';
import { Loader2 } from 'lucide-react';

export default function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      // Allow access to login page without authentication
      if (pathname?.includes('/admin/login')) {
        // If already authenticated, redirect to admin dashboard
        if (isAuthenticated()) {
          router.push('/admin');
          return;
        }
        setAuthenticated(true);
        setLoading(false);
        return;
      }

      // For other admin pages, require authentication
      if (isAuthenticated()) {
        setAuthenticated(true);
      } else {
        router.push('/admin/login');
      }
      setLoading(false);
    };

    checkAuth();
  }, [router, pathname]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Allow login page to render without authentication
  if (pathname?.includes('/admin/login')) {
    return <>{children}</>;
  }

  // For other pages, require authentication
  if (!authenticated) {
    return null;
  }

  return <>{children}</>;
}

