import type { Metadata } from 'next';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import './globals.css';
import { NextIntlClientProvider } from 'next-intl';

// Although this layout is not directly used for rendering the page with a locale,
// the metadata defined here is still used as a fallback.
// The actual metadata for each locale is generated in `src/app/[locale]/layout.tsx`.
export async function generateMetadata({params: {locale = 'en'}}: {params: {locale?: string}}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Metadata'});
 
  return {
    title: t('title'),
    description: t('description'),
    icons: [{ rel: 'icon', url: '/favicon.ico' }],
    viewport: {
      width: 'device-width',
      initialScale: 1,
    },
    themeColor: '#D4AF37',
  };
}


export default async function RootLayout({
  children,
  params: { locale },
}: Readonly<{
  children: React.ReactNode;
  params: { locale: string };
}>) {
  const messages = await getMessages();

  return (
    // The lang attribute will be set by the `[locale]/layout.tsx`
    <html lang={locale} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;700&family=Belleza&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
