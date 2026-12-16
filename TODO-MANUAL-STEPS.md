# Manual steps left after the December 2026 overhaul

Everything below needs you: an account, a real fact only you know, a photo, or a
decision about going live. Ordered by how much each one is worth.

## 1. Put it live (nothing is deployed yet)

All changes are local and uncommitted. They sit in the same working tree as your
in-progress v2 files, so review before committing.

```bash
npm run build          # passes as of this overhaul
npm run start          # preview at http://localhost:3000, check /, /fr, /contact
git add -A
git commit -m "Overhaul v1: positioning, services, i18n, SEO, contact form"
git push               # Vercel deploys from the repo
```

- Your uncommitted v2 work (`components/v2/*`, `app/styles/v2.css`, ...) would go
  out in the same commit. It only shows under `/v2/*` (noindex) while
  `NEXT_PUBLIC_SITE_VERSION` is `v1`, but commit it separately if you prefer.
- After deploying, open `https://novavespera.pro/fr` and confirm the page body is
  French (before this overhaul only the menu was).

## 2. Give the case studies real numbers

The professional case studies are the weakest sales material on the site, and I
could not fix that without inventing facts. In `lib/projects.ts`, the `aquadeep`,
`rms` and `esteps` entries have generic highlights such as "Improved uptime via
modern DevOps practices". Replace them with specifics (and update the `fr` block
of each entry to match):

- What you inherited (team size, release frequency, the problem).
- What you changed (the architecture or pipeline decision).
- One or two measured results: deploy time before/after, uptime, cost, users,
  team size led.

Same for the bullets in `lib/experience.ts`. "Cutting deployment times
noticeably" should become a number.

If a client allows it, add a logo or a sanitized architecture diagram: these three
entries have no image, so they render as text-only slides in the carousel.

## 3. Check the facts I had to assume

- **Both roles current.** You told me you hold Aquadeep (Technical Lead) and
  RMSoftware (Full-Stack Engineer) in parallel, so both are marked current on
  Experience, About, and in structured data. Aquadeep now reads
  "June 2024 — Present". Correct `lib/experience.ts` if a date is off.
- **"Freelance" in the page title.** The home title is now "Bilel Hedhli —
  Freelance Full-Stack Engineer & Technical Lead", based on the contact page
  already saying you take freelance engagements. If you want to target full-time
  roles instead, change `meta.homeTitle` and `meta.siteDescription` in
  `messages/en.json` and `messages/fr.json`.
- **Services section.** The four services on the home page (product engineering,
  cloud and DevOps, technical leadership, security by design) are built from
  claims already on your site. Edit `home.services.items` in both message files
  if you want to sell something different, or add pricing/engagement models.
- **Skills list.** I added TypeScript, Supabase and GraphQL to the About toolkit
  because your project entries use them, and removed Spring Boot (no project or
  role mentions it). Put it back in `app/[locale]/(v1)/about/page.tsx` if you use it.
- **"5 teams" and "11 projects"** are counted from `lib/experience.ts` and
  `lib/projects.ts`, so they update themselves when you edit those files.

## 4. Replace the About photo

`public/assets/headshot.webp` is a cropped, casual side-profile shot. It is the
least polished thing on the site. Replace it with a front-facing, well-lit photo
at 4:5 ratio (about 800×1000), same file name, and nothing else needs to change.

## 5. Contact form: decide whether you want server-side delivery

The old form showed "Sent" without sending anything. It now validates the fields
and opens the visitor's email app with the message filled in, and says so under
the button. That is honest and works with no backend, but a visitor without a
configured mail app gets nothing.

To receive messages directly, create an account with a form service (Formspree,
Web3Forms, or Resend with a route handler) and post the fields from
`components/ContactForm.tsx`. I did not do this because it needs an account and
an API key in your name.

## 6. SEO work that needs your accounts

- **Google Search Console**: add `novavespera.pro`, verify it, and submit
  `https://novavespera.pro/sitemap.xml`. The sitemap now lists English and French
  URLs with hreflang.
- **Bing Webmaster Tools**: same, it can import from Search Console.
- **LinkedIn and GitHub profiles**: put `https://novavespera.pro` in the website
  field of both. They are the two profiles the site's structured data points at,
  and the link back is what ties them together for search engines.
- **Share image**: `public/og-image.jpg` still carries the old positioning. Run
  `node scripts/capture-og.mjs` after deploying (check the script's target URL
  first), or design a 1200×630 card with the new headline.
- **Check the rich results**: paste the home URL and one case-study URL into
  Google's Rich Results Test after deploying.

## 7. Smaller things worth doing

- **CV**: `public/assets/Bilel-Hedhli-CV.pdf` should show both current roles, the
  same way the site now does. I did not open or edit the PDF.
- **Certifications**: the three listed on About are entry-level (Java intro,
  cybersecurity foundations, HTML5 fundamentals). An AWS certification would
  support the "AWS architecture" claim far better. Consider removing the three
  until you have a stronger one.
- **Testimonials**: one or two short quotes from a manager or client, with name
  and role, would do more for conversions than any design change. There is no
  slot for them yet; ask and I will add a section.
- **Hero video**: I kept the sunset video and toned the particle wave down behind
  a dark scrim so the headline reads. If you want the hero to match the navy and
  teal look of the rest of the site, replace `public/assets/hero.mp4` and
  `hero-poster.jpg` with calmer footage.
- **v2**: this overhaul only touched the live v1 design, plus shared data
  (`lib/projects.ts`, `lib/experience.ts`, `lib/site.ts`, structured data), which
  v2 also reads. The new home copy and services section are not in v2. If you
  plan to switch to v2, port them into the `v2` namespace of the message files.
- **Phone check**: I verified the mobile layout in a 390px frame on desktop
  Chrome, not on a real phone. Give it one pass on your own device.

## Added with the orbit hero / vaporwave update

- **Live platform stats (requests/day, uptime, latency).** The tiles are built but switched off, because I have no measured figures and will not publish invented ones. Put real values in `lib/metrics.ts` (all three) and the home page shows them instead of the career stats.
- **"Platform" cards (Inference, Search, Agents).** The copy offers these as services. Confirm you actually want to sell AI work; if not, edit `home.platform` in `messages/en.json` and `messages/fr.json`.
- **Old hero video.** `public/assets/hero.mp4` and `hero-poster.jpg` are no longer used by the home page. Delete them if you do not want them back.
- **Hidden vaporwave theme.** Type `vaporwave` on any page (not inside a form field) to switch it on; type it again to switch it off. It lasts for the browser tab's session. There is no way to trigger it on a phone without a keyboard.
- **Copy audit.** Experience bullets and project descriptions were reworded to remove vague claims. Check that each line still describes what you really did, especially at Aquadeep and RMSoftware.

## Added with the services / contact / share-image update

- **Turn on direct contact-form delivery.** The form posts to `/api/contact`, which sends through Resend. Until a key is set it keeps opening the visitor's mail app. To switch it on: create a Resend account, add `RESEND_API_KEY` in Vercel → Project → Settings → Environment Variables, then redeploy. Optional: `CONTACT_TO` (inbox; defaults to the site email) and `CONTACT_FROM` (a sender on a domain you verified in Resend; without it only the Resend account owner's address receives mail).
- **Case-study numbers (still needed from you).** For Aquadeep, RMSoftware and eSteps Health: team size you led, deploy time or release frequency before/after, uptime, number of users or sites. Add them to `lib/projects.ts` and `lib/experience.ts`.
- **Search Console and Bing Webmaster Tools.** Verify novavespera.pro and submit `https://novavespera.pro/sitemap.xml`.
- **Share image.** Now generated at `/api/og` (`?locale=fr` for French). After deploying, re-scrape the home URL in LinkedIn Post Inspector so the new image replaces the cached one.
- The "Platform cards (Inference, Search, Agents)" item above is resolved: the cards now show Web apps, Mobile apps, and Cloud and CI/CD.
