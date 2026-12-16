import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import Footer from '@/components/Footer';
import GameEmbed from '@/components/game/GameEmbed';
import { localizedPath, pageAlternates } from '@/lib/seo';
import './play.css';

interface Props {
  params: { locale: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: 'play' });
  return {
    title: t('metaTitle'),
    description: t('metaDesc'),
    alternates: pageAlternates(params.locale, '/play'),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDesc'),
      url: localizedPath(params.locale, '/play'),
      images: [{ url: '/og-play.jpg', width: 1200, height: 630, alt: t('ogAlt') }],
    },
  };
}

export default async function PlayPage({ params }: Props) {
  setRequestLocale(params.locale);
  const t = await getTranslations('play');

  return (
    <>
      <main>
        <section className="section play-wrap" data-screen-label="Play — Deploy Run">
          <div className="wrap">
            <div className="play-head">
              <span className="eyebrow" data-reveal>
                <span className="status-dot" /> {t('eyebrow')}
              </span>
              <h1 data-reveal data-reveal-delay="1">{t('title')}</h1>
              <p data-reveal data-reveal-delay="2">{t.rich('desc', { b: (chunks) => <b>{chunks}</b> })}</p>
            </div>

            <div data-reveal data-reveal-delay="2">
              <GameEmbed />
            </div>

            <div className="play-foot">
              <span className="keys">
                <span><span className="play-key">←</span><span className="play-key">→</span> / <span className="play-key">A</span><span className="play-key">D</span> <b>{t('keysMove')}</b></span>
                <span><span className="play-key">Space</span> / <span className="play-key">W</span> <b>{t('keysJump')}</b></span>
                <span><span className="play-key">Shift</span> / <span className="play-key">X</span> <b>{t('keysDash')}</b></span>
                <span><span className="play-key">M</span> <b>{t('keysMute')}</b></span>
                <span><span className="play-key">R</span> <b>{t('keysRestart')}</b></span>
                <span>{t('touchHint')}</span>
              </span>
              <span>{t('credit')}</span>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
