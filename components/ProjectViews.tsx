'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Link } from '@/i18n/navigation';
import type { Project } from '@/lib/types';
import Carousel from './Carousel';
import ProjectIndex from './ProjectIndex';

gsap.registerPlugin(ScrollTrigger);

type View = 'reel' | 'grid' | 'list';
const VIEWS: View[] = ['reel', 'grid', 'list'];
const COLS = 3;

/**
 * Three ways to browse the same projects:
 *  - reel: the draggable carousel
 *  - grid: staggered columns that drift at different speeds while scrolling
 *  - list: a plain index with a cover preview that follows the pointer
 */
export default function ProjectViews({ items }: { items: Project[] }) {
  const t = useTranslations('projects.views');
  const [view, setView] = useState<View>('reel');
  const grid = useRef<HTMLDivElement>(null);

  // Column parallax for the grid view; rebuilt whenever the view changes
  // because switching views changes the page height.
  useEffect(() => {
    ScrollTrigger.refresh();
    const root = grid.current;
    if (view !== 'grid' || !root) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const drift = [70, -50, 110];
      gsap.utils.toArray<HTMLElement>('.pgrid__col', root).forEach((col, i) => {
        gsap.fromTo(
          col,
          { y: drift[i % drift.length] },
          {
            y: -drift[i % drift.length],
            ease: 'none',
            scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          }
        );
      });
    });
    gsap.from(root.querySelectorAll('.ptile'), { autoAlpha: 0, scale: 0.94, duration: 0.6, ease: 'power3.out', stagger: 0.05 });
    return () => mm.revert();
  }, [view]);

  const columns = Array.from({ length: COLS }, (_, c) => items.filter((_, i) => i % COLS === c));

  return (
    <div className="pviews">
      <div className="wrap pviews__bar">
        <div className="pviews__tabs" role="tablist" aria-label={t('label')}>
          {VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={view === v}
              className={`pviews__tab${view === v ? ' is-on' : ''}`}
              onClick={() => setView(v)}
            >
              {t(v)}
            </button>
          ))}
        </div>
        <span className="pviews__count">{String(items.length).padStart(2, '0')}</span>
      </div>

      {view === 'reel' && <Carousel items={items} />}

      {view === 'grid' && (
        <div className="wrap">
          <div className="pgrid" ref={grid}>
            {columns.map((col, c) => (
              <div className="pgrid__col" key={c}>
                {col.map((p) => (
                  <Link className={`ptile${p.cover ? '' : ' ptile--type'}`} href={`/projects/${p.id}`} key={p.id}>
                    {p.cover ? (
                      <img src={p.cover} alt="" loading="lazy" decoding="async" />
                    ) : (
                      <span className="ptile__ghost" aria-hidden="true">{p.tagline.split(' · ')[0]}</span>
                    )}
                    <span className="ptile__meta">
                      <span className="ptile__name">{p.name}</span>
                      <span className="ptile__kind">{p.kind}</span>
                    </span>
                    <span className="ptile__plus" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {view === 'list' && (
        <div className="wrap">
          <ProjectIndex items={items.map(({ id, name, kind, year, cover }) => ({ id, name, kind, year, cover }))} />
        </div>
      )}
    </div>
  );
}
