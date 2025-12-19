import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
 
const intlMiddleware = createMiddleware({
  locales: ['en', 'ar', 'am', 'om', 'so'],
  defaultLocale: 'en'
});

export default function middleware(request: NextRequest) {
  // Use the default intl middleware for all routes
  return intlMiddleware(request);
}
 
export const config = {
  matcher: ['/', '/(ar|am|om|so|en)/:path*']
};