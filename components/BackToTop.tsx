'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';

const R = 20;
const LEN = 2 * Math.PI * R;

/** Round button with a scroll-progress ring; appears after the first screen. */
export default function BackToTop() {
  const t = useTranslations('chrome');
  const ring = useRef<SVGCircleElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setShow(y > window.innerHeight * 0.9);
      if (ring.current) ring.current.style.strokeDashoffset = String(LEN * (1 - (max > 0 ? y / max : 0)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const toTop = () => {
    const lenis = (window as Window & { __lenis?: { scrollTo: (y: number) => void } }).__lenis;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis && !reduce) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      className={`totop${show ? ' is-on' : ''}`}
      onClick={toTop}
      aria-label={t('backToTop')}
      tabIndex={show ? 0 : -1}
    >
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle className="totop__track" cx="24" cy="24" r={R} />
        <circle ref={ring} className="totop__ring" cx="24" cy="24" r={R} strokeDasharray={LEN} strokeDashoffset={LEN} />
        <path d="M24 31V18M18.5 23.5 24 18l5.5 5.5" />
      </svg>
    </button>
  );
}
