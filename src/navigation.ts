import {createLocalizedPathnamesNavigation} from 'next-intl/navigation';

export const locales = ['en', 'ar', 'am', 'om', 'so'] as const;
export const localePrefix = 'always';

export const pathnames = {
  '/': '/',
  '/archive': '/archive',
  '/education': '/education',
  '/community': '/community',
  '/multimedia': '/multimedia',
  '/ask-imam': '/ask-imam',
  '/admin': '/admin',
} as const;

export const {Link, redirect, usePathname, useRouter} =
  createLocalizedPathnamesNavigation({
    locales,
    localePrefix,
    pathnames,
  });
