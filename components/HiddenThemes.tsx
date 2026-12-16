'use client';

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

/** word typed (spaces ignored) -> value of html[data-theme] and toast label */
const THEMES = [
  { word: 'vaporwave', theme: 'vaporwave', label: 'V A P O R W A V E' },
  { word: 'pixelart', theme: 'pixel', label: 'P I X E L  A R T' },
] as const;
const KEY = 'nv-theme';
const MAX = Math.max(...THEMES.map((t) => t.word.length));

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, '');

/**
 * Hidden themes. Typing a theme's word anywhere on the site switches to it;
 * typing the same word again switches back to the default look:
 *
 *   "vaporwave"              sunset and neon grid
 *   "pixel art" / "pixelart" 16-bit dusk landscape and pixel type
 *
 * With a hardware keyboard, type it on the page itself. On a phone there is
 * no keyboard until a field is focused, so typing the word into any text
 * field (the contact form, for example) also counts. There is no visible
 * control. The choice lasts for the browser tab's session, so it survives
 * navigation and reloads but not a fresh visit.
 *
 * All styling hangs off `html[data-theme="..."]` in pages.css.
 */
export default function HiddenThemes() {
  const typed = useRef('');
  const [toast, setToast] = useState<{ label: string; on: boolean } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved && THEMES.some((t) => t.theme === saved)) root.dataset.theme = saved;
    } catch {
      /* storage blocked: the theme still works, it just does not persist */
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    const toggle = (t: (typeof THEMES)[number]) => {
      const on = root.dataset.theme !== t.theme;
      if (on) root.dataset.theme = t.theme;
      else delete root.dataset.theme;
      try {
        if (on) sessionStorage.setItem(KEY, t.theme);
        else sessionStorage.removeItem(KEY);
      } catch {
        /* see above */
      }
      setToast({ label: t.label, on });
      clearTimeout(timer);
      timer = setTimeout(() => setToast(null), 2200);
    };

    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        e.ctrlKey || e.metaKey || e.altKey ||
        (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable))
      ) {
        typed.current = '';
        return;
      }
      if (e.key.length !== 1 || e.key === ' ') return;
      typed.current = (typed.current + e.key.toLowerCase()).slice(-MAX);
      const hit = THEMES.find((t) => typed.current.endsWith(t.word));
      if (!hit) return;
      typed.current = '';
      toggle(hit);
    };

    // Text fields (the only way to type on a phone): fire when the field's
    // text has just come to end with a theme word.
    const onInput = (e: Event) => {
      const el = e.target as HTMLInputElement | HTMLTextAreaElement | null;
      if (!el || typeof el.value !== 'string' || el.type === 'password') return;
      const value = squash(el.value);
      const hit = THEMES.find((t) => value.endsWith(t.word));
      if (hit && el.dataset.themeWord !== hit.word) {
        el.dataset.themeWord = hit.word;
        toggle(hit);
      } else if (!hit) {
        delete el.dataset.themeWord;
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
          <b>{toast.label}</b> — {toast.on ? 'on' : 'off'}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
