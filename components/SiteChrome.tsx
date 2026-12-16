'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import Header from './Header';
import Cursor from './Cursor';
import ScrollProgress from './ScrollProgress';
import SectionDots from './SectionDots';
import ScrollFx from './ScrollFx';
import SmoothScroll from './SmoothScroll';
import Preloader from './Preloader';
import CommandPalette from './CommandPalette';
import KonamiCode from './KonamiCode';
import VaporwaveMode from './VaporwaveMode';
import PageWipe from './PageWipe';
import Spotlight from './Spotlight';
import BackToTop from './BackToTop';
import MobileCta from './MobileCta';
import { usePageEffects } from './usePageEffects';

/**
 * Client shell mounted once in the root layout. Renders global chrome
 * (scroll progress, header, cursor, section dots), scrolls to top on
 * navigation, and re-binds the reveal / magnetic / tilt effects whenever
 * the route changes. Page content is passed through as `children` (which
 * may be server components and still stream/SSR normally).
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useTranslations('skip');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  usePageEffects(pathname);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t('toContent')}
      </a>
      <Preloader />
      <ScrollProgress />
      <Header />
      {children}
      <Cursor />
      <SectionDots />
      <CommandPalette />
      <KonamiCode />
      <VaporwaveMode />
      <PageWipe pathname={pathname} />
      <Spotlight />
      <BackToTop />
      <MobileCta />
      <SmoothScroll pathname={pathname} />
      <ScrollFx pathname={pathname} />
    </>
  );
}
