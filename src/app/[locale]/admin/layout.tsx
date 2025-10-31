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
        <div className="flex">
            <AdminSidebar/>
            <main className="flex-1 p-6">
                {children}
            </main>
        </div>
    </SidebarProvider>
  );
}
