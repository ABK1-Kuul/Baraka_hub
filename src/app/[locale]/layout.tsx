import { unstable_setRequestLocale } from 'next-intl/server';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';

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

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">{children}</main>
      <Footer />
    </div>
  );
}
