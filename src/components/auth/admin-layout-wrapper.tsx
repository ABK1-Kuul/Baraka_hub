'use client';

import { usePathname } from '@/navigation';
import { SidebarProvider } from "@/components/ui/sidebar"
import AdminSidebar from "@/components/layout/admin-sidebar";
import AdminAuthGuard from "@/components/auth/admin-auth-guard";

export default function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname?.includes('/admin/login');

  return (
    <AdminAuthGuard>
      {isLoginPage ? (
        <>{children}</>
      ) : (
        <SidebarProvider>
          <div className="flex h-screen bg-background">
            <AdminSidebar/>
            <main className="flex-1 p-6 overflow-auto">
              {children}
            </main>
          </div>
        </SidebarProvider>
      )}
    </AdminAuthGuard>
  );
}

