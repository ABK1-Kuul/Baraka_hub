'use client';

import {
    Sidebar,
    SidebarHeader,
    SidebarTrigger,
    SidebarContent,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
    SidebarFooter,
} from "@/components/ui/sidebar"
import { Link, usePathname } from '@/navigation';
import { Home, Archive, BookOpen, Calendar, Clapperboard, MessageSquareQuote } from "lucide-react";
import { useTranslations } from "next-intl";

export default function AdminSidebar() {
    const t = useTranslations('AdminSidebar');
    const pathname = usePathname();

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
