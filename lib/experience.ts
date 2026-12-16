export interface RoleTranslation {
  period?: string;
  location?: string;
  title?: string;
  bullets?: string[];
}

export interface Role {
  period: string;
  current?: boolean;
  location?: string;
  title: string;
  company: string;
  bullets: { text: string; win?: boolean }[];
  /** French translation override for period/location/title/bullet text. */
  fr?: RoleTranslation;
}

/** Work history — newest first. Drives the Experience timeline. */
export const roles: Role[] = [
  {
    period: 'June 2024 — Present',
    current: true,
    title: 'Technical Lead',
    company: 'Aquadeep',
    bullets: [
      { text: 'Design and deploy the company’s cloud systems on AWS.' },
      { text: 'Lead the engineering team and own the CI/CD pipelines, removing manual steps from releases.' },
      { text: 'Improve system uptime through DevOps practices.' },
    ],
    fr: {
      period: 'Juin 2024 — Présent',
      title: 'Lead technique',
      bullets: [
        'Conception et déploiement des systèmes cloud de l’entreprise sur AWS.',
        'Direction de l’équipe d’ingénierie et responsabilité des pipelines CI/CD, avec suppression des étapes manuelles de mise en production.',
        'Amélioration de la disponibilité des systèmes grâce aux pratiques DevOps.',
      ],
    },
  },
  {
    period: 'Jan 2026 — Present',
    current: true,
    title: 'Full-Stack Engineer',
    company: 'RMSoftware',
    bullets: [
      { text: 'Design AWS architectures for production workloads.' },
      { text: 'Build full-stack applications with Angular, NestJS, Flutter and Ionic.' },
      { text: 'Implement authentication, authorization and data protection.' },
      { text: 'Define the microservices structure and the deployment strategy.' },
    ],
    fr: {
      period: 'Janv. 2026 — Présent',
      title: 'Ingénieur Full-Stack',
      bullets: [
        'Conception d’architectures AWS pour des charges de production.',
        'Développement d’applications full-stack avec Angular, NestJS, Flutter et Ionic.',
        'Mise en place de l’authentification, des autorisations et de la protection des données.',
        'Définition de la structure en microservices et de la stratégie de déploiement.',
      ],
    },
  },
  {
    period: 'May 2023 — Mar 2024',
    location: 'Remote · Boston, MA-based startup',
    title: 'Full-Stack Engineer',
    company: 'eSteps Health',
    bullets: [
      { text: 'Backend and full-stack development on a real-time healthcare SaaS platform, with Node.js, Angular and AWS.' },
      { text: 'Worked on real-time patient monitoring features and MongoDB performance.' },
      { text: 'Member of the product engineering team, also handling releases and reliability work.' },
      { text: 'The product won First Prize at Orange POESAM 2023.', win: true },
    ],
    fr: {
      period: 'Mai 2023 — Mars 2024',
      location: 'À distance · startup basée à Boston, MA',
      title: 'Ingénieur Full-Stack',
      bullets: [
        'Développement backend et full-stack sur une plateforme SaaS santé en temps réel, avec Node.js, Angular et AWS.',
        'Travail sur les fonctionnalités de suivi patient en temps réel et sur la performance MongoDB.',
        'Membre de l’équipe d’ingénierie produit, également en charge des mises en production et de la fiabilité.',
        'Le produit a remporté le premier prix à Orange POESAM 2023.',
      ],
    },
  },
  {
    period: 'Feb 2022 — May 2023',
    title: 'IT Project Manager',
    company: 'NOVASOLVD',
    bullets: [
      { text: 'Managed IT projects with roadmaps, timelines and milestones.' },
      { text: 'Split legacy codebases into modules to reduce operating costs.' },
      { text: 'Built automated CI/CD pipelines that shortened deployments.' },
    ],
    fr: {
      period: 'Févr. 2022 — Mai 2023',
      title: 'Chef de projet IT',
      bullets: [
        'Gestion de projets IT avec feuilles de route, plannings et jalons.',
        'Découpage de bases de code legacy en modules pour réduire les coûts d’exploitation.',
        'Mise en place de pipelines CI/CD automatisés qui ont raccourci les déploiements.',
      ],
    },
  },
  {
    period: 'Oct 2020 — Dec 2021',
    title: 'Full-Stack Developer',
    company: 'DnD Services',
    bullets: [
      { text: 'Built web and mobile apps for clients with Angular, Ionic and Node.js.' },
      { text: 'Designed MongoDB and Firebase databases.' },
      { text: 'Launched a hybrid mobile app to production.' },
    ],
    fr: {
      period: 'Oct. 2020 — Déc. 2021',
      title: 'Développeur Full-Stack',
      bullets: [
        'Développement d’applications web et mobiles pour des clients avec Angular, Ionic et Node.js.',
        'Conception de bases de données MongoDB et Firebase.',
        'Lancement d’une application mobile hybride en production.',
      ],
    },
  },
];

/** Resolve the role list for the given locale, merging `fr` overrides onto the English base. */
export function localizeRoles(items: Role[], locale: string): Role[] {
  if (locale !== 'fr') return items;
  return items.map((r) => {
    const t = r.fr;
    if (!t) return r;
    return {
      ...r,
      period: t.period ?? r.period,
      location: t.location ?? r.location,
      title: t.title ?? r.title,
      bullets: t.bullets ? r.bullets.map((b, i) => ({ ...b, text: t.bullets![i] ?? b.text })) : r.bullets,
    };
  });
}
