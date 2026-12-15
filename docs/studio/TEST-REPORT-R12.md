# SourceRating Studio — Round 12 remediation report

Delta re-review this round addresses: the independent Round-11 delta review
(T3 thread `1c2405c2-edb9-4e4a-be77-5ae9d8317b53`). Eight material defects were
re-checked against the source, not against the previous reports.

| Item | Value |
|---|---|
| Baseline examined | `47bb56abb9868e832e1450b4909bc5eeea169b17` (`fix/studio-final-audit-20261216`) |
| Fix commit | `1c7e32ab0300a77ac3112db61c1a257a2910b5ce` |
| Branch | `fix/studio-final-audit-20261216` (no force-push, not merged to `main`) |
| Toolchain | Node `v24.15.0`, Next.js `16.3.0`, TypeScript `5.7`, `wrangler@4.173.1` (pinned devDependency) |
| Test suites | 4 suites / **65 tests**, all passing |
| Static export | Built from the clean fix commit, `dirty: false`, SHA stamped in `cloudflare/staging/out/build-meta.json` |
| Staging deploy this round | **Not performed** (see "Deployment identity" below) |
| Production | **HARD HOLD, untouched** — no DNS, `main`, production DB, live mail, real customer data or secrets were changed |

## Status words (kept distinct)

| Status | This round |
|---|---|
| Plan agreed | yes |
| Code/content done | yes (`1c7e32a`) |
| Independent audit passed | **no** — this report is the executor's evidence, not an audit result |
| Preview verified | local builds only (`next build`, static export, `wrangler deploy --dry-run`) |
| Live in production | **no** — production remains disabled and unchanged |
| Real business function usable | **no** — no customer traffic, staging Worker not redeployed this round |

## Finding 1 — Durable, atomic, bounded mail processing

**PASS (local).**

Implementation: new storage-agnostic `src/lib/studio/outbox.ts`; the Worker wires
it to D1 (`d1OutboxStore`) and the sandbox/Resend senders.

- Bounded scan: `listDue(nowIso, limit, maxAttempts)` returns at most 20 rows per
  cron run, due-now only (`attempts < 5`), never `exhausted`/`superseded`.
- Claim before send: `UPDATE outbox SET status='sending' WHERE id = ? AND status = ?
  AND attempts = ?` is a compare-and-set; the losing concurrent run gets
  `conflict` and sends nothing.
- One attempt increment per send; backoff 5/10/20/40/60 min via `next_attempt_at`;
  `last_error` persisted (migration `0003_outbox_retry_metadata.sql`).
- Terminal states: `exhausted` after the 5th failure, `superseded` when the job's
  current outbox row is not this row (older revision, or job deleted).
- The delivery result is saved with the job through one optimistic-lock batch
  (`EXISTS(version + 1)` guard), so a late delivery cannot overwrite a concurrent
  admin write; the row is left retryable with an explicit conflict error.
- Every send carries `Idempotency-Key: <outbox row id>` to the provider.
- `retry-email` re-queues without incrementing attempts (no double count).

Evidence (`node --test scripts/studio/test-worker.mjs`, in-memory D1/R2 double):

```
ok 1 - outbox: bounded scan sends at most 20 rows per cron run
ok 2 - outbox: exhausted and superseded rows leave the retry set permanently
ok 3 - outbox: only the current revision is delivered after a regenerate
ok 4 - outbox: two concurrent cron runs deliver a row exactly once
ok 5 - outbox: a failure increments attempts once, backs off and persists with the job
ok 6 - outbox: five failed attempts exhaust the row and stop retries
ok 7 - outbox: a concurrent job write is not overwritten by a late delivery result
ok 8 - outbox: the sandbox sender never calls an external service
```

plus `regressions: retry-email does not consume two attempts`,
`studio: outbox attempts are capped (retry exhausted -> error)`.

## Finding 2 — Production fail-closed on one durable Cloudflare topology

**PASS (local).**

- `src/lib/studio/availability.ts`: `studioEnabled()` requires
  `STUDIO_ENABLED === "true"` **and** `STUDIO_STORAGE_MODE=cloudflare-d1`
  (`DURABLE_STORAGE_MODES`). Unset, misspelled or `local-dry-run` never qualifies.
- Worker `isEnabled()` now also requires the literal `"true"` (the previous
  fail-open `!== "false"` is gone). Admin, intake, ingest and the admin file route
  return 503 when disabled; `/api/studio/version` reports `enabled` and
  `environment`.
- `/studio` is removed from the sitemap and the site footer unless enabled; the
  demo pages stay reachable by direct URL, so the public visual preview is intact.

Evidence:

```
ok 17 - studio availability is fail-closed without an explicit opt-in and durable storage
ok 18 - the sitemap and footer only advertise /studio when the service is enabled
ok 17 - auth: the kill switch disables intake and admin
ok 18 - auth: an unset STUDIO_ENABLED fails closed
```

## Finding 3 — Restrictive same-origin / CORS policy

**PASS (local).**

`allowedOrigin(req)` compares the full origin against an exact allowlist (workers.dev
origin, `sr-studio-preview.pages.dev`) and `OPTIONS` is answered from that helper
instead of echoing any `Origin`. `Vary: Origin` is always set; no `*` is ever emitted.

```
ok 9  - CORS: OPTIONS reflects only allowed origins        (incl. https://…pages.dev.evil.example -> no header)
ok 10 - CORS: JSON responses never grant an unknown origin
```

## Finding 4 — Server-side admin authentication/authorization

**PASS (local).**

- Browser dashboard: staging Worker session cookie only (`Secure; HttpOnly;
  SameSite=Lax`, HMAC-signed, 8 h), `x-csrf-token` double-submit required on
  cookie-authenticated POSTs.
- `x-studio-admin-key` remains only for scripts/machines; `?key=` and `body.key`
  are gone from the Worker **and** from all Next routes and client components.
- Constant-time comparison (`crypto.timingSafeEqual` over SHA-256 digests) in both
  `cloudflare/staging/src/index.ts` and `src/lib/studio/admin-auth.ts`.
- Job IDs validated with `JOB_ID_RE` before any query; malformed cookies/tokens are
  decoded defensively and return 401/400, never 500.
- Login attempts recorded in `login_attempts` and rate-limited; the ledger is
  pruned daily by the scheduled handler.

```
ok 13 - auth: admin token is never accepted from a URL query or JSON body
ok 14 - auth: wrong admin token is rejected
ok 15 - auth: cookie-authenticated POST requires the CSRF header
ok 16 - auth: malformed cookies and job ids are rejected without a 500
ok 19 - no admin credential is accepted from a URL or JSON body, and comparisons are constant-time   (source-level, Next routes + client)
```

`AdminClient.tsx` / `AdminActions.tsx` no longer hold or transmit any credential
(`adminKey`, `?key=` and `x-studio-admin-key` are absent from both files).

## Finding 5 — Upload handling, file delivery and response headers

**PASS (local).**

- `Content-Length` is required (411 otherwise) before any buffering, in the Worker
  and in `src/app/api/studio/intake/route.ts`.
- Caps enforced cumulatively while iterating parts (25 MB total, per-file limit,
  max 10 files) instead of trusting the declared header alone.
- Office files must be a real OOXML package (`504b0304` **and** `[Content_Types].xml`
  at byte 30), not bare ZIP magic; binaries with fewer than 4 header bytes are
  quarantined. The intake route now hashes the first 160 bytes so the check can
  actually pass.
- Customer preview file route is image-only (415 for PDFs), `Cache-Control:
  private, no-store`, `nosniff`, sandbox CSP, and path traversal is flattened.
- Admin downloads are `Content-Disposition: attachment` and `no-store`.
- Every Worker response passes through `withSecurityHeaders` (nosniff, DENY,
  no-referrer, CSP `frame-ancestors 'none'`, HSTS, `X-Robots-Tag: noindex`).

```
ok 19 - headers: every response carries the baseline security headers
ok 20 - upload: a submission without Content-Length is refused before buffering
ok 21 - upload: an oversized declared body is refused with 413
ok 22 - upload: OOXML requires a real package, not just ZIP magic
ok 23 - files: the customer preview route serves images only
ok 24 - files: admin downloads are attachment-only and no-store
ok 15 - attachment magic validation rejects spoofed and unverifiable binaries
ok 16 - the intake route hashes enough header bytes for the OOXML check
ok 31 - office files require a real OOXML package, mismatched office content quarantined (updated from the bare-ZIP expectation)
```

## Finding 6 — Reproducible build, deployment identity, rollback

**PASS (build + identity mechanism), BLOCKED (live verification this round).**

- The export mode is a committed switch: `STUDIO_STATIC_EXPORT=true` makes
  `next.config.ts` emit `output: "export"`, `images.unoptimized` and skip
  `headers()`. No deploy-time source patching.
- `scripts/studio/build-worker.mjs`: refuses a dirty tree (unless `--allow-dirty`
  for a local check), refuses a SHA that is not `HEAD`, parks the routes that
  cannot exist in a static export (`src/app/api` → `_api`, `src/app/page.tsx` →
  `_page.tsx`, `src/app/blog` → `_blog`; private folders are not routed) and
  restores them in `finally`, then writes `cloudflare/staging/out/build-meta.json`
  with the SHA, build time, Node version and dirty flag.
- `scripts/studio/deploy-worker.mjs`: refuses to run unless the built SHA equals
  `HEAD`, the tree was clean, `wrangler.toml` is `sr-studio-staging` (not
  production), and mail ingest matches the flag; deploys with
  `--var STUDIO_BUILD_SHA:<sha>`, then reads `/api/studio/version` back and fails
  if `buildSha` or `mailIngest` differ, printing the `wrangler rollback` command.

Recorded build (from the clean code commit `1c7e32a`):

```json
{ "buildSha": "1c7e32ab0300a77ac3112db61c1a257a2910b5ce",
  "builtAt": "2026-12-15T23:16:40.384Z", "node": "v24.15.0", "dirty": false }
```

Any later docs-only commit changes `HEAD`, so the assets are rebuilt from the new
tip before deploying; `deploy-worker.mjs` refuses to ship metadata whose `buildSha`
is not `HEAD`, so the recorded identity can never drift from the code.

Deploy dry run (identity checks pass, upload not performed):

```
deploy-worker: sr-studio-staging <- 1c7e32ab0300a77ac3112db61c1a257a2910b5ce (2026-12-15T23:16:40.384Z) [dry run]
deploy-worker: $ npm exec -- wrangler deploy --config cloudflare/staging/wrangler.toml --var STUDIO_BUILD_SHA:1c7e32ab… --var STUDIO_ENVIRONMENT:staging --var MAIL_INGEST_ENABLED:false --var STUDIO_ENABLED:true
```

Wrangler bundle check (`--dry-run`, no upload): compiles, 444.21 KiB / 91.94 KiB
gzip, bindings `DB`, `FILES`, `ASSETS`, `CF_VERSION_METADATA`, five vars.

**Limitation (stated, not hidden):** the live Worker was **not** redeployed this
round, so `/api/studio/version` still reports the previous deployment, not
`1c7e32a`. Two reasons: this run was scoped to a fix branch, and replacing the
Worker the reviewers are currently evaluating also requires applying the additive
migration `0003_outbox_retry_metadata.sql` to the staging D1. The exact commands
are in `docs/studio/OPERATIONS.md`; until they are run, the deployment identity is
**unverified**, and this report does not claim otherwise.

```
ok 22 - deployment scripts stamp and verify the build identity
ok 20 - the static export is a committed switch, not a deploy-time patch
ok 23 - the sitemap declares itself static so the export build can emit it
ok 11 - CORS: the deployment identity endpoint reports build and Worker version
```

## Finding 7 — Private preview revocation / regeneration lifecycle

**PASS (local).**

- Shared predicate `isPreviewTokenStale(job, token)` in `core.ts`: stale when
  `previewRevokedAt` is set, when the job is `rejected`, or when the token
  revision differs from the job revision. Used by both preview routes (Worker and
  Next) and by the preview action route.
- `regenerate` clears `previewRevokedAt`, bumps the revision and issues a **fresh
  14-day** window; the Worker mints the new link with the new expiry and revision,
  not the previous ones.
- `revoke-preview` kills the current link immediately; a rejected job invalidates
  outstanding tokens for both reading and approving.

```
ok 25 - preview lifecycle: revoke kills the link, regenerate re-issues a new one
ok 26 - preview lifecycle: a rejected job invalidates outstanding tokens
ok 27 - preview data omits internal fields            (audit/outbox/messageId/submitterEmail never leave the server)
ok 12 - preview token staleness: revoke, reject and revision mismatch all invalidate
ok 13 - regenerate after revoke clears the revocation and bumps the revision
ok 37 - preview tokens are per-job, unguessable without secret, and expire
```

## Finding 8 — Locale, render, template and privacy corrections

**PASS (local).**

- The render model is localized for all 13 locales (`RENDER_LABELS[lang]`,
  `getDemoContent(lang, template)`) instead of collapsing to en/es.
- Preview chrome (banner, revision line, last note, confirm prefix, footer, photo
  credit) is localized with placeholders, and the page renders `lang`/`dir`
  (RTL for ar/fa/ur) with locale-aware date formatting.
- The 14 English "Cloudflare preview" privacy sentences were replaced with real
  translations in all 13 locales (0 remaining "Cloudflare" occurrences in the
  privacy copy); Vietnamese `anthaiBadge`/`newmedaBadge` fixed (they were English).
- Demo CTAs keep `?template=<slug>`; the request page no longer reads server
  `searchParams` (unexportable) and `StudioRequestForm` preselects the template
  from the URL and session draft client-side, still whitelist-validated.

```
ok 4  - render model is localized for all 13 locales (no collapse to en/es)
ok 5  - RTL locales are marked RTL and LTR locales LTR
ok 6  - preview chrome is complete for every locale (no hardcoded English fallback)
ok 7  - the privacy page copy carries no vendor-specific hardcoded sentence
ok 8  - the English dictionary contains no Vietnamese text
ok 9  - all 13 locale dictionaries have real badge and link copy
ok 10 - demo CTAs keep the selected template in the request URL
ok 11 - the preview page is rendered with lang and dir
ok 21 - the request page is prerenderable and still preselects from ?template=
ok 2  - every locale dictionary is fully translated (key parity, no English leakage)
ok 3  - demo content translated for every locale and template
```

## Preserved invariants

- UUID job IDs (`stableJobId` returns `job-<uuid>`; dedupe stays on RFC Message-ID) —
  `ok 34 - job IDs are unique random UUIDs (no hash collisions)`.
- Inbound mail ingestion stays disabled: `MAIL_INGEST_ENABLED=false`, the
  `email()` handler no-ops, `POST /api/studio/ingest/email` returns 503 —
  `ok 28 - inbound mail ingestion stays disabled by default`.
- Visual design and scope unchanged; `/studio` demo pages remain reachable; the
  public visual preview (`sr-studio-preview.pages.dev`) was not touched.
- No new paid service, plan, credential, DNS record or production database change.

## Verification commands and results

| Command | Result |
|---|---|
| `npm run test:studio` | 14 + 3 + 20 + 28 = **65 tests, 0 fail** |
| `npm run test:publication` | 10 tests, 0 fail |
| `npx tsc --noEmit` | exit 0 |
| `npx eslint src/app/api/studio src/app/studio src/components/studio src/lib/studio scripts/studio …` | **0 errors** (7 warnings, pre-existing shape: `_`-prefixed destructured omissions and `_messageId`) |
| `npm run build` (server build) | success, all routes compiled |
| `node scripts/studio/build-worker.mjs` (clean commit) | success, `dirty: false`, SHA stamped |
| `node scripts/studio/deploy-worker.mjs --dry-run` | identity checks pass |
| `wrangler deploy --dry-run --outdir …` | bundle compiles, bindings resolved, no upload |

Pre-existing, not introduced here: `npm run lint` over the whole repository still
reports one error in `scripts/qa-mediterranean-20261109.cjs` (`require()` import),
a file that is untouched at `47bb56a`; it is out of Studio scope and left alone.

## Open items handed back

1. **Live deployment identity** — run, in order:
   `npx wrangler d1 migrations apply sr-studio-staging --remote --config cloudflare/staging/wrangler.toml`
   then `node scripts/studio/deploy-worker.mjs`; record `buildSha` and
   `workerVersion` from `/api/studio/version`.
2. **Independent audit** — this report is executor evidence; a separate reviewer
   must confirm the eight findings before any production consideration.
3. **Owner gates unchanged** — dedicated mailbox/SPF-DKIM before real mail,
   production storage provisioning, publishable privacy wording at cutover.
