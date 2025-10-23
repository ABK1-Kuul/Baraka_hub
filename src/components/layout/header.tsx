'use client';

import { Link, usePathname, useRouter } from '@/navigation';
import { useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Globe, MoonStar } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLocale, useTranslations } from 'next-intl';

const navLinks = [
  { href: '/archive', labelKey: 'archive' },
  { href: '/education', labelKey: 'education' },
  { href: '/community', labelKey: 'community' },
  { href: '/multimedia', labelKey: 'multimedia' },
  { href: '/ask-imam', labelKey: 'askTheImam' },
];

export default function Header() {
  const t = useTranslations('Header');
  const tLang = useTranslations('Languages');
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
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <MoonStar className="h-8 w-8 text-primary" />
          <span className="font-headline text-2xl font-bold text-accent">Baraka Hub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-foreground/70 transition-colors hover:text-primary">
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" disabled={isPending}>
                <Globe className="h-5 w-5" />
                <span className="sr-only">{t('changeLanguage')}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {Object.keys(locales).map((key) => (
                <DropdownMenuItem key={key} onClick={() => onSelectLocale(key)} disabled={locale === key}>
                  {locales[key]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Sheet open={isSheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
                <span className="sr-only">{t('openMenu')}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle className="font-headline text-2xl text-accent">{t('mobileMenuTitle')}</SheetTitle>
                <SheetDescription>
                  {t('mobileMenuDescription')}
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-6 p-6">
                <nav className="flex flex-col gap-4 mt-4">
                  {navLinks.map((link) => (
                    <Link key={link.href} href={link.href} className="text-lg font-medium text-foreground/80 hover:text-primary" onClick={() => setSheetOpen(false)}>
                      {t(link.labelKey)}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
