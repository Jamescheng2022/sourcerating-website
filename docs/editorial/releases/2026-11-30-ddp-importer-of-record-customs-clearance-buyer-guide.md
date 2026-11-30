# Release Receipt: DDP Importer of Record Buyer Guide | 2026-11-30

## Identity

- **Title:** Your Supplier Offered DDP. Why the Factory Still May Not Be the Importer of Record.
- **Slug:** `ddp-importer-of-record-customs-clearance-buyer-guide`
- **Category:** Policy & Customs
- **Reporting date:** 2026-11-30 (Asia/Shanghai)
- **Public URL:** https://www.sourcerating.com/blog/ddp-importer-of-record-customs-clearance-buyer-guide
- **Source manuscript SHA-256 at editorial preflight:** `1a3db329d2fee8dc69f9e245e673a726d143220ba838eaf918865689a0fe6ca7`

## Editorial question

Why can a foreign seller quote a complete DDP price without having the legal authority to make the destination customs entry, and what must an industrial buyer verify before shipment?

## Evidence reviewed

- ICC, Incoterms 2020 official overview: https://iccwbo.org/business-solutions/incoterms-rules/incoterms-2020/
- 19 CFR 101.1: https://www.ecfr.gov/current/title-19/chapter-I/part-101/section-101.1
- 19 CFR 141.11: https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.11
- 19 CFR 141.17: https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.17
- 19 CFR 141.18: https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.18
- 19 CFR 141.61: https://www.ecfr.gov/current/title-19/chapter-I/part-141/section-141.61
- 19 CFR 113.62: https://www.ecfr.gov/current/title-19/chapter-I/part-113/section-113.62
- 19 CFR 152.103: https://www.ecfr.gov/current/title-19/chapter-I/part-152/section-152.103
- CBP Basic Importing and Exporting: https://www.cbp.gov/trade/basic-import-export

All listed source URLs returned HTTP 200 during the editorial preflight on 2026-11-30.

## Review and release

- **Pull request:** https://github.com/Jamescheng2022/sourcerating-website/pull/66
- **Reviewed manuscript commit:** `f32e74424f6806f21e8d5f88bd409bce1a3d26e4`
- **Independent GitHub review:** Codex review completed with 0 findings and 0 unresolved review threads.
- **Merged commit:** `9e862b499ac85b72c2fa5650d2cffaeaaba04c67`
- **Vercel production deployment:** `dpl_AGCHrHyhbfvQMo1W4WuTW2rntGL4`
- **Production status:** READY
- **Production aliases:** `www.sourcerating.com`, `sourcerating.com`, `sourcerating-website.vercel.app`

## Verification

- `npm run check:publication`: PASS; 61 articles, 1,491 checks, 0 errors.
- Exact-slug source preflight: PASS; 43 checks, 0 errors.
- `npm run test:publication`: PASS; 10/10.
- `node scripts/verify-blog-cover.mjs`: PASS; 74 checks.
- `npx tsc --noEmit`: PASS.
- `npm run build`: PASS; 81 static pages generated.
- Targeted ESLint on changed TypeScript: PASS.
- Live production readback: PASS; 61 checks, 0 errors.
- Public `/blog` index includes the slug; public sitemap includes the canonical URL.
- Public cover, mobile cover and in-body photos return HTTP 200 with image MIME types.
- Public HTML exposes the expected H1, canonical URL, raster JPG Open Graph image, full article body, source links and all three photographs.

## Photography

Three authentic documentary photographs were embedded. Full source, licence, dimensions and hashes are recorded in `docs/editorial/evidence/ddp-importer-of-record-photo-rights-20261130.md`.

## Outstanding limitation

The authenticated Vercel preview was not visually opened. Mobile/responsive asset dimensions and byte budgets were verified, and public HTML and media were read back, but no browser viewport screenshot or touch-device visual inspection was performed.

Repository-wide `npm run lint` also remains blocked by a pre-existing require-import error in `scripts/qa-mediterranean-20261109.cjs`, unrelated to this article. Targeted lint on the changed TypeScript files passed.
