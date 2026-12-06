# Release Receipt: Third-Country Assembly & EAPA Origin Buyer Guide | 2026-12-06

## Identity

- **Title:** The Supplier Sent a "Made in Vietnam" Certificate of Origin. Why Customs Still Charged China Antidumping Duties.
- **Slug:** `third-country-assembly-certificate-of-origin-eapa-substantial-transformation-guide`
- **Category:** Policy & Customs
- **Reporting date:** 2026-12-06 (`Asia/Shanghai` / `+07:00`)
- **Public URL:** https://www.sourcerating.com/blog/third-country-assembly-certificate-of-origin-eapa-substantial-transformation-guide
- **Source manuscript SHA-256 at editorial preflight:** `97bb3f5b891503238e167e58e9a9d13ea6571e0b9e15a6cec269d8c70254ed0e`

## Editorial question

Why can a third-country supplier issue a genuine local or preferential Certificate of Origin (RCEP / Form E) without shifting non-preferential origin under U.S. substantial transformation or EU UCC Article 60, and what manufacturing and evidentiary record must an industrial buyer secure before shipment?

## Evidence reviewed

- 19 U.S.C. 1517 (EAPA): https://www.law.cornell.edu/uscode/text/19/1517
- 19 CFR Part 165: https://www.ecfr.gov/current/title-19/chapter-I/part-165
- 19 CFR 165.24: https://www.ecfr.gov/current/title-19/chapter-I/part-165/section-165.24
- 19 CFR 351.226: https://www.ecfr.gov/current/title-19/chapter-II/part-351/section-351.226
- 19 CFR 134.1: https://www.ecfr.gov/current/title-19/chapter-I/part-134/section-134.1
- 19 CFR 177.2: https://www.ecfr.gov/current/title-19/chapter-I/part-177/section-177.2
- 19 CFR 177.22: https://www.ecfr.gov/current/title-19/chapter-I/part-177/section-177.22
- Regulation (EU) No 952/2013 (Union Customs Code), Art. 60: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32013R0952
- Commission Delegated Regulation (EU) 2015/2446, Art. 32–34 & Annex 22-01: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32015R2446
- RCEP Rules of Origin Portal: https://rcepsec.org/rules-of-origin/
- RCEP Agreement Full Text PDF (ASEAN): https://www.asean.org/wp-content/uploads/2024/10/Regional-Comprehensive-Economic-Partnership-RCEP-Agreement-Full-Text.pdf
- WTO Technical Information on Rules of Origin: https://www.wto.org/english/tratop_e/roi_e/roi_e.htm

## Review and release

- **Pull request:** https://github.com/Jamescheng2022/sourcerating-website/pull/68
- **Reviewed manuscript commit:** `8dacb33a4090e4db19a2305f6837b09e202628f2`
- **Independent editorial acceptance:** Claude Opus 5.5 (`effort: medium`) **PASS** after resolving all B1–B4 and N1–N5 findings.
- **Independent GitHub code review:** `chatgpt-codex-connector` completed on `8dacb33` with 0 findings and 0 unresolved review threads.
- **Merged commit:** `9a82173b2f4a0702c1dee92a4b903ad55a6482f0`
- **Production deployment:** GitHub Deployment `8317920301` (`https://sourcerating-website-8ys0xswzn-jamescheng2022s-projects.vercel.app`, `state: success`)

## Verification

- `npm run check:publication`: PASS; 62 articles, 1,541 checks, 0 errors.
- Exact-slug source preflight: PASS; 52 checks, 0 errors.
- `npm run test:publication`: PASS; 10/10.
- `node scripts/verify-blog-cover.mjs`: PASS; 75 checks.
- `npx tsc --noEmit`: PASS.
- Targeted ESLint on changed TypeScript files: PASS.
- `npm run build`: PASS; 82 static pages generated.
- Live production readback (`--live --origin https://www.sourcerating.com`): PASS; 70 checks, 0 errors.
- Public `/blog` index includes the slug; public `/sitemap.xml` includes the canonical URL.
- Public cover (`desktop.jpg`, `mobile.webp`) and in-body WebP figures (`desktop.webp`, `mobile.webp`) return HTTP 200 with image MIME types and exact SHA-256 matches.

## Photography

Three authentic documentary photographs from Wikimedia Commons were embedded (12 responsive JPG + WebP files). Full source, license, dimensions, and SHA-256 hashes are recorded in `docs/editorial/evidence/third-country-assembly-origin-photo-rights-20261206.md`.

## Outstanding limitation

The authenticated Vercel preview and live page were not visually opened in a desktop or mobile browser viewport; responsive asset dimensions, byte budgets, public HTML, digest, metadata, and media bytes were verified programmatically.
