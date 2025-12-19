'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { MoonStar, Menu, User, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/contexts/auth-context';
import { clearAuthTokens } from '@/lib/auth';

const navLinks = [
  { href: '/education', label: 'Education' },
  { href: '/community', label: 'Community' },
  { href: '/ask-imam', label: 'Ask The Imam' },
  { href: '/archive', label: 'Archive' },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [isSheetOpen, setSheetOpen] = useState(false);

  const initials = useMemo(() => {
    if (!user) return 'BH';
    const first = user.firstName?.[0];
    const last = user.lastName?.[0] || user.email?.[0];
    return `${first || ''}${last || ''}`.toUpperCase() || 'BH';
  }, [user]);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    clearAuthTokens();
    logout();
    router.push('/login');
  };

  const navItems = (
    <>
      {navLinks.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={`text-sm font-medium transition-colors ${
            pathname === link.href ? 'text-amber-600' : 'text-foreground/70 hover:text-amber-600'
          }`}
        >
          {link.label}
        </Link>
      ))}
    </>
  );

  const authActions = isLoading ? null : isAuthenticated && user ? (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="gap-2 px-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-amber-100 text-amber-800 text-sm font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden md:inline text-sm font-medium">{user.firstName || user.email}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[200px]">
        <div className="px-2 py-1.5 text-sm">
          <p className="font-medium">{user.firstName} {user.lastName}</p>
          <p className="text-foreground/60">{user.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/profile" className="cursor-pointer">
            <User className="mr-2 h-4 w-4" /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/subscription" className="cursor-pointer">
            Manage Subscription
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ) : (
    <div className="hidden md:flex items-center gap-2">
      <Button asChild variant="outline" size="sm">
        <Link href="/login">Login</Link>
      </Button>
      <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700">
        <Link href="/signup">Sign Up</Link>
      </Button>
    </div>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link
          href="/"
          className="group/logo flex items-center gap-3 transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98]"
        >
          <div className="relative">
            <span className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-400/50 to-amber-200/30 blur-lg opacity-0 transition-opacity duration-300 group-hover/logo:opacity-100" />
            <div className="relative flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 via-amber-400 to-amber-300 text-white shadow-lg shadow-amber-300/50 transition-all duration-300 group-hover/logo:rotate-12 group-active/logo:scale-95">
              <MoonStar className="h-6 w-6" />
            </div>
          </div>
          <span className="text-2xl font-bold text-amber-900 transition-colors duration-300 group-hover/logo:text-amber-700">
            Baraka Hub
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">{navItems}</nav>

        <div className="flex items-center gap-2">
          {authActions}

          <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px] sm:w-[320px]">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-4">
                <div className="flex flex-col gap-3">{navItems}</div>
                <div className="border-t pt-4 flex flex-col gap-3">
                  {isAuthenticated && user ? (
                    <>
                      <Link href="/profile" onClick={() => setSheetOpen(false)} className="text-sm font-medium">
                        My Profile
                      </Link>
                      <Link href="/subscription" onClick={() => setSheetOpen(false)} className="text-sm font-medium">
                        Subscription
                      </Link>
                      <Button variant="ghost" className="justify-start text-red-600" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" /> Logout
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button asChild variant="outline" onClick={() => setSheetOpen(false)}>
                        <Link href="/login">Login</Link>
                      </Button>
                      <Button asChild className="bg-amber-600 hover:bg-amber-700" onClick={() => setSheetOpen(false)}>
                        <Link href="/signup">Sign Up</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}


