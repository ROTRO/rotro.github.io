import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Footer from '@/components/Footer';
import ProjectViews from '@/components/ProjectViews';
import JsonLd from '@/components/JsonLd';
import { localizeProjects, projects } from '@/lib/projects';
import { projectsSchema } from '@/lib/structuredData';
import { pageAlternates } from '@/lib/seo';

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale });
  return {
    title: t('nav.projects'),
    description: t('projects.metaDesc'),
    alternates: pageAlternates(params.locale, '/projects'),
  };
}

export default async function ProjectsPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations('projects');
  const items = localizeProjects(projects, params.locale);

  return (
    <>
      <JsonLd data={projectsSchema(params.locale)} />

      <main>
        <section className="page-intro" data-screen-label="Projects — Intro">
          <div className="wrap">
            <span className="eyebrow" data-reveal>
              {t('eyebrowPrefix')} · {String(items.length).padStart(2, '0')}
            </span>
            <h1 className="display" data-reveal data-reveal-delay="1">
              {t('title1')}<br />{t('title2')}
            </h1>
            <p className="lead" data-reveal data-reveal-delay="2">{t('lead')}</p>
          </div>
        </section>

        <section className="section showcase" style={{ paddingTop: '1.5rem' }} data-screen-label="Projects — Showcase">
          <div className="wrap">
            <p className="more-label" data-reveal>{t('moreLabel')}</p>
          </div>
          <div data-reveal>
            <ProjectViews items={items} />
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
