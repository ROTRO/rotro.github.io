'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import Brand from './Brand';
import SoundToggle from './SoundToggle';
import { NAV } from '@/lib/site';

/** Fixed top header: brand, primary nav (Next Link), status, mobile toggle. */
export default function Header() {
  const tNav = useTranslations('nav');
  const t = useTranslations('header');
  const tLang = useTranslations('language');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const isActive = (to: string) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to);

  return (
    <header className="hdr">
      <div className="hdr__inner">
        <Brand />
        <nav className={`nav${open ? ' open' : ''}`}>
          {NAV.map((item) => (
            <Link
              key={item.to}
              href={item.to}
              aria-current={isActive(item.to) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {tNav(item.key)}
            </Link>
          ))}
        </nav>
        <div className="hdr__right">
          <button
            type="button"
            className="cmdk-hint"
            aria-label={t('cmdkAria')}
            onClick={() => window.dispatchEvent(new CustomEvent('nv:cmdk'))}
          >
            <kbd>Ctrl</kbd>
            <kbd>K</kbd>
          </button>
          <SoundToggle />
          <div className="langs" role="group" aria-label={tLang('label')}>
            {routing.locales.map((l) => (
              <Link
                key={l}
                href={pathname}
                locale={l}
                hrefLang={l}
                aria-current={l === locale ? 'true' : undefined}
              >
                {tLang(l)}
              </Link>
            ))}
          </div>
          <Link className="hdr__status" href="/contact">
            <span className="status-dot" />
            <span>{t('status')}</span>
          </Link>
        </div>
        <button
          className="nav-toggle"
          aria-label={open ? t('menuClose') : t('menuOpen')}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
