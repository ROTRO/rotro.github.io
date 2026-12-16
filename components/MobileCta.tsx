'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

/**
 * Phone-only contact bar. Slides up once the first screen is scrolled past
 * and hides again near the footer, which has its own contact button.
 * Not shown on the contact page or in the game.
 */
export default function MobileCta() {
  const t = useTranslations('home.hero');
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const hidden = pathname === '/contact' || pathname === '/play';

  useEffect(() => {
    if (hidden) return;
    const update = () => {
      const y = window.scrollY;
      const fromEnd = document.documentElement.scrollHeight - (y + window.innerHeight);
      setShow(y > window.innerHeight * 0.8 && fromEnd > 520);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [hidden, pathname]);

  if (hidden) return null;
  return (
    <Link className={`mcta${show ? ' is-on' : ''}`} href="/contact" tabIndex={show ? 0 : -1} aria-hidden={!show}>
      {t('ctaStart')} <span className="arrow">→</span>
    </Link>
  );
}
