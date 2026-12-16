import { Link } from '@/i18n/navigation';
import { SITE } from '@/lib/site';

/**
 * Header brand lockup: animated spark mark + name. The person's name leads
 * (it is what visitors and search engines look for); the studio name sits under it.
 */
export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label={`${SITE.personName} — ${SITE.brandName}`}>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" fill="none">
          <circle className="ring" cx="16" cy="24" r="11" strokeWidth="1.6" />
          <g className="spk" transform="translate(17,1.5) scale(0.2)">
            <path d="M50 3 C55 31, 69 45, 97 50 C69 55, 55 69, 50 97 C45 69, 31 55, 3 50 C31 45, 45 31, 50 3 Z" />
          </g>
        </svg>
      </span>
      <span className="brand__meta">
        <span className="brand__name">{SITE.personName}</span>
        <span className="brand__role">{SITE.brandName}</span>
      </span>
    </Link>
  );
}
