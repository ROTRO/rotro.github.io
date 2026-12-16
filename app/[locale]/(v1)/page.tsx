import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Footer from '@/components/Footer';
import HeroFx from '@/components/HeroFx';
import JsonLd from '@/components/JsonLd';
import { personSchema, websiteSchema } from '@/lib/structuredData';
import { HOME_FEATURED_IDS, localizeProjects, projects } from '@/lib/projects';
import { roles } from '@/lib/experience';
import { pageAlternates } from '@/lib/seo';
import { SITE } from '@/lib/site';
import { PLATFORM_METRICS } from '@/lib/metrics';
import VaporScene from '@/components/VaporScene';
import PixelScene from '@/components/PixelScene';
import LocalTime from '@/components/LocalTime';

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'meta' });
  return {
    title: { absolute: t('homeTitle') },
    description: t('siteDescription'),
    alternates: pageAlternates(params.locale, '/'),
  };
}

interface TextItem {
  h: string;
  p: string;
}
interface PlatformItem extends TextItem {
  k: 'web' | 'mobile' | 'cloud';
  tag: string;
}

/** Tools named in the experience and project pages; shown in the home marquee. */
const STACK = ['Angular', 'NestJS', 'Node.js', 'React', 'Next.js', 'TypeScript', 'Flutter', 'Ionic', 'AWS', 'Docker', 'MongoDB', 'Firebase', 'CI/CD'];

const ICON = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const PLATFORM_ICONS: Record<PlatformItem['k'], React.ReactNode> = {
  web: (
    <svg {...ICON}>
      <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
      <path d="M2.5 9h19M6 6.5h.01M9 6.5h.01M8 13.5l-2 2 2 2M12 13.5l2 2-2 2" />
    </svg>
  ),
  mobile: (
    <svg {...ICON}>
      <rect x="6.5" y="2" width="11" height="20" rx="2.5" />
      <path d="M10.5 5h3M10 18.5h4" />
    </svg>
  ),
  cloud: (
    <svg {...ICON}>
      <path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96 6 6 0 0 1 11.5 1.5A3.75 3.75 0 0 1 17.5 18.5z" />
      <path d="M12 16v-5M9.8 13.2 12 11l2.2 2.2" />
    </svg>
  ),
};
interface FocusItem extends TextItem {
  idx: string;
}

export default async function HomePage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations('home');

  const all = localizeProjects(projects, params.locale);
  const featured = HOME_FEATURED_IDS.map((id) => all.find((p) => p.id === id)).filter(
    (p): p is NonNullable<typeof p> => p !== undefined
  );
  const platform = t.raw('platform.items') as PlatformItem[];
  const steps = t.raw('banner.steps') as TextItem[];
  const cards = t.raw('featured.cards') as Record<string, { title?: string }>;
  /** Card heading: the home-page title when one is written, else the project name. */
  const cardTitle = (p: { id: string; name: string }) => cards[p.id]?.title ?? p.name;
  const focus = t.raw('focus.items') as FocusItem[];

  // Every figure is derived from the site's own data, so it cannot drift from it.
  const stats = [
    { num: 5, suf: '+', lbl: t('stats.years') },
    { num: roles.length, lbl: t('stats.teams') },
    { num: projects.length, lbl: t('stats.projects') },
    { num: 1, suf: t('stats.prizeSuffix'), lbl: t('stats.prize') },
  ];

  // Live platform figures replace the career stats only once all three are real (lib/metrics.ts).
  const { requestsPerDay, uptime, latency } = PLATFORM_METRICS;
  const live =
    requestsPerDay && uptime && latency
      ? [
          { value: requestsPerDay, lbl: t('stats.live.requests') },
          { value: uptime, lbl: t('stats.live.uptime') },
          { value: latency, lbl: t('stats.live.latency') },
        ]
      : null;

  return (
    <>
      <JsonLd data={[websiteSchema(), personSchema()]} />

      <main>
        {/* Wireframe globe that drifts across the page behind the sections (desktop; driven by ScrollFx). */}
        <div className="orb" aria-hidden="true">
          <svg viewBox="0 0 400 400" fill="none" focusable="false">
            <defs>
              <linearGradient id="orb-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#6c7bff" />
                <stop offset="1" stopColor="#3dffc4" />
              </linearGradient>
            </defs>
            <g className="orb__rings" stroke="url(#orb-g)">
              <circle cx="200" cy="200" r="196" strokeDasharray="2 9" strokeOpacity="0.7" />
              <circle cx="200" cy="200" r="160" strokeDasharray="1 7" strokeOpacity="0.5" />
              <circle cx="396" cy="200" r="4" fill="#3dffc4" stroke="none" />
            </g>
            <g className="orb__globe" stroke="url(#orb-g)" strokeWidth="1">
              <circle cx="200" cy="200" r="110" />
              <ellipse cx="200" cy="200" rx="78" ry="110" />
              <ellipse cx="200" cy="200" rx="40" ry="110" />
              <path d="M200 90V310" />
              <ellipse cx="200" cy="200" rx="110" ry="40" />
              <ellipse cx="200" cy="200" rx="110" ry="78" />
              <path d="M90 200H310" />
            </g>
          </svg>
        </div>
        <section className="cine" data-screen-label="Home — Hero">
          <div className="cine__bg" aria-hidden="true">
            <span className="cine__planet" />
            <VaporScene />
            <PixelScene />
          </div>
          <HeroFx />
          <div className="cine__meteors" aria-hidden="true"><span /><span /><span /></div>
          <div className="cine__shade" />
          <div className="cine__scan" aria-hidden="true" />

          <div className="cine__inner">
            <div className="cine__row">
              <div className="cine__left">
                <div className="cine__meta animate-blur-fade-up" style={{ animationDelay: '300ms' }}>
                  <span className="cine__chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                    {t('hero.chipYears')}
                  </span>
                  <span className="sep" />
                  <span className="cine__chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
                      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    </svg>
                    {t('hero.chipRole')}
                  </span>
                  <span className="sep" />
                  <span className="cine__chip">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {t('hero.chipLocation')}
                    <LocalTime />
                  </span>
                </div>

                <h1 className="cine__h1">
                  <span className="cine__name animate-blur-fade-up" style={{ animationDelay: '350ms' }}>
                    {SITE.personName}
                  </span>
                  <span className="cine__title animate-blur-fade-up" style={{ animationDelay: '400ms' }}>
                    {t('hero.title1')}
                    <br />
                    <span className="grad">{t('hero.title2')}</span>
                  </span>
                </h1>

                <p className="cine__desc animate-blur-fade-up" style={{ animationDelay: '500ms' }}>
                  {t('hero.desc')}
                </p>

                <div className="cine__cta">
                  <Link className="cine__btn-solid animate-blur-fade-up" style={{ animationDelay: '600ms' }} href="/contact" data-magnetic="0.25">
                    {t('hero.ctaStart')}
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M5 12h14" />
                      <path d="m12 5 7 7-7 7" />
                    </svg>
                  </Link>
                  <Link className="cine__btn-glass liquid-glass animate-blur-fade-up" style={{ animationDelay: '700ms' }} href="/projects" data-magnetic="0.2">
                    {t('hero.ctaWork')}
                  </Link>
                </div>
              </div>

              <div className="cine__right">
                <a className="cine__pill liquid-glass animate-blur-fade-up" style={{ animationDelay: '800ms' }} href={SITE.cv} target="_blank" rel="noreferrer">
                  {t('hero.resume')}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 5v14" />
                    <path d="m19 12-7 7-7-7" />
                  </svg>
                </a>
                <Link className="cine__pill liquid-glass animate-blur-fade-up" style={{ animationDelay: '900ms' }} href="/play">
                  {t('hero.play')}
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polygon points="6 3 20 12 6 21 6 3" />
                  </svg>
                </Link>
              </div>
            </div>

            <div className="cine__scroll animate-blur-fade-up" style={{ animationDelay: '1000ms' }}>
              {t('hero.scroll')} <span className="ar" aria-hidden="true">↓</span>
            </div>
          </div>
        </section>

        <div className="mq" aria-label={t('stackLabel')} role="group">
          {[0, 1].map((copy) => (
            <ul className="mq__track" key={copy} aria-hidden={copy === 1 ? true : undefined}>
              {STACK.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          ))}
        </div>

        <section className="section chapter" data-screen-label="Home — Services">
          <span className="chapter__ghost" aria-hidden="true">01</span>
          <div className="wrap">
            <div className="sec-head">
              <span className="sec-num">{t('platform.sectionLabel')}</span>
              <div className="sec-head__row">
                <h2 className="h-sec" data-reveal>
                  {t('platform.heading1')}<br />{t('platform.heading2')}
                </h2>
                <p className="sec-head__lead" data-reveal data-reveal-delay="1">{t('platform.lead')}</p>
              </div>
            </div>
            <div className="plat">
              {platform.map((item, i) => (
                <article className="plat__card" data-reveal data-reveal-delay={i ? String(i) : undefined} data-tilt="9" key={item.k}>
                  <span className="plat__glow" aria-hidden="true" />
                  <div className="plat__top">
                    <span className="plat__icon" aria-hidden="true">{PLATFORM_ICONS[item.k]}</span>
                    <span className="plat__tag">{item.tag}</span>
                  </div>
                  <h3>{item.h}</h3>
                  <p>{item.p}</p>
                  <span className="plat__idx">{String(i + 1).padStart(2, '0')} / {String(platform.length).padStart(2, '0')}</span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lap" data-screen-label="Home — How I work">
          <div className="lap__sky" aria-hidden="true">
            <span className="lap__grid" />
          </div>
          <div className="wrap">
            <div className="lap__copy">
              <span className="lap__kicker" data-reveal>{t('banner.kicker')}</span>
              <h2 className="lap__title" data-reveal data-reveal-delay="1">
                {t('banner.title1')}<br /><span className="grad">{t('banner.title2')}</span>
              </h2>
              <p data-reveal data-reveal-delay="2">{t('banner.body')}</p>
            </div>
            <div className="flow">
              <div className="flow__line" aria-hidden="true"><span className="flow__fill" /></div>
              <ol className="flow__steps">
                {steps.map((step, i) => (
                  <li className="flow__step" data-reveal data-reveal-delay={i ? String(i) : undefined} key={step.h}>
                    <span className="flow__dot" aria-hidden="true" />
                    <span className="flow__no">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{step.h}</h3>
                    <p>{step.p}</p>
                  </li>
                ))}
              </ol>
            </div>
            <Link className="btn btn--primary" href="/contact" data-magnetic="0.3" data-reveal>
              {t('banner.cta')} <span className="arrow">→</span>
            </Link>
          </div>
        </section>

        <section className="section chapter chapter--tight" data-screen-label="Home — Stats">
          <div className="wrap">
            <div className="sec-head">
              <span className="sec-num">{t('stats.sectionLabel')}</span>
            </div>
            <div className={`stats${live ? ' stats--3' : ''}`} data-reveal>
              {live
                ? live.map((s) => (
                    <div className="stat" key={s.lbl}>
                      <div className="stat__num stat__num--live">{s.value}</div>
                      <div className="stat__lbl">{s.lbl}</div>
                    </div>
                  ))
                : stats.map((s) => (
                    <div className="stat" key={s.lbl}>
                      <div className="stat__num">
                        <span data-count={s.num}>{s.num}</span>
                        {s.suf && <span className="suf">{s.suf}</span>}
                      </div>
                      <div className="stat__lbl">{s.lbl}</div>
                    </div>
                  ))}
            </div>
          </div>
        </section>

        <section className="section chapter" data-screen-label="Home — Now">
          <span className="chapter__ghost" aria-hidden="true">03</span>
          <div className="wrap">
            <div className="now">
              <div className="sec-head" style={{ margin: 0 }}>
                <span className="sec-num">{t('focus.sectionLabel')}</span>
                <h2 className="h-sec" data-reveal>
                  {t('focus.heading1')}<br />{t('focus.heading2')}
                </h2>
              </div>
              <div className="now__list">
                {focus.map((f, i) => (
                  <div className="now__item" data-reveal data-reveal-delay={i ? String(i) : undefined} key={f.idx}>
                    <span className="now__idx">{f.idx}</span>
                    <div className="now__txt">
                      <h3>{f.h}</h3>
                      <p>{f.p}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section chapter" data-screen-label="Home — Featured">
          <span className="chapter__ghost" aria-hidden="true">04</span>
          <div className="wrap">
            <div className="sec-head">
              <span className="sec-num">{t('featured.sectionLabel')}</span>
              <div className="sec-head__row sec-head__row--end">
                <h2 className="h-sec" data-reveal>
                  {t('featured.heading1')}<br />{t('featured.heading2')}
                </h2>
                <Link className="arrow-link" href="/projects" data-reveal>
                  {t('featured.allProjects')} <span className="arrow">→</span>
                </Link>
              </div>
            </div>
            {/* Stacked list by default; ScrollFx pins it on desktop and swaps the
                projects one at a time as the page scrolls. */}
            <div className="pins">
              <ol className="pins__nav" aria-hidden="true">
                {featured.map((p, i) => (
                  <li className={`pins__item${i === 0 ? ' is-active' : ''}`} key={p.id}>
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    {cardTitle(p)}
                  </li>
                ))}
              </ol>
              <div className="pins__stage">
                {featured.map((p, i) => (
                  <article className="pin" key={p.id}>
                    <div className={`pin__visual${p.cover ? '' : ' pin__visual--type'}`} aria-hidden="true">
                      {p.cover ? (
                        <img src={p.cover} alt="" loading="lazy" decoding="async" />
                      ) : (
                        <span className="pin__ghost">{p.tagline.split(' · ')[0]}</span>
                      )}
                      <span className="pin__no">{String(i + 1).padStart(2, '0')} / {String(featured.length).padStart(2, '0')}</span>
                    </div>
                    <div className="pin__body">
                      <span className="feat__kind">{p.kind}</span>
                      <h3>{cardTitle(p)}</h3>
                      <p>{t(`featured.cards.${p.id}.desc`)}</p>
                      <div className="chips">
                        {p.stack.slice(0, 4).map((s) => (
                          <span className="chip" key={s}>{s}</span>
                        ))}
                      </div>
                      <Link className="arrow-link" href={`/projects/${p.id}`}>
                        {t('projects.viewCase')}<span className="sr-only"> — {p.name}</span> <span className="arrow">→</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
