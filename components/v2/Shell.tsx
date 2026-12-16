'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import SmoothScroll from '@/components/SmoothScroll';
import Header from './Header';
import Preloader from './Preloader';
import ScrollFx from './ScrollFx';

/** Client chrome for v2 routes: skip link, header/menu, Lenis, scroll effects. */
export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const t = useTranslations('v2.common');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  // Pills lean toward the cursor (individual `translate`, so :active scale still works).
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
    let active: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const pill = (e.target as HTMLElement).closest<HTMLElement>('.pill');
      if (active && active !== pill) active.style.translate = '';
      active = pill;
      if (!pill) return;
      const r = pill.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
      const dy = (e.clientY - (r.top + r.height / 2)) * 0.32;
      pill.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (active) active.style.translate = '';
    };
  }, []);

  return (
    <>
      <a className="skip" href="#content">
        {t('skip')}
      </a>
      <Preloader />
      <Header />
      {children}
      <SmoothScroll pathname={pathname} />
      <ScrollFx pathname={pathname} />
    </>
  );
}
