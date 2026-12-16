'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useWebgl } from './useWebgl';

gsap.registerPlugin(ScrollTrigger);

const CosmosCanvas = dynamic(() => import('./CosmosCanvas'), { ssr: false });

/**
 * Pinned "universe" section: a tall track with a sticky full-screen stage.
 * Scrolling through the track flies the camera into the black hole and
 * brings three captions in and out (CSS reads --p). Reduced motion gets a
 * single static screen with all captions visible.
 */
export default function CosmosSection({ label, captions }: { label: string; captions: string[] }) {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0.35);
  const webgl = useWebgl();

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('cosmos--static');
      return;
    }
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        progress.current = self.progress;
        el.style.setProperty('--p', self.progress.toFixed(4));
      },
    });
    // the pinned track changes page height once fonts/images settle
    return () => st.kill();
  }, []);

  return (
    <section ref={section} className="cosmos" aria-label={label} style={{ '--p': 0 } as React.CSSProperties}>
      <div className="cosmos__stick">
        <div className="cosmos__bg" />
        {webgl && <CosmosCanvas progress={progress} />}
        <div className="wrap cosmos__text">
          {captions.map((c, i) => (
            <p key={i} className={`cosmos__cap cosmos__cap--${i + 1}`}>
              {c}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
