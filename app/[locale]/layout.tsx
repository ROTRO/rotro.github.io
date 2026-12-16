import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Space_Grotesk, IBM_Plex_Mono, Pixelify_Sans } from 'next/font/google';
import { Analytics } from '@vercel/analytics/react';
import { SITE, SITE_URL } from '@/lib/site';
import { routing } from '@/i18n/routing';
import { localizedPath, pageAlternates } from '@/lib/seo';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

// Only used by the hidden pixel-art theme, so it is not preloaded.
const pixelify = Pixelify_Sans({
  subsets: ['latin'],
  variable: '--font-pixel',
  display: 'swap',
  preload: false,
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t('homeTitle'),
      template: `%s — ${SITE.personName}`,
    },
    description: t('siteDescription'),
    applicationName: SITE.brandName,
    authors: [{ name: SITE.personName }],
    creator: SITE.personName,
    icons: {
      icon: '/favicon.svg',
      apple: '/favicon.svg',
    },
    keywords: [
      'Bilel Hedhli',
      'full-stack engineer',
      'technical lead',
      'freelance developer Tunisia',
      'AWS architect',
      'Angular',
      'React',
      'Next.js',
      'Node.js',
      'NestJS',
      'Flutter',
    ],
    alternates: pageAlternates(locale, '/'),
    openGraph: {
      type: 'website',
      siteName: `${SITE.brandName} — ${SITE.personName}`,
      title: t('homeTitle'),
      description: t('ogDescription'),
      url: localizedPath(locale, '/'),
      images: [{ url: `/api/og?locale=${locale}`, width: 1200, height: 630, alt: t('homeTitle') }],
      locale: locale === 'fr' ? 'fr_FR' : 'en_US',
      alternateLocale: locale === 'fr' ? ['en_US'] : ['fr_FR'],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('homeTitle'),
      description: t('ogDescription'),
      images: [`/api/og?locale=${locale}`],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: '#05060f',
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${spaceGrotesk.variable} ${plexMono.variable} ${pixelify.variable}`}>
      <body>
        <NextIntlClientProvider>
          {children}
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
