'use client';

import { useEffect } from 'react';

const TARGETS = '.plat__card, .pin, .stat';

/**
 * Soft glow that follows the pointer inside cards. A `.spot` layer is added
 * to a card the first time it is hovered; its position comes from the
 * --mx / --my custom properties set here. Mouse only.
 */
export default function Spotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest?.<HTMLElement>(TARGETS);
      if (!card) return;
      if (!card.querySelector(':scope > .spot')) {
        const spot = document.createElement('span');
        spot.className = 'spot';
        spot.setAttribute('aria-hidden', 'true');
        card.appendChild(spot);
      }
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
  return null;
}
