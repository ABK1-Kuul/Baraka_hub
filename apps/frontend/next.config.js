/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@baraka-hub/ui', '@baraka-hub/shared'],
  images: {
    domains: ['localhost'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  // i18n configuration
  // Note: i18n routing is handled via middleware in Next.js 14 App Router
  // Remove i18n config if using App Router with middleware-based i18n
  i18n: {
    locales: ['en', 'ar', 'am', 'om', 'so'],
    defaultLocale: 'en',
    localeDetection: false,
  },
};

module.exports = nextConfig;

