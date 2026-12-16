'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const WORD = 'vaporwave';
const KEY = 'nv-theme';

/**
 * Hidden theme: typing "vaporwave" anywhere on the site (outside a text field)
 * switches to the sunset/neon-grid palette; typing it again switches back.
 * There is no visible control for it. The choice lasts for the browser tab's
 * session, so it survives navigation and reloads but not a fresh visit.
 *
 * All styling hangs off `html[data-theme="vaporwave"]` in pages.css.
 */
export default function VaporwaveMode() {
  const pos = useRef(0);
  const [toast, setToast] = useState<'on' | 'off' | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    try {
      if (sessionStorage.getItem(KEY) === WORD) root.dataset.theme = WORD;
    } catch {
      /* storage blocked: the theme still works, it just does not persist */
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (
        e.ctrlKey || e.metaKey || e.altKey ||
        (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable))
      ) {
        pos.current = 0;
        return;
      }
      if (e.key.length !== 1) return;
      const key = e.key.toLowerCase();
      pos.current = key === WORD[pos.current] ? pos.current + 1 : key === WORD[0] ? 1 : 0;
      if (pos.current < WORD.length) return;

      pos.current = 0;
      const on = root.dataset.theme !== WORD;
      if (on) root.dataset.theme = WORD;
      else delete root.dataset.theme;
      try {
        if (on) sessionStorage.setItem(KEY, WORD);
        else sessionStorage.removeItem(KEY);
      } catch {
        /* see above */
      }
      setToast(on ? 'on' : 'off');
      clearTimeout(timer);
      timer = setTimeout(() => setToast(null), 2200);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className="konami-toast"
          role="status"
          initial={{ opacity: 0, y: 16, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        >
          <b>V A P O R W A V E</b> — {toast}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
