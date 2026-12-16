import { ImageResponse } from 'next/og';
import { SITE, SITE_URL } from '@/lib/site';

/** Social share image (1200x630), drawn in the site's orbit style. `?locale=fr` for French. */
export const runtime = 'edge';

const COPY = {
  en: { l1: 'Full-stack engineer', l2: 'and technical lead.', sub: 'Web and mobile apps on AWS · Tunis · Available for freelance projects' },
  fr: { l1: 'Ingénieur full-stack', l2: 'et lead technique.', sub: 'Applications web et mobiles sur AWS · Tunis · Disponible en freelance' },
};

export function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get('locale') === 'fr' ? 'fr' : 'en';
  const t = COPY[locale];

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: '#05060f',
          backgroundImage:
            'radial-gradient(circle at 85% 15%, rgba(108,123,255,0.35), rgba(5,6,15,0) 45%), radial-gradient(circle at 10% 0%, rgba(61,255,196,0.14), rgba(5,6,15,0) 40%)',
          color: '#eceeff',
          fontFamily: 'sans-serif',
        }}
      >
        {/* planet limb */}
        <div
          style={{
            position: 'absolute',
            left: -500,
            top: 470,
            width: 2400,
            height: 2400,
            borderRadius: 1200,
            backgroundColor: '#080b22',
            border: '4px solid #3dffc4',
            boxShadow: '0 0 80px 10px rgba(61,255,196,0.45), 0 0 220px 60px rgba(108,123,255,0.45)',
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', padding: '72px 80px', width: '100%' }}>
          <div style={{ display: 'flex', fontSize: 26, letterSpacing: 8, color: '#3dffc4' }}>
            {`// ${SITE.personName.toUpperCase()}`}
          </div>
          <div style={{ display: 'flex', fontSize: 92, fontWeight: 700, letterSpacing: -3, marginTop: 28, lineHeight: 1.05 }}>
            {t.l1}
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: -3,
              lineHeight: 1.05,
              backgroundImage: 'linear-gradient(90deg, #6c7bff, #3dffc4)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {t.l2}
          </div>
          <div style={{ display: 'flex', fontSize: 28, color: '#b9bfe6', marginTop: 30 }}>{t.sub}</div>
          <div style={{ display: 'flex', fontSize: 24, letterSpacing: 4, color: '#8d98ff', marginTop: 'auto' }}>
            {new URL(SITE_URL).host.toUpperCase()}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800' } }
  );
}
