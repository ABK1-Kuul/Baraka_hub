import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarTrigger,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarFooter,
} from "@/components/ui/sidebar"
import { Link, usePathname } from '@/navigation';
import { Home, Archive, BookOpen, Calendar, Clapperboard, MessageSquareQuote, PanelLeft } from "lucide-react";
import { getTranslations, unstable_setRequestLocale } from "next-intl/server";
import { useLocale } from "next-intl";

function AdminSidebar() {
    const t = useTranslations('AdminSidebar');
    const pathname = usePathname();
    const locale = useLocale();

    const navItems = [
        { href: '/admin', label: t('dashboard'), icon: <Home /> },
        { href: '/admin/archive', label: t('archive'), icon: <Archive /> },
        { href: '/admin/education', label: t('education'), icon: <BookOpen /> },
        { href: '/admin/community', label: t('community'), icon: <Calendar /> },
        { href: '/admin/multimedia', label: t('multimedia'), icon: <Clapperboard /> },
        { href: '/admin/inquiries', label: t('inquiries'), icon: <MessageSquareQuote /> },
    ];

    return (
        <Sidebar>
            <SidebarHeader>
                <div className="flex items-center gap-2">
                    <SidebarTrigger className="group-data-[collapsible=icon]:hidden" />
                    <span className="font-headline text-xl text-accent">Admin</span>
                </div>
            </SidebarHeader>
            <SidebarContent>
                <SidebarMenu>
                    {navItems.map(item => (
                         <SidebarMenuItem key={item.href}>
                             <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={{children: item.label}}>
                                <Link href={item.href}>
                                    {item.icon}
                                    <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarContent>
            <SidebarFooter className="group-data-[collapsible=icon]:hidden">
                <Link href="/" className="text-sm text-muted-foreground hover:text-foreground">
                    {t('backToSite')}
                </Link>
            </SidebarFooter>
        </Sidebar>
    )
}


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
