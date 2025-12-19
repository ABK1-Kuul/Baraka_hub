import { unstable_setRequestLocale } from 'next-intl/server';
import Header from '@/components/layout/header';
import { AuthProvider } from '@/contexts/auth-context';

const locales = ['en', 'ar', 'am', 'om', 'so'];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params: { locale }
}: Readonly<{
  children: React.ReactNode;
  params: { locale: string };
}>) {
  unstable_setRequestLocale(locale);

  const currentYear = new Date().getFullYear();

  return (
    <AuthProvider>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">{children}</main>
      </div>
      <footer className="w-full bg-gradient-to-b from-accent/50 via-accent/40 to-background border-t-4 border-accent shadow-[0_-8px_16px_-2px_rgba(0,0,0,0.2)]" style={{ minHeight: '400px' }}>
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            <div className="space-y-4">
              <h3 className="font-headline text-2xl font-bold text-accent">Baraka Hub</h3>
              <p className="text-foreground/70 text-sm">
                A digital platform dedicated to the Ethiopian Muslim Community.
              </p>
            </div>
            <div>
              <h3 className="font-headline text-lg font-semibold text-accent mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-foreground/70">
                <li><a href="/education" className="hover:text-primary">Education</a></li>
                <li><a href="/community" className="hover:text-primary">Community</a></li>
                <li><a href="/ask-imam" className="hover:text-primary">Ask the Imam</a></li>
                <li><a href="/archive" className="hover:text-primary">Archive</a></li>
                <li><a href="/multimedia" className="hover:text-primary">Multimedia</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-headline text-lg font-semibold text-accent mb-4">Contact Us</h3>
              <ul className="space-y-2 text-sm text-foreground/70">
                <li>info@barakahub.org</li>
                <li>+251 11 123 4567</li>
                <li>Addis Ababa, Ethiopia</li>
              </ul>
            </div>
            <div>
              <h3 className="font-headline text-lg font-semibold text-accent mb-4">Newsletter</h3>
              <p className="text-sm text-foreground/70 mb-4">Get updates on new content and events.</p>
              <form className="space-y-2">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="w-full px-3 py-2 rounded-md border border-accent/20 bg-background/80" 
                />
                <button 
                  type="submit" 
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-md"
                >
                  Subscribe
                </button>
              </form>
            </div>
          </div>
          <div className="border-t-2 border-accent/30 mt-12 pt-8 text-center">
            <p className="text-sm text-foreground/70">
              &copy; {currentYear} Baraka Hub. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </AuthProvider>
  );
}
