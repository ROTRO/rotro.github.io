import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: false },
};

export default async function NotFound() {
  const t = await getTranslations('notFound');

  return (
    <>
      <main>
        <section className="page-intro" style={{ minHeight: '60vh', display: 'flex', alignItems: 'center' }} data-screen-label="404">
          <div className="wrap">
            <span className="eyebrow">{t('eyebrow')}</span>
            <h1 className="display" style={{ marginTop: '0.8rem' }}>
              {t('title1')}<br />{t('title2')}
            </h1>
            <p className="lead" style={{ marginTop: '1.2rem' }}>{t('lead')}</p>
            <div className="nf-links">
              <Link className="btn btn--primary" href="/" data-magnetic="0.3">
                {t('cta')} <span className="arrow">→</span>
              </Link>
              <Link className="btn btn--ghost" href="/projects">
                {t('projects')}
              </Link>
              <Link className="btn btn--ghost" href="/contact">
                {t('contact')}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
