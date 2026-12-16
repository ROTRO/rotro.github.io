'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const WORD = 'vaporwave';
const KEY = 'nv-theme';

/**
 * Hidden theme: typing "vaporwave" anywhere on the site switches to the
 * sunset/neon-grid palette; typing it again switches back. With a hardware
 * keyboard, type it on the page itself. On a phone there is no keyboard
 * until a field is focused, so typing the word into any text field (the
 * contact form, for example) also counts. There is no visible control for it. The choice lasts for the browser tab's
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
    const toggle = () => {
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
      toggle();
    };
    // Text fields (the only way to type on a phone): fire when the field's
    // text has just come to end with the word.
    const onInput = (e: Event) => {
      const t = e.target as HTMLInputElement | HTMLTextAreaElement | null;
      if (!t || typeof t.value !== 'string' || t.type === 'password') return;
      if (t.value.trim().toLowerCase().endsWith(WORD) && !t.dataset.vw) {
        t.dataset.vw = '1';
        toggle();
      } else if (!t.value.trim().toLowerCase().endsWith(WORD)) {
        delete t.dataset.vw;
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('input', onInput);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('input', onInput);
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
