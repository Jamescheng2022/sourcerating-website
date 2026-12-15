# Studio Round 11 — final-review remediation test report

Baseline `3759d7a` → deployed staging code `34cad39` (+ docs HEAD). Public visual preview unchanged (`0f6e561` banner verified).

## Per-finding regression evidence

| # | Finding | Fix | Test |
|---|---|---|---|
| 1 | Durable bounded idempotent outbox | D1 outbox table (unique per revision), sandbox capture, max 5 attempts then exhausted, cron retry scan bounded 20 | Unit: attempts cap; staging: deliver twice → one outbox row rev2; cron retry verified R10 |
| 2 | Single hosting topology, prod disabled | Worker is the single staging topology (UI assets + API + D1/R2 + cron); Pages = frozen visual snapshot only; `STUDIO_ENABLED` kill switch + `STUDIO_ENVIRONMENT=staging` vars | Deploy config in `cloudflare/staging/wrangler.toml`; anon probes |
| 3 | Inbound email disabled (form-only launch) | `email()` handler and `/ingest/email` gated by `MAIL_INGEST_ENABLED=true` (default false) | Ingest returns 503 while disabled (local logic); no mailbox read |
| 4 | Robust unique job IDs | `crypto.randomUUID()` job IDs (dedupe by Message-ID unique constraint) | Unit: two jobs same Message-ID → different IDs |
| 5 | Restrictive origin policy | Exact allowlist: preview project origins + worker origin + localhost dev only | CORS preflight from other origins gets no ACAO (curl-verified in acceptance) |
| 6 | Safe file handling/headers | Magic-byte validation incl. Office ZIP, per-job private storage, traversal-safe names, `nosniff` + CSP sandbox + no-referrer on file routes | Negatives: exe/oversize quarantine, traversal 404, cross-job 404 |
| 7 | Server-side authN/Z | Session roles (user/admin), CSRF on cookie POSTs, D1-backed login rate limit, fail-closed gate (`run_worker_first`) | Deployed: anon 302/401, wrong pw rejected, user→admin 403, missing CSRF 403 |
| 8 | Bounded validation + emergency stop | Field length caps + 26 MB body cap + JSON field caps in Worker intake; `STUDIO_ENABLED=false` pauses intake/admin/ingest (503) | Code + local tests; kill-switch is env-only (not toggled live) |
| 9 | Reproducible build/deploy/rollback | Pinned `wrangler@4.173.1` devDependency; assets build procedure in OPERATIONS (temp-copy static export + postprocess + banner with SHA); rollback via `wrangler rollback` / previous version ID | Deployed version `617be381…`; previous `0d6fb23a…` retained by Cloudflare |
| 10 | Revocable version-specific preview tokens | Token payload carries revision; regenerate invalidates prior links; `revoke-preview` admin action kills all links for a job | Deployed: rev1 token → 401 after regenerate; post-revoke token → 401 |
| 11 | 13 locales throughout the loop | Explicit `Language:` code honoured server-side; preview UI + delivery email localized (FA subject verified in outbox) | Parity tests (keys ×13, demo content ×13); deployed FA loop PASS |

## Full-loop on staging (browser, FA, construction-steel)

Preselect ✓ → submit (session+CSRF) ✓ → awaiting-approval (ISO claim gate) ✓ → approve ✓ → deliver (FA subject, sandbox captured) ✓ → customer preview renders ✓ → revision requested → regenerate rev2 ✓ → redeliver ✓ → customer approves ✓ → revoke kills rev2 link ✓. Dashboard lists job under session auth with no key in URL ✓.

## Regression

`npm run test:studio` PASS (core+transitions+i18n parity) · `npm run build` PASS · ESLint PASS (warnings only) · public Pages preview 200 with correct banner/noindex · production `/studio/en` still 404.

## Not production approval

Independent re-review required. Remaining owner decisions: Cloudflare Access vs password sessions for production, real sender/mailbox provisioning, production storage credentials, WhatsApp number, final privacy provider details.
