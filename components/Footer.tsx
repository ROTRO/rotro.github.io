import { Link } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { NAV, SOCIALS, SITE } from '@/lib/site';
import GameBadge from './GameBadge';
import LocalTime from './LocalTime';

interface FooterProps {
  /** Big closing headline; supports a manual line break via \n. */
  headline?: string;
  /** Call-to-action style. */
  variant?: 'primary' | 'email';
}

/** Shared site footer. Home/most pages use the primary CTA; Contact uses email. */
export default function Footer({ headline, variant = 'primary' }: FooterProps) {
  const tNav = useTranslations('nav');
  const t = useTranslations('footer');
  const text = headline ?? `${t('defaultHeadline1')}\n${t('defaultHeadline2')}`;
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__grid">
          <div>
            <p className="foot__big">
              {text.split('\n').map((line, i, arr) => (
                <span key={i}>
                  {line}
                  {i < arr.length - 1 && <br />}
                </span>
              ))}
            </p>
            {variant === 'primary' ? (
              <Link
                className="btn btn--primary"
                href="/contact"
                data-magnetic="0.3"
                style={{ marginTop: '1.4rem' }}
              >
                {t('startConversation')} <span className="arrow">→</span>
              </Link>
            ) : (
              <a
                className="btn btn--ghost"
                href={`mailto:${SITE.email}`}
                data-magnetic="0.3"
                style={{ marginTop: '1.4rem' }}
              >
                {SITE.email}
              </a>
            )}
          </div>

          <div className="foot__col">
            <h4>{t('navigate')}</h4>
            {NAV.filter((n) => n.to !== '/').map((n) => (
              <Link key={n.to} href={n.to}>
                {tNav(n.key)}
              </Link>
            ))}
          </div>

          <div className="foot__col">
            <h4>{t('elsewhere')}</h4>
            {SOCIALS.map((s) =>
              s.external ? (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label}
                </a>
              ) : (
                <a key={s.label} href={s.href}>
                  {s.label === 'Email' ? t('email') : s.label}
                </a>
              )
            )}
          </div>
        </div>

        <div className="foot__bar">
          <span>© {new Date().getFullYear()} {SITE.personName}</span>
          <span>
            {SITE.location} · {SITE.timezone}
            <LocalTime />
          </span>
          <GameBadge />
          <span>{t('tagline')}</span>
        </div>
      </div>
    </footer>
  );
}
