'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const KEY = 'v2-intro-seen';
const DURATION = 1700;

/**
 * Black intro with a live percentage and a filling bar, once per browser
 * session. It waits for the window load event and web fonts, so the number
 * stalls at 92 until the page is genuinely ready. When it exits it flags
 * <html data-ready> so the hero headline can reveal. Skipped for repeat
 * visits in the session and under reduced motion.
 */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const count = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === '1';
    } catch {
      seen = false;
    }
    if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      root.dataset.ready = '1';
      setShow(false);
      return;
    }

    root.style.overflow = 'hidden';
    let loaded = document.readyState === 'complete';
    let fonts = false;
    const onLoad = () => (loaded = true);
    if (!loaded) window.addEventListener('load', onLoad, { once: true });
    document.fonts.ready.then(() => (fonts = true));

    const start = performance.now();
    let raf = 0;
    let finished = false;
    const tick = (now: number) => {
      const t = Math.min((now - start) / DURATION, 1);
      const eased = 1 - (1 - t) ** 3;
      const ready = loaded && fonts;
      const p = ready ? eased : Math.min(eased, 0.92);
      if (count.current) count.current.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (p >= 1 && !finished) {
        finished = true;
        window.setTimeout(() => {
          try {
            sessionStorage.setItem(KEY, '1');
          } catch {
            /* private mode: just replay next time */
          }
          setShow(false);
        }, 220);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('load', onLoad);
      root.style.overflow = '';
    };
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        document.documentElement.style.overflow = '';
        document.documentElement.dataset.ready = '1';
      }}
    >
      {show && (
        <motion.div
          className="pre"
          role="status"
          aria-label="Loading"
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        >
          <span className="pre__bar" aria-hidden="true">
            <span ref={bar} />
          </span>
          <span className="pre__count" ref={count} aria-hidden="true">
            000
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
