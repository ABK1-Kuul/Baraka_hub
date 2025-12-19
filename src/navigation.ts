import {createLocalizedPathnamesNavigation} from 'next-intl/navigation';

export const locales = ['en', 'ar', 'am', 'om', 'so'] as const;
export const localePrefix = 'always';

export const pathnames = {
  '/': '/',
  '/education': '/education',
  '/community': '/community',
  '/ask-imam': '/ask-imam',
  '/profile': '/profile',
  '/subscription': '/subscription',
  '/login': '/login',
  '/signup': '/signup',
  '/admin': '/admin',
  '/admin/login': '/admin/login',
} as const;

export const {Link, redirect, usePathname, useRouter} =
  createLocalizedPathnamesNavigation({
    locales,
    localePrefix,
    pathnames,
  });
