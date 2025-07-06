import createMiddleware from 'next-intl/middleware';
 
export default createMiddleware({
  locales: ['en', 'ar', 'am', 'om', 'so'],
  defaultLocale: 'en'
});
 
export const config = {
  matcher: ['/', '/(ar|am|om|so|en)/:path*']
};