import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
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
        <AdminSidebar/>
        <SidebarInset>
             <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                <SidebarTrigger className="md:hidden"/>
            </header>
            {children}
        </SidebarInset>
    </SidebarProvider>
  );
}
