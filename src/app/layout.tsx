import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import './globals.css';

// Although this layout is not directly used for rendering the page with a locale,
// the metadata defined here is still used as a fallback.
// The actual metadata for each locale is generated in `src/app/[locale]/layout.tsx`.
export async function generateMetadata({params: {locale = 'en'}}: {params: {locale?: string}}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Metadata'});
 
  return {
    title: t('title'),
    description: t('description'),
    icons: [{ rel: 'icon', url: '/favicon.ico' }],
  };
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The lang attribute will be set by the `[locale]/layout.tsx`
    <html suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Alegreya:wght@400;700&family=Belleza&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
          {children}
      </body>
    </html>
  );
}
