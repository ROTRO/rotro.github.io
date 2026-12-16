import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import Footer from '@/components/Footer';
import JsonLd from '@/components/JsonLd';
import { personSchema } from '@/lib/structuredData';
import { pageAlternates, localizedPath } from '@/lib/seo';
import { SITE } from '@/lib/site';

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale });
  return {
    title: t('nav.about'),
    description: t('about.metaDesc'),
    alternates: pageAlternates(params.locale, '/about'),
    openGraph: { type: 'profile', url: localizedPath(params.locale, '/about') },
  };
}

const SKILLS: { key: 'languages' | 'cloud' | 'data' | 'architecture'; items: string[] }[] = [
  { key: 'languages', items: ['TypeScript', 'JavaScript', 'Angular', 'React', 'Next.js', 'Node.js', 'NestJS', 'Flutter', 'Ionic'] },
  { key: 'cloud', items: ['AWS', 'Docker', 'CI/CD', 'GitHub', 'Git'] },
  { key: 'data', items: ['MongoDB', 'MySQL', 'Firebase', 'Supabase', 'GraphQL', 'REST APIs'] },
  { key: 'architecture', items: ['System architecture', 'Microservices', 'Security best practices', 'Agile / Scrum'] },
];

const b = (chunks: React.ReactNode) => <b>{chunks}</b>;

export default async function AboutPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations('about');
  const tFooter = await getTranslations('footer');

  return (
    <>
      <JsonLd data={personSchema()} />

      <main>
        <section className="page-intro" data-screen-label="About — Intro">
          <div className="wrap">
            <span className="eyebrow" data-reveal>{t('eyebrow')}</span>
            <h1 className="display" data-reveal data-reveal-delay="1">
              {t('title1')}<br />{t('title2')}
            </h1>
          </div>
        </section>

        <section className="section" style={{ paddingTop: '1rem' }} data-screen-label="About — Bio">
          <div className="wrap">
            <div className="about-grid">
              <div className="ph headshot ticks" role="img" aria-label={t('photoAlt')} data-reveal>
                <span className="corner"></span>
              </div>
              <div className="about-body" data-reveal data-reveal-delay="1">
                <p>{t.rich('bio1', { b })}</p>
                <p>{t.rich('bio2', { b })}</p>
                <p>{t.rich('bio3', { b })}</p>
                <span className="award-tag">{t('award')}</span>

                <dl className="facts">
                  <div className="fact"><dt>{t('facts.location')}</dt><dd>{t('facts.locationValue')}</dd></div>
                  <div className="fact"><dt>{t('facts.experience')}</dt><dd>{t('facts.experienceValue')}</dd></div>
                  <div className="fact"><dt>{t('facts.currentRole')}</dt><dd>{t('facts.currentRoleValue')}</dd></div>
                  <div className="fact"><dt>{t('facts.focus')}</dt><dd>{t('facts.focusValue')}</dd></div>
                  <div className="fact"><dt>{t('facts.email')}</dt><dd><a className="arrow-link" href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a></dd></div>
                  <div className="fact"><dt>{t('facts.availability')}</dt><dd style={{ color: 'var(--accent)' }}>{t('facts.availabilityValue')}</dd></div>
                </dl>

                <div className="about-cta">
                  <Link className="btn btn--primary" href="/contact" data-magnetic="0.3">
                    {tFooter('startConversation')} <span className="arrow">→</span>
                  </Link>
                  <a className="btn btn--ghost" href={SITE.cv} target="_blank" rel="noreferrer">
                    CV · PDF <span className="arrow">↓</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" data-screen-label="About — Skills">
          <div className="wrap">
            <div className="sec-head">
              <span className="sec-num">{t('skills.sectionLabel')}</span>
              <h2 className="h-sec" data-reveal>{t('skills.heading')}</h2>
            </div>
            <div className="skill-grid">
              {SKILLS.map((group, i) => (
                <div className="card skill-block ticks" data-reveal data-reveal-delay={i % 2 ? '1' : undefined} data-tilt="5" key={group.key}>
                  <h3><span>{t(`skills.${group.key}`)}</span><span className="ix">{String(i + 1).padStart(2, '0')}</span></h3>
                  <div className="chips">
                    {group.items.map((s) => (
                      <span className="chip" key={s}>{s}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }} data-screen-label="About — Education">
          <div className="wrap">
            <div className="two-col">
              <div className="list-block" data-reveal>
                <h3>{t('education.heading')}</h3>
                <div className="edu-item">
                  <h4>{t('education.msc')}</h4>
                  <div className="meta">{t('education.mscMeta')}</div>
                </div>
                <div className="edu-item">
                  <h4>{t('education.bsc')}</h4>
                  <div className="meta">{t('education.bscMeta')}</div>
                </div>
              </div>
              <div className="list-block" data-reveal data-reveal-delay="1">
                <h3>{t('certifications.heading')}</h3>
                <div className="cert-item"><span className="no">001</span><span className="t">{t('certifications.cert1')}</span></div>
                <div className="cert-item"><span className="no">002</span><span className="t">{t('certifications.cert2')}</span></div>
                <div className="cert-item"><span className="no">003</span><span className="t">{t('certifications.cert3')}</span></div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
