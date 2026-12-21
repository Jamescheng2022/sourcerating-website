# Source Rating — China Factory Inspection & Industrial Sourcing

Professional service website for [www.sourcerating.com](https://www.sourcerating.com). Built with Next.js 16, Tailwind CSS, and TypeScript. Production is the Cloudflare Pages project `sr-home-prod`; `dashboard.sourcerating.com` remains on Vercel.

## Quick Start

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # Production build
```

## Deploy production (Cloudflare Pages)

1. Build the production static export: `npm run prod:site:build`
2. Keep the existing bindings and optionally set Pages secrets on `sr-home-prod` (`DEEPSEEK_API_KEY`, `CF_REGISTRAR_READ_TOKEN`, `RESEND_API_KEY` as available). Lead mail works without `RESEND_API_KEY` through the `sr-mail-relay` Worker: deploy `cloudflare/mail-relay` and set its `MAIL_ADMIN` secret to a verified destination address before the first site deploy
3. Deploy: `npm run prod:site:deploy`
4. Attach `www.sourcerating.com` / `sourcerating.com` only after the candidate at `https://sr-home-prod.pages.dev` passes smoke checks
5. `dashboard.sourcerating.com` stays on Vercel and is never changed by this deploy

## Production environment

Production runtime bindings for `sr-home-prod`:

- `MAILER` — service binding to `sr-mail-relay`, whose `MAIL_ADMIN` secret is a verified destination address. Contact and risk-screen leads are stored in D1 first, then sent through Cloudflare Email Sending. `RESEND_API_KEY` is optional and only overrides the relay when present.
- `CONTACT_TO` — optional Resend recipient override. The Cloudflare relay always uses the fixed `MAIL_ADMIN` destination instead.
- `DEEPSEEK_API_KEY` — optional AI assessment for the free risk screen. The rules-based screen remains available without it.
- `DEEPSEEK_MODEL` — optional model override.
- `CF_ACCOUNT_ID` and `CF_REGISTRAR_READ_TOKEN` — read-only Cloudflare Registrar credentials for `/api/domains/search` and `/api/domains/check`; without the token, `sr-home-prod` delegates to the configured `sr-studio-preview` read-only endpoints. If the upstream is unavailable, the endpoints degrade to `configured: false` and the UI falls back to a typed web address.
- `SUBSCRIBERS_DB` — D1 binding to `sr-home-prod-subscribers` (migrations: `cloudflare/site-preview/migrations/0001_subscribers.sql` and `0002_inquiries.sql`). The additive `inquiries` table stores contact and risk-screen submissions before mail delivery.
- `NEXT_PUBLIC_GA_MEASUREMENT_ID` (or legacy `NEXT_PUBLIC_GA_ID`) — optional build-time Google Analytics ID.
- `prod:site:build` sets `NEXT_PUBLIC_SUBSCRIBE_ENABLED=1` and `NEXT_PUBLIC_STUDIO_MANUAL_INTAKE=1`; production must **never** set `NEXT_PUBLIC_STATIC_PREVIEW=1`.

Cloudflare Pages Functions provide `/api/contact`, `/api/risk-screen`, `/api/domains/search`, `/api/domains/check`, `/api/subscribe`, `/api/unsubscribe` and the video byte-range route. `/api/studio/*` is fail-closed because public Studio enquiries use email. The same static export is host-aware: `*.pages.dev` is `noindex` with `Disallow: /`, while `www.sourcerating.com` / `sourcerating.com` keep `index, follow` and production canonicals. Filtered `/blog?q=` / `?topic=` responses carry `X-Robots-Tag: noindex, follow`; sample pages stay `noindex`.

For non-Cloudflare previews, the Next `/api/subscribe` route can still proxy to a configured `SUBSCRIBE_UPSTREAM` with `SUBSCRIBE_PROXY_SECRET`; production Cloudflare does not use that proxy or the retired `cloudflare/subscribe-worker` folder.

All public forms apply same-origin checks, payload limits, honeypots, throttling, and structured logs without lead PII. After changing form or email configuration, verify the full browser → API → mailbox path with a clearly marked internal test.

## Push to GitHub

```bash
git init
git add -A
git commit -m "Initial commit: Source Rating website"
git branch -M main
git remote add origin https://github.com/sourcerating/sourcerating-website.git
git push -u origin main
```

## Project Structure

```
src/
├── app/                  # Next.js App Router pages
│   ├── layout.tsx        # Root layout + SEO + JSON-LD
│   ├── page.tsx          # Homepage (assembles 8 sections)
│   ├── services/         # /services
│   ├── industries/       # /industries  
│   ├── case-studies/     # /case-studies
│   ├── about/            # /about
│   ├── contact/          # /contact (with form)
│   ├── faq/              # /faq (with FAQPage schema)
│   ├── blog/             # /blog + [slug] dynamic route
│   └── not-found.tsx     # 404
├── components/
│   ├── layout/           # Header, Footer
│   ├── home/             # Hero, ValueProps, ServicesGrid, WhyChooseMe,
│   │                     # IndustriesSection, Workflow, CTASection, HomeFAQ
│   ├── shared/           # ContactForm
│   └── ui/               # SectionHeading
├── data/                 # All content: services, industries, case studies, FAQ, site config
├── lib/                  # Utils (cn) + SEO metadata generators
└── content/blog/         # Typed article files; import them from src/data/blog.ts
```

## Publish professional articles

Website publishing is governed by the versioned **[SourceRating Publishing Skill](.agents/skills/sourcerating-publish/SKILL.md)**, alongside the [editorial standard](docs/editorial/SOURCERATING_EDITORIAL_STANDARD.md).

This is a GitHub/Cloudflare Pages release procedure, not a second scheduled task. Current website routes read the `blogPosts` registry in `src/data/blog.ts`; **uploading a Markdown file into `src/content/blog` alone does not publish an article.**

The Insights library uses the generated metadata blueprint `src/content/blog/insights-phase1.json` and 8 canonical topics. After adding or changing a registered article, run:

```bash
npm run migrate:insights
npm run check:insights
```

New articles default to tier B (indexable); use an article `insights` object or `src/content/blog/insights-overrides.json` to set an explicit topic, A/C tier, format, author or CTA. Tier C stays reachable at its original URL but is `noindex, follow` and excluded from the feed and sitemap.

Run deterministic source and image checks before PR merge:

```bash
npm ci
npm run check:publication
npm run test:publication
node scripts/check-editorial-publication.mjs --slug ARTICLE_SLUG
npm run prod:site:build
```

After the reviewed PR is merged, the `source-rating-production-deploy.yml` GitHub Actions workflow builds and deploys `sr-home-prod` from `main` (it uses the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets). Verify `/build-meta.json` reports the merged commit, then verify the actual public page, cover, mobile diagrams, index and sitemap:

```bash
node scripts/check-editorial-publication.mjs --slug ARTICLE_SLUG --live --origin https://www.sourcerating.com
```

GitHub Actions runs the source preflight and Next build for publication-related PRs. Passing those checks does not replace independent editorial/factual review or production HTTP readback. Keep LinkedIn artwork/drafts separate from claims about an actually published LinkedIn post.

## Content Editing

- **Services:** `src/data/services.ts`
- **Industries:** `src/data/industries.ts`
- **Case Studies:** `src/data/case-studies.ts`
- **FAQ:** `src/data/faq.ts`
- **Site Config:** `src/data/site-config.ts` (contact, nav, social)

## SEO Features

- Page-specific meta + Open Graph + Twitter Cards
- JSON-LD Organization schema (all pages)
- JSON-LD FAQPage schema (/faq page)
- `robots.txt` + `sitemap.xml`
- Canonical URLs + semantic HTML

## Next Steps

1. Replace placeholder images in `public/images/`
2. Add new buyer guides in `src/data/blog.ts`
3. Review all content in `src/data/` files
4. Review production analytics and structured form logs after each launch
