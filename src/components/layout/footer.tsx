'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Link } from '@/navigation';
import { MoonStar } from 'lucide-react';
import { useTranslations } from 'next-intl';

const TwitterIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z" />
  </svg>
);
const FacebookIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);
const InstagramIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);


export default function Footer() {
  const t = useTranslations('Footer');
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    alert('Thank you for subscribing!');
  };

  return (
    <footer className="bg-background border-t">
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-start">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <MoonStar className="h-8 w-8 text-primary" />
              <span className="font-headline text-2xl font-bold text-accent">Baraka Hub</span>
            </Link>
            <p className="text-foreground/70 text-sm">{t('tagline')}</p>
          </div>

          <div className="md:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              <div>
                <h3 className="font-headline text-lg font-semibold text-accent mb-4">{t('subscribeTitle')}</h3>
                <form onSubmit={handleSubscribe} className="flex gap-2">
                  <Input type="email" placeholder={t('subscribePlaceholder')} className="bg-background/80" required />
                  <Button type="submit" className="bg-primary hover:bg-primary/90 text-primary-foreground">{t('subscribeButton')}</Button>
                </form>
                <p className="text-xs text-foreground/60 mt-2">{t('subscribeDescription')}</p>
              </div>

              <div>
                <h3 className="font-headline text-lg font-semibold text-accent mb-4">{t('followUs')}</h3>
                <div className="flex gap-4">
                  <Link href="#" className="text-foreground/70 hover:text-primary"><TwitterIcon /></Link>
                  <Link href="#" className="text-foreground/70 hover:text-primary"><FacebookIcon /></Link>
                  <Link href="#" className="text-foreground/70 hover:text-primary"><InstagramIcon /></Link>
                </div>
              </div>
               <div>
                <h3 className="font-headline text-lg font-semibold text-accent mb-4">{t('admin.title')}</h3>
                <Button asChild variant="outline">
                    <Link href="/admin">{t('admin.link')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t mt-8 pt-6 text-center text-sm text-foreground/60">
          <p>&copy; {year} {t('copyright')}</p>
        </div>
      </div>
    </footer>
  );
}
