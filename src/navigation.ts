import {createLocalizedPathnamesNavigation} from 'next-intl/navigation';

export const locales = ['en', 'ar', 'am', 'om', 'so'] as const;
export const localePrefix = 'always';

export const {Link, redirect, usePathname, useRouter} =
  createLocalizedPathnamesNavigation({locales, localePrefix});