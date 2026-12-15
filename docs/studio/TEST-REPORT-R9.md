# Studio Round 9 — Cloudflare staging test report

Environment: isolated Cloudflare staging (`sr-studio-staging` Worker + D1 `sr-studio-staging` + R2 `sr-studio-staging-files`), synthetic fixture data only, sandbox mail. Public visual preview (`sr-studio-preview.pages.dev`) untouched and still submit-disabled.

## Deployed

- Worker: https://sr-studio-staging.rivercheng1021.workers.dev (versions recorded in Cloudflare dashboard; code commit `62bba75` + banner assets)
- Cron: `*/15 * * * *` (retention cleanup + outbox retry)
- Secrets: set via `wrangler secret put` (preview secret, admin token, staging access key) — values never printed or committed

## Browser flow on staging (RU request, trading preselect)

| Step | Result |
|---|---|
| RU `/studio/ru/request?template=trading` preselects trading in DOM | PASS |
| Submit fixture (company, logo.png) | PASS — job `awaiting-approval` (ISO claim gate), templateSlug=trading in D1 |
| Admin jobs API (staging+admin headers) lists job | PASS |
| Admin approve → deliver (outbox `captured`, sandbox) | PASS |
| Customer opens private link: fixture company renders, no overflow/broken images | PASS (initial failure traced to Workers Assets clean-URL redirect dropping the token segment; fixed by following asset redirects internally) |
| Customer revision request → regenerate rev2 → deliver → approve | PASS |
| Admin dashboard (mobile viewport) lists fixture | PASS (screenshot `v8/staging-admin-mobile.png`) |
| Cron emulation (`wrangler dev --test-scheduled`, seeded local D1) | PASS — past-due job deleted; failed outbox retried to `captured` (attempts 2) |

## Regression

| Check | Result |
|---|---|
| `npm run build` | PASS |
| `npm run test:studio` (core + transitions + i18n parity) | PASS |
| `npm run test:publication` | PASS |
| ESLint (studio/worker-excluded) | PASS (warnings only, pre-existing style) |
| Public visual preview `/studio` HTTP | 200 (unchanged, submit-disabled banner intact) |
| Production `sourcerating.com/studio/en` | 404 (untouched) |

## Actual vs simulated

- Actual: Worker API, D1 persistence (survives across requests), R2 object bytes (logo served back only via token route; cross-job request 404), optimistic-concurrency transitions, cron handler logic (local emulation), sandbox outbox capture rows in D1.
- Simulated/not enabled: real email sending (sandbox), mailbox polling (ingest endpoint tested only with synthetic test messages; `email()` handler stub present but Email Routing not enabled), production storage/mailbox/sender provisioning.

Screenshots: `docs/studio/screenshots/v8/` (no tokens/secrets in captures).
