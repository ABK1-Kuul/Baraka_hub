import { SidebarProvider } from "@/components/ui/sidebar"
import { unstable_setRequestLocale } from "next-intl/server";
import AdminSidebar from "@/components/layout/admin-sidebar";

export default function AdminLayout({
  children,
  params: { locale }
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  unstable_setRequestLocale(locale);

  return (
    <SidebarProvider>
        <div className="flex h-screen bg-background">
            <AdminSidebar/>
            <main className="flex-1 p-6 overflow-auto">
                {children}
            </main>
        </div>
    </SidebarProvider>
  );
}
