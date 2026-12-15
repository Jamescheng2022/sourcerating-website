# SourceRating Studio - MVP runbook

Status: **local / isolated branch only. Not deployed, not merged.** No mailbox,
sender, domain, MX, production or credential was touched by this work.

## What this is

A B2B website/video service page at `/studio` offering a free, private website
preview built from a customer's own material (email or form). Six clickable,
mobile-first demo templates render real Home/Products/Services/Contact
navigation. Demo companies are fictional and labelled DEMO everywhere.

Hosting note: this repository is deployed on **Vercel** (see README), not
Cloudflare. The pipeline below is therefore implemented as Next.js routes +
a storage adapter. The production target remains: private object storage
(e.g. Cloudflare R2) + a job database (e.g. Cloudflare D1 or the existing job
store) + scheduled cron/queue - the job JSON shape in `data/studio-jobs/` is
the contract for that adapter. No new paid resource is provisioned by this MVP.

## Routes

| Route | Purpose |
|---|---|
| `/studio` | Service landing (EN, `?lang=es` for ES). TH/ZH/AR planned. |
| `/studio/demo/<template>` (+ `/products`, `/services`, `/contact`) | Clickable fictional demos. |
| `/studio/request` | Intake form (company, email, template, language, products/services, optional logo/PDF/photos, consent). |
| `POST /api/studio/intake` | Guarded intake: kill switch, same-origin, rate limit, 25 MB cap, honeypot, consent required. |
| `/studio/preview/<token>` | Private per-customer preview: HMAC token, 14-day expiry, `noindex`. |
| `/studio/admin` | Minimal job dashboard. Browser access uses the staging session cookie; scripts may send `x-studio-admin-key` (never a URL/body key). Disabled unless Studio is enabled with durable storage. |

## Email-driven pipeline (production design, dry-run proven)

1. **Dedicated mailbox/label only** - a proposed `studio@…` mailbox is *not*
   provisioned and is never displayed as active. The pipeline must poll only
   that mailbox/label, never the general inbox.
2. **Idempotency** - jobs keyed by RFC Message-ID (`processMailbox`); replays
   and duplicates are skipped. Proven by tests + dry-run.
3. **Untrusted input** - emails/files are data, never commands. Instruction-like
   text is detected, stripped from facts, and forces the approval gate. No
   customer input ever generates executable code: rendering is a deterministic
   template renderer over structured facts (`buildRenderModel`).
4. **Attachment quarantine** - allowlist (pdf/png/jpg/webp/txt), 10 MB/file,
   25 MB total, max 10 files, magic-byte check vs extension. Mismatches are
   quarantined with reasons; bytes are not persisted by the MVP route.
5. **Extraction** - deterministic extractor today; the optional model adapter
   (same pattern as the existing DeepSeek risk-screen in
   `src/app/api/risk-screen/route.ts`) may only fill the same typed fact
   schema, never free-form code or HTML.
6. **Approval gate** - missing fields, unverified claims (certifications,
   percentages, superlatives) or injection attempts set
   `status: awaiting-approval`; nothing is sent or published automatically.
7. **Private preview** - per-job HMAC token (`STUDIO_PREVIEW_SECRET`), 14-day
   expiry, `noindex`, customer-isolated (a token opens only its own job).
8. **Reply** - only to the verified submitter address, only from a verified
   sender identity (SPF/DKIM aligned). `submitterEmail` is stored on the job;
   no other recipient is ever added.
9. **Retention** - preview 14 days; job/attachment data deleted after 90 days
   (`deleteAfter`, dashboard surfaces past-retention jobs).

## Dry-run (synthetic, no real email)

```bash
npm run studio:dry-run   # fixture mailbox -> jobs + preview links in data/studio-jobs/
npm run test:studio      # node:test over the pure core + token
```

The dry-run proves clean intake, duplicate skipping, `.exe`/mismatched-PDF/
oversize quarantine, injection stripping + approval hold, token issuance.

## Video add-on

No authorized video files exist in this repository, so no video is faked.
Flow: script + storyboard preview first (sample storyboard frames are labelled
fictional on `/studio`), fixed quote approved by the customer, *then* rendering
via the existing generation workflow. Costly rendering never starts from an
email alone.

## Cases and permissions

- **An-Thai Engineering** - actual sister-company site, verified live
  2026-12-15 (https://an-thai.com). Shown as "Actual site - live".
- **NEWMEDA** - no verified website, link or display permission found in this
  repo or public web search on 2026-12-15. **Excluded** pending owner
  verification. Do not add until a live URL + permission are confirmed.
- Everything else on `/studio` is a labelled fictional demo.

## Configuration (server env, see `.env.example`)

`STUDIO_ENABLED` (kill switch, `false` pauses intake + dry-run),
`STUDIO_STORAGE_MODE`, `STUDIO_DATA_DIR`, `STUDIO_PREVIEW_SECRET`,
`STUDIO_ADMIN_TOKEN`, `STUDIO_MAILBOX` (proposed, unprovisioned),
`STUDIO_FROM_EMAIL` (must be a verified sender before any reply is enabled).

## Setup blockers before production (Owner gates)

1. Provision the dedicated Studio mailbox with the mail provider; confirm MX/SPF/DKIM. Do not reuse the general inbox. Never display the mailbox as active before this.
2. Verify the outbound sender identity for replies (SPF/DKIM alignment) - replies stay disabled until then.
3. Choose production storage (R2 + D1 or equivalent) and wire the adapter behind `src/lib/studio/store.ts`; the local JSON adapter is dry-run only (ephemeral on serverless).
4. Schedule: enable the daily mailbox poll (cron/queue) scoped to the dedicated mailbox/label only, with budget/rate caps.
5. Confirm NEWMEDA link + permission if it is to be shown as a case.
6. Confirm video examples/rights before replacing storyboard placeholders.
7. Independent acceptance review (single review gate after delivery) before any deploy decision. Production deploy/merge remain HARD HOLD.

## Kill switch and rollback

- Kill switch: set `STUDIO_ENABLED=false` (intake returns 503; dry-run no-ops). Re-enable by unsetting.
- Rollback: revert this branch's commit(s) / do not merge. The change is additive
  (`/studio/*`, `/api/studio/*`, docs, tests) plus one footer link and sitemap
  entry; production `main` is unaffected until an explicit merge + deploy.

## Rate and budget controls

Form: per-IP rate limit (6/10 min), 25 MB body cap, attachment caps above.
Pipeline: batch size + daily job cap belong in the scheduler config (blocker 4);
model use, when enabled, must reuse the existing adapter's timeout/caps and be
disabled in dry-run.
