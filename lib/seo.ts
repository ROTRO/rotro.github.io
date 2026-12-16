import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

/** Public, locale-prefixed path (`/about` → `/fr/about`; the default locale has no prefix). */
export function localizedPath(locale: string, path: string): string {
  if (locale === routing.defaultLocale) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Canonical + hreflang block for a page. Every page must set this itself:
 * Next replaces `alternates` wholesale, so inheriting the root layout's value
 * would point every page's hreflang at the home page.
 */
export function pageAlternates(locale: string, path: string): NonNullable<Metadata['alternates']> {
  return {
    canonical: localizedPath(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((l) => [l, localizedPath(l, path)])),
      'x-default': localizedPath(routing.defaultLocale, path),
    },
  };
}
