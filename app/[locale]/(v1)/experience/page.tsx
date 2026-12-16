import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Footer from '@/components/Footer';
import { localizeRoles, roles } from '@/lib/experience';
import { pageAlternates } from '@/lib/seo';

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale });
  return {
    title: t('nav.experience'),
    description: t('experience.metaDesc'),
    alternates: pageAlternates(params.locale, '/experience'),
  };
}

export default async function ExperiencePage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations('experience');
  const items = localizeRoles(roles, params.locale);

  return (
    <>
      <main>
        <section className="page-intro" data-screen-label="Experience — Intro">
          <div className="wrap">
            <span className="eyebrow" data-reveal>{t('eyebrow')}</span>
            <h1 className="display" data-reveal data-reveal-delay="1">
              {t('title1')}<br />{t('title2')}
            </h1>
            <p className="lead" data-reveal data-reveal-delay="2">{t('lead')}</p>
          </div>
        </section>

        <section className="section" style={{ paddingTop: '1.5rem' }} data-screen-label="Experience — Timeline">
          <div className="wrap">
            <div className="tl">
              {items.map((r) => (
                <article className="tl-item" data-reveal key={r.company + r.period}>
                  <div className="tl-period">
                    {r.period}
                    {r.current && (
                      <>
                        <br />
                        <span className="tl-now">{t('current')}</span>
                      </>
                    )}
                    {r.location && (
                      <>
                        <br />
                        <span className="tl-loc">{r.location}</span>
                      </>
                    )}
                  </div>
                  <div>
                    <div className="tl-co">
                      <h2>{r.title}</h2>
                      <span className="at">@ <b>{r.company}</b></span>
                    </div>
                    <ul className="tl-list">
                      {r.bullets.map((bullet) => (
                        <li className={bullet.win ? 'win' : undefined} key={bullet.text}>
                          {bullet.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
