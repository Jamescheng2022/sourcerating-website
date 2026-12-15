# Studio Round 8 — end-to-end test report

Environment: local production build (`npm run build` + `npm start`, port 3100) with
`STUDIO_ADMIN_TOKEN` / `STUDIO_PREVIEW_SECRET` test values, `STUDIO_MAIL_MODE=sandbox`
(default). Real browser (Edge CDP) + API calls. Fixture data only; no real email sent.

## Commands

```
npm run build
npm run test:studio        # core transitions/validation + i18n parity
npm run test:publication
npx eslint src/app/studio src/components/studio src/lib/studio scripts/studio
node scripts/studio/cleanup.mjs
```

## Full-loop scenario (browser, FA locale, template=construction-steel)

| Step | Result |
|---|---|
| FA request preselects construction-steel (DOM select value) | PASS |
| Submit fixture (logo.png, profile.pdf, catalog.docx) with ISO claim | PASS — job `awaiting-approval` (gate), files accepted 3 |
| Admin dashboard lists job with materials + approval reason | PASS (screenshot `v7/admin-dashboard.png`) |
| Admin approve → preview-ready | PASS |
| Admin deliver → outbox `captured` (sandbox), link issued | PASS (outbox-log line verified) |
| Customer opens link: company, products, logo route render | PASS (`v7/customer-preview.png`) |
| Customer requests revision with note | PASS |
| Admin regenerate → revision 2, deliver again | PASS |
| Customer approves revision 2 → status `approved` | PASS |
| Audit trail records all 6 transitions | PASS |

## Negative tests

| Case | Result |
|---|---|
| Duplicate submission_id replay | PASS — same jobId returned, no duplicate job |
| `.exe` upload | PASS — quarantined (type) |
| 11 MB file | PASS — quarantined (size) |
| Admin action without key | PASS — 401 |
| Cross-project file via other job's token | PASS — 404 |
| Own-job logo via valid token | PASS — 200 |
| Expired token | PASS — preview unavailable page |
| Path traversal on admin-file | PASS — 404 |
| Retention cleanup on seeded past-due job | PASS — record + files deleted |
| Template persisted server-side (`templateSlug=trading`) | PASS |

## Notes / harness findings (fixed during acceptance)

- Client file regex initially rejected Office files before submit — fixed.
- Test-harness `FormData.set()` misuse and stale-session drafts caused false failures; server behavior verified correct via curl + fresh sessions.

## Adapters vs mocks

- Real: intake API, validation/quarantine, local private file storage, deterministic renderer, token preview, admin workflow, sandbox outbox capture, cleanup.
- Mock/sandbox: email sending (capture only), local filesystem instead of R2/D1, manual admin actions instead of mailbox polling.

Screenshots: `docs/studio/screenshots/v7/` (no real tokens or PII in captures).
