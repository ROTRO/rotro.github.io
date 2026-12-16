'use client';

import { useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';

export interface IndexItem {
  id: string;
  name: string;
  kind: string;
  year: string;
  cover: string | null;
}

/**
 * Plain list of every project. On desktop, hovering a row shows that
 * project's cover (or its name, when there is no screenshot) in a tile that
 * follows the pointer.
 */
export default function ProjectIndex({ items }: { items: IndexItem[] }) {
  const tile = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<IndexItem | null>(null);

  const move = (e: React.PointerEvent) => {
    if (tile.current) tile.current.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 90}px, 0)`;
  };

  return (
    <div className="pidx" onPointerMove={move} onPointerLeave={() => setActive(null)}>
      <ol className="pidx__list">
        {items.map((p, i) => (
          <li key={p.id}>
            <Link
              className="pidx__row"
              href={`/projects/${p.id}`}
              onPointerEnter={() => setActive(p)}
              onFocus={() => setActive(null)}
            >
              <span className="pidx__no">{String(i + 1).padStart(2, '0')}</span>
              <span className="pidx__name">{p.name}</span>
              <span className="pidx__kind">{p.kind}</span>
              <span className="pidx__year">{p.year}</span>
              <span className="arrow" aria-hidden="true">→</span>
            </Link>
          </li>
        ))}
      </ol>
      <div ref={tile} className={`pidx__tile${active ? ' is-on' : ''}`} aria-hidden="true">
        {active?.cover ? <img src={active.cover} alt="" /> : <span>{active?.name}</span>}
      </div>
    </div>
  );
}
