import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const SUPPORTED_LOCALES = ['en', 'ar', 'am', 'om', 'so'];
const PROTECTED_ROUTES = ['/profile', '/subscription'];
const AUTH_ROUTES = ['/login', '/signup'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split('/');
  const localeCandidate = segments[1];
  let normalizedPath = pathname;

  if (SUPPORTED_LOCALES.includes(localeCandidate)) {
    normalizedPath = `/${segments.slice(2).join('/')}`.replace(/\/+$/, '') || '/';
  }

  const accessToken = request.cookies.get('accessToken')?.value;
  const isProtected = PROTECTED_ROUTES.some(
    (route) => normalizedPath === route || normalizedPath.startsWith(`${route}/`),
  );
  const isAuthRoute = AUTH_ROUTES.includes(normalizedPath);

  if (isProtected && !accessToken) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('from', normalizedPath);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthRoute && accessToken) {
    const profileUrl = request.nextUrl.clone();
    profileUrl.pathname = '/profile';
    return NextResponse.redirect(profileUrl);
  }

  if (SUPPORTED_LOCALES.includes(localeCandidate)) {
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = normalizedPath === '/' ? '/' : normalizedPath;
    return NextResponse.rewrite(rewriteUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};

