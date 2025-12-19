'use client';

import { Link, usePathname, useRouter } from '@/navigation';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Globe, MoonStar, User, LogOut, Settings, Calendar, FileText, CreditCard } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useLocale, useTranslations } from 'next-intl';
import { useAuth } from '@/contexts/auth-context';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

const navLinks = [
  { href: '/education', labelKey: 'education' },
  { href: '/community', labelKey: 'community' },
  { href: '/ask-imam', labelKey: 'askTheImam' },
];

export default function Header() {
  const t = useTranslations('Header');
  const tLang = useTranslations('Languages');
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const [isSheetOpen, setSheetOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();
  const [isPending, startTransition] = useTransition();

  const locales: Record<string, string> = {
    'en': tLang('en'),
    'ar': tLang('ar'),
    'am': tLang('am'),
    'om': tLang('om'),
    'so': tLang('so'),
  };

  function onSelectLocale(nextLocale: string) {
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-accent/20 bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 shadow-sm">
      <div className="container mx-auto flex h-16 md:h-20 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 group">
          <MoonStar className="h-8 w-8 text-primary transition-transform group-hover:rotate-12 group-hover:scale-110 duration-300" />
          <span className="font-headline text-2xl md:text-3xl font-bold text-accent group-hover:text-primary transition-colors">
            Baraka Hub
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.href} 
              href={link.href} 
              className="text-sm font-medium text-foreground/70 transition-all duration-300 hover:text-primary relative group py-2"
            >
              {t(link.labelKey)}
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full"></span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {isLoading ? (
            <div className="h-8 w-8 rounded-full bg-primary/10 animate-pulse" />
          ) : isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="hover:bg-primary/10 transition-colors gap-2"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-primary">
                      {user.firstName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline text-sm font-medium">
                    {user.firstName || user.email?.split('@')[0] || 'User'}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-[220px]">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium">
                    {user.firstName || ''} {user.lastName || ''}
                  </p>
                  <p className="text-xs text-foreground/60">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/subscription" className="cursor-pointer">
                    <CreditCard className="mr-2 h-4 w-4" />
                    Subscription
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile?tab=events" className="cursor-pointer">
                    <Calendar className="mr-2 h-4 w-4" />
                    My Events
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile?tab=posts" className="cursor-pointer">
                    <FileText className="mr-2 h-4 w-4" />
                    My Posts
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/profile?tab=settings" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Sign In</Link>
              </Button>
              <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700">
                <Link href="/signup">Sign Up</Link>
              </Button>
            </div>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                disabled={isPending}
                className="hover:bg-primary/10 transition-colors"
              >
                <Globe className="h-5 w-5" />
                <span className="sr-only">{t('changeLanguage')}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[120px]">
              {Object.keys(locales).map((key) => (
                <DropdownMenuItem 
                  key={key} 
                  onClick={() => onSelectLocale(key)} 
                  disabled={locale === key}
                  className={locale === key ? "bg-primary/10 font-semibold" : ""}
                >
                  {locales[key]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="hover:bg-primary/10">
                <Menu className="h-6 w-6" />
                <span className="sr-only">{t('openMenu')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader className="mb-6">
                <SheetTitle className="font-headline text-2xl text-accent">{t('mobileMenuTitle')}</SheetTitle>
                <SheetDescription>
                  {t('mobileMenuDescription')}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-6">
                <nav className="flex flex-col gap-4">
                  {navLinks.map((link) => (
                    <Link 
                      key={link.href} 
                      href={link.href} 
                      className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2 border-b border-accent/10 hover:border-primary/30" 
                      onClick={() => setSheetOpen(false)}
                    >
                      {t(link.labelKey)}
                    </Link>
                  ))}
                </nav>
                {!isLoading && isAuthenticated && user ? (
                  <div className="flex flex-col gap-2 pt-4 border-t border-accent/10">
                    <Link 
                      href="/profile" 
                      className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                      onClick={() => setSheetOpen(false)}
                    >
                      My Profile
                    </Link>
                    <Link 
                      href="/subscription" 
                      className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                      onClick={() => setSheetOpen(false)}
                    >
                      Subscription
                    </Link>
                    <Link 
                      href="/profile?tab=events" 
                      className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                      onClick={() => setSheetOpen(false)}
                    >
                      My Events
                    </Link>
                    <Link 
                      href="/profile?tab=posts" 
                      className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                      onClick={() => setSheetOpen(false)}
                    >
                      My Posts
                    </Link>
                    <Link 
                      href="/profile?tab=settings" 
                      className="text-lg font-medium text-foreground/80 hover:text-primary transition-colors py-2"
                      onClick={() => setSheetOpen(false)}
                    >
                      Settings
                    </Link>
                    <Button 
                      variant="ghost" 
                      onClick={() => {
                        logout();
                        setSheetOpen(false);
                      }}
                      className="justify-start text-lg text-red-600 hover:text-red-700"
                    >
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 pt-4 border-t border-accent/10">
                    <Button asChild variant="ghost" className="justify-start">
                      <Link href="/login" onClick={() => setSheetOpen(false)}>Sign In</Link>
                    </Button>
                    <Button asChild className="justify-start bg-amber-600 hover:bg-amber-700">
                      <Link href="/signup" onClick={() => setSheetOpen(false)}>Sign Up</Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
