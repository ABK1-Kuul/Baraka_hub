import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { unstable_setRequestLocale } from "next-intl/server";
import AdminSidebar from "@/components/layout/admin-sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";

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
            <div className="flex flex-col h-screen">
                <header className="sticky top-0 z-40 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                    <SidebarTrigger className="md:hidden"/>
                </header>
                <ScrollArea className="flex-1">
                    <main className="p-4 sm:px-6 sm:py-0">
                        {children}
                    </main>
                </ScrollArea>
            </div>
        </SidebarInset>
    </SidebarProvider>
  );
}
