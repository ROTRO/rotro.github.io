import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { projects } from '@/lib/projects';
import { routing } from '@/i18n/routing';
import { localizedPath } from '@/lib/seo';

export const dynamic = 'force-static';

const abs = (locale: string, path: string) => {
  const p = localizedPath(locale, path);
  return `${SITE_URL}${p === '/' ? '' : p}`;
};

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: '/', priority: 1.0, freq: 'monthly' as const },
    { path: '/about', priority: 0.8, freq: 'monthly' as const },
    { path: '/experience', priority: 0.8, freq: 'monthly' as const },
    { path: '/projects', priority: 0.9, freq: 'monthly' as const },
    ...projects.map((p) => ({
      path: `/projects/${p.id}`,
      priority: 0.7,
      freq: 'monthly' as const,
    })),
    { path: '/contact', priority: 0.6, freq: 'yearly' as const },
    { path: '/play', priority: 0.5, freq: 'yearly' as const },
  ];

  // One entry per locale, each listing every language version (hreflang).
  return routes.flatMap((r) =>
    routing.locales.map((locale) => ({
      url: abs(locale, r.path),
      lastModified: now,
      changeFrequency: r.freq,
      priority: locale === routing.defaultLocale ? r.priority : Math.round(r.priority * 90) / 100,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((l) => [l, abs(l, r.path)])),
      },
    }))
  );
}
