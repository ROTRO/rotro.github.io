import { SITE, SITE_URL } from './site';
import { projects } from './projects';
import { roles } from './experience';
import { localizedPath } from './seo';

type Json = Record<string, unknown>;

const PERSON_ID = `${SITE_URL}/#person`;

/** schema.org Person — identity graph for the site author. */
export function personSchema(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: SITE.personName,
    alternateName: SITE.brandName,
    url: SITE_URL,
    image: `${SITE_URL}/og-image.jpg`,
    jobTitle: SITE.role,
    email: `mailto:${SITE.email}`,
    telephone: SITE.phone,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Tunis',
      addressCountry: 'TN',
    },
    worksFor: roles
      .filter((r) => r.current)
      .map((r) => ({ '@type': 'Organization', name: r.company })),
    alumniOf: [
      { '@type': 'CollegeOrUniversity', name: 'Higher Institute of Technology, Rades' },
      { '@type': 'CollegeOrUniversity', name: 'Higher Institute of Technology, Bizerte' },
    ],
    award: 'First Prize, Orange POESAM 2023 (eSteps Health team)',
    sameAs: [SITE.linkedin, SITE.github],
    knowsAbout: [
      'AWS',
      'Cloud Architecture',
      'Full-Stack Engineering',
      'Angular',
      'Node.js',
      'NestJS',
      'React',
      'Next.js',
      'Flutter',
      'CI/CD',
      'Technical Leadership',
    ],
  };
}

/** schema.org WebSite — helps search engines understand the site root. */
export function websiteSchema(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: `${SITE.personName} — ${SITE.brandName}`,
    alternateName: SITE.brandName,
    url: SITE_URL,
    inLanguage: ['en', 'fr'],
    author: { '@id': PERSON_ID },
  };
}

/** schema.org ItemList of CreativeWork — the project portfolio. */
export function projectsSchema(locale = 'en'): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Selected work — ${SITE.personName}`,
    itemListElement: projects.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'CreativeWork',
        name: p.name,
        description: p.desc,
        keywords: p.stack.join(', '),
        url: `${SITE_URL}${localizedPath(locale, `/projects/${p.id}`)}`,
        ...(p.live ? { sameAs: p.live } : {}),
      },
    })),
  };
}

/** schema.org BreadcrumbList from `[label, path]` pairs (paths already locale-prefixed). */
export function breadcrumbSchema(trail: [string, string][]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(([name, path], i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      item: `${SITE_URL}${path === '/' ? '' : path}`,
    })),
  };
}
