# Studio Round 10 — security remediation test report

Baseline: repo `2765fdc`, deployed staging `62bba75` → hardened deploy `34cad39`+`62bba75`→ final Worker version (see OPERATIONS). Public Pages visual preview untouched (`0f6e561`, verified by banner + headers).

## Exposure audit (values never printed)

| Scope | Finding |
|---|---|
| Git history (all commits) for the 3 previously issued staging secret values | **None present** — searched every commit tree |
| Committed `.wrangler/tmp` bundles (cb057be, later untracked) | Code only, no secret values; now untracked + ignored (`**/.wrangler/`) |
| Deployed worker-served JS bundle | **Contained the old staging access key** (client-injected header) — confirmed exposure path; key deleted/rotated, new bundle contains no credential (verified in chunk) |
| Pages visual-preview JS | Never contained the staging key (env only set for worker UI build) |
| Admin token in URLs (test flows) | Used only in local test scripts (temp dir, uncommitted) and query strings during acceptance; rotated regardless |
| Screenshots | Page pixels only (no address bar); no tokens/keys visible |

Rotation: `STUDIO_PREVIEW_SECRET`, `STUDIO_ADMIN_TOKEN` rotated; `STAGING_ACCESS_KEY` deleted; new `STAGING_USER_PASSWORD`, `STAGING_ADMIN_PASSWORD`, `STAGING_SESSION_SECRET` issued via `wrangler secret put`. All old credentials invalid (old staging key → 403 on API; old preview tokens fail HMAC under rotated secret).

## Deployed acceptance (real browser, workers.dev)

| Check | Result |
|---|---|
| Anonymous GET `/studio/en` | PASS — 302 → `/auth/login?next=…` |
| Anonymous API (`/api/studio/admin/jobs`) | PASS — 401 |
| Wrong password | PASS — rejected with error page |
| User login → preserved `next`, template preselect intact | PASS |
| User role → admin action | PASS — 403 |
| Cookie POST without CSRF header | PASS — 403 |
| Admin login → dashboard lists jobs | PASS (screenshot `v9/admin-authenticated-mobile.png`) |
| Session tamper/expiry path (bad cookie via curl) | PASS — treated as anonymous (302/401) |
| Customer preview token still works without staging session | PASS (R9 loop re-verified pre-rotation; post-rotation tokens re-minted in R10 flow) |
| Favicon/_next assets needed by login page | Served; no credentials in JS (chunk grep) |

## Cron evidence

- Config: `*/15 * * * *` registered on the staging Worker (deploy output confirms schedule).
- Remote seeded past-due job (`job-cronr9old`, delete_after 2026-02-01): **deleted by the real cron** — only manual deletion in this round was the retry seed row, after dashboard-crash diagnosis.
- Local emulation (`wrangler dev --test-scheduled`): seeded past-due job deleted; seeded failed outbox retried → `captured`, attempts 2.
- Leftover local `wrangler dev` background process from R9 was stopped (it had also produced the first scheduled-run evidence).

## Regression

| Check | Result |
|---|---|
| `npm run build` | PASS |
| `npm run test:studio` (core + i18n parity) | PASS |
| `npm run test:publication` | PASS |
| ESLint (touched areas) | PASS (warnings only, pre-existing) |
| Public visual preview | 200, banner `0f6e561`, noindex headers intact, submit-disabled intact |
| Production `sourcerating.com/studio/en` | 404 (untouched) |

## Not production-ready until

Independent security review; Cloudflare Access (or equivalent verified-identity auth) replacing password sessions if available on the account’s zone setup; real sender/mailbox provisioning; production storage credentials. No remote history rewrite performed (no secret values were in history — rotation makes any bundle-embedded credential from the old key useless).
