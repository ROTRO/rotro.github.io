'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const HeroOrbit = dynamic(() => import('./HeroOrbit'), { ssr: false });

/**
 * Gate for the WebGL hero. Skipped on reduced-motion, Save-Data and
 * low-memory devices, which keep the CSS-drawn planet backdrop at no cost.
 * Phones and tablets get the scene in "lite" mode: 1x pixel ratio and no
 * antialiasing, which keeps the full-screen planet shader cheap.
 */
export default function HeroFx() {
  const [mode, setMode] = useState<'off' | 'lite' | 'full'>('off');

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || nav.connection?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory < 4)) return;
    const touch = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    setMode(touch ? 'lite' : 'full');
  }, []);

  return mode === 'off' ? null : <HeroOrbit lite={mode === 'lite'} />;
}
