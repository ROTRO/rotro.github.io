import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { localizeProjects, projects } from '@/lib/projects';
import { breadcrumbSchema } from '@/lib/structuredData';
import { localizedPath, pageAlternates } from '@/lib/seo';
import { SITE, SITE_URL } from '@/lib/site';

const pad = (n: number) => (n < 10 ? '0' : '') + n;

/** Meta descriptions get truncated by search engines around 160 characters. */
const clip = (text: string, max = 158) =>
  text.length <= max ? text : `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`;

interface Props {
  params: { locale: string; id: string };
}

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = localizeProjects(projects, params.locale).find((x) => x.id === params.id);
  if (!p) return {};
  const t = await getTranslations({ locale: params.locale, namespace: 'projectCase' });
  const path = `/projects/${p.id}`;
  return {
    title: t('metaTitle', { name: p.name }),
    description: clip(p.desc),
    alternates: pageAlternates(params.locale, path),
    openGraph: {
      type: 'article',
      title: `${p.name} — ${p.tagline}`,
      description: clip(p.desc),
      url: localizedPath(params.locale, path),
      ...(p.cover ? { images: [{ url: p.cover, alt: p.name }] } : {}),
    },
  };
}

export default async function CasePage({ params }: Props) {
  setRequestLocale(params.locale);
  const items = localizeProjects(projects, params.locale);
  const index = items.findIndex((x) => x.id === params.id);
  if (index === -1) notFound();

  const t = await getTranslations('projectCase');
  const p = items[index];
  const total = items.length;
  const prev = items[(index - 1 + total) % total];
  const next = items[(index + 1) % total];
  const path = localizedPath(params.locale, `/projects/${p.id}`);

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: p.name,
            description: p.desc,
            keywords: p.stack.join(', '),
            inLanguage: params.locale,
            url: `${SITE_URL}${path}`,
            author: { '@type': 'Person', name: SITE.personName, url: SITE_URL },
            ...(p.cover ? { image: `${SITE_URL}${p.cover}` } : {}),
            ...(p.live ? { sameAs: p.live } : {}),
          },
          breadcrumbSchema([
            [t('breadcrumbHome'), localizedPath(params.locale, '/')],
            [t('breadcrumbProjects'), localizedPath(params.locale, '/projects')],
            [p.name, path],
          ]),
        ]}
      />

      <main>
        <section className="page-intro" data-screen-label={`${p.name} — Intro`}>
          <div className="wrap">
            <span className="eyebrow" data-reveal>
              {t('caseStudy')} · {pad(index + 1)} / {pad(total)}
            </span>
            <h1 className="display" data-reveal data-reveal-delay="1">
              {p.name}
            </h1>
            <p className="lead" data-reveal data-reveal-delay="2">
              {p.tagline}
            </p>
            <div className="case__badges" style={{ marginTop: '1.4rem' }} data-reveal data-reveal-delay="3">
              <span className="case__badge">{p.kind}</span>
              <span className="case__badge">{p.year}</span>
              <span className={`case__badge${p.live ? ' live' : ''}`}>
                {p.live ? `● ${t('live')}` : t('private')}
              </span>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: '1.5rem' }} data-screen-label={`${p.name} — Detail`}>
          <div className="wrap">
            <div className={`case__cols${p.gallery.length ? '' : ' case__cols--solo'}`}>
              <div className="case__info" data-reveal>
                <p className="case__desc">{p.desc}</p>

                <h2 className="case__h">{t('highlights')}</h2>
                <ul className="case__feats">
                  {p.feats.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>

                <h2 className="case__h">{t('stack')}</h2>
                <div className="chips">
                  {p.stack.map((s) => (
                    <span className="chip" key={s}>
                      {s}
                    </span>
                  ))}
                </div>

                <div className="case__links">
                  {p.live ? (
                    <a className="arrow-link" href={p.live} target="_blank" rel="noreferrer">
                      {t('visitLive')} <span className="arrow">↗</span>
                    </a>
                  ) : (
                    <span className="case__priv">{t('sourcePrivate')}</span>
                  )}
                </div>
              </div>

              {p.gallery.length > 0 && (
                <div className="case__gallery" data-reveal data-reveal-delay="1">
                  {p.gallery.map((g) => (
                    <figure className={`shot shot--${p.shape || 'web'}`} key={g.src}>
                      <img src={g.src} alt={`${p.name} — ${g.cap}`} loading="lazy" />
                      <figcaption>{g.cap}</figcaption>
                    </figure>
                  ))}
                </div>
              )}
            </div>

            <nav className="case-pager" aria-label={t('pagerLabel')}>
              <Link className="case-pager__link" href={`/projects/${prev.id}`} rel="prev">
                <span className="k">‹ {t('previous')}</span>
                <span className="v">{prev.name}</span>
              </Link>
              <Link className="arrow-link" href="/projects">
                {t('allProjects')}
              </Link>
              <Link className="case-pager__link case-pager__link--next" href={`/projects/${next.id}`} rel="next">
                <span className="k">{t('next')} ›</span>
                <span className="v">{next.name}</span>
              </Link>
            </nav>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
