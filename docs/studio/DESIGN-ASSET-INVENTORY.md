# Studio design asset inventory (recovery pass, 2026-12-15)

Visual rebuild prioritized recovering proven own assets before any new design.
Private Drive ACLs were **not** bypassed. Nothing confidential or third-party
branded is redistributed here; recovered material below is our own branch/code.

## Recovered and reused (ranked by visual readiness)

| # | Asset | Source | Readiness | Use in this rebuild |
|---|---|---|---|---|
| 0 | **Six-template source (A Swiss Grid, B Obsidian HUD, C Euro Hilti, D Nippon Book, E Heavy Force, F Liquid App)** | Owner-recovered Drive file, placed locally as `an_thai_6_templates.private.html` — verified 1,871,849 bytes, 654 lines, SHA-256 `592216cf…a143` (exact match). Treated as **private reference only**: excluded via git info/exclude, never committed or served; moved outside the worktree after extraction. Its embedded base64 images were NOT reused (rights unverified); layouts/typography were re-implemented as original sanitized code with this repo’s licensed photos. | Highest — six proven, materially different rendered modes (desktop+mobile captures inspected) | Each demo is now a sanitized port of one mode: engineering=A Swiss, equipment=B Obsidian, trading=C Euro, services=D Nippon, steel=E Heavy, precast=F Liquid. Original-mode captures stay outside the repo (private); ports are in `screenshots/v3/`. |
|---|---|---|---|---|
| 1 | Studio design system (`studio.css`, ws-* agency shell) | Branch `feat/website-services-20261212` commit `9dc72d7` “responsive studio design system and isolate editorial chrome” (+ `a31f718` gates) | High — production-shaped CSS, content-driven breakpoints | Ported to `src/app/studio/studio.css`; drives `/studio` landing and chrome isolation |
| 2 | Screen reader reference: An-Thai live site structure | https://an-thai.com (verified live) | High — real completed site | Featured as “Actual site · Live” case; benchmark for nav/footer/product structure |
| 3 | NEWMEDA client preview | https://preview.newmeda-net-preview.pages.dev/ (verified live 2026-12-15: precast supplies, spec-led product pages, RFQ cart, EN/ES) | High — real client work by the owner | Featured as “Actual client preview · Live”; hero example link |
| 4 | Website-services page/demo pattern (3 industry styles) | `feat/website-services-20261212`: `website-services/page.tsx`, `demo/[style]/page.tsx`, `data/industry-website-demos.ts` | Medium-high — 3 styles proven, demo chrome incomplete | Generalized here into 6 demos across 3 families (project / split / catalog) with own headers, mobile menu, footers |
| 5 | FactorySite template library + BYH preview | Branch `agent/factorysite-template-library-v1` (`docs/factorysite-template-library/`, `previews/byh-thailand/`) | Medium — registry + one full preview family | Reference for template admission rules and family taxonomy; not copied code (different stack/copy) |
| 6 | Licensed photography set | This repo `public/images/` + `src/data/photo-library.json` | High — rights recorded | All demo/hero imagery; see ASSET-LICENSES.md |

Blocker removed vs v1: `/studio`, demos, request, preview and admin now hide
the editorial SR header/footer (`body:has(.ws-page)` rule from asset #1,
verified `display:none` in captures) — no news search/category bars, no
duplicated navigation.

## Requested but unavailable (exact missing assets)

Google Drive returned **401** for every item checked on 2026-12-15; no bypass
attempted. To reuse these, the owner must share/export them into the repo:

- `an_thai_6_templates.html` — Drive `1tITBHoGLrIllHiTdTkzSuTUra0pLFUm0`
- `an_thai_plan_a_swiss.html` — Drive `1ptahbmMERetXWNsGcmgvegLKlOuWDwkv`
- `an_thai_heavy_force_pro.html` — Drive `1Pm3JfhITzSx4U6lzSRScIxZ6o3AfReBN`
- Final launch prototype — Drive `12a_bDpBlsji34VV7wvn71BRJZYTtdp4e`
- Folder `1lejSRsoWQL5_qQWO68RT1VfDnrPoVGiQ`; visual-upgrade folder `11PFz5MZ87PV7vzf8GEwl9N6wInvLb4fA` (index.html)
- Dec-5 ChatGPT artifacts: `AN-THAI-three-designs.html`, `AN-THAI-three-designs-source.zip`, `AN-THAI-C-editorial.html`, `AN-THAI-C-selected-handoff.zip`, `AN-THAI-D-living-node.html`, `AN-THAI-D2-attention-first.html`, D2 handoff — not found in local `anthai-chatgpt-pilot-20261208` (only article templates) or Codex 2026-12-04 workspace
- DAS Drive folder `1U8VDpNzu6PkobgzviVJ6nKxUbmL6U7QI` — no accessible child items
- DAS V7 commit `b5da1cd` (2026-12-09) — **not present** in this repo’s object store (`git cat-file -t b5da1cd` fails); repo/branch still unverified. Check `Jamescheng2022/factorysite-os` history if that is the intended home.

If these are exported into the repo, rank them against recovered assets #1/#4
and port the strongest 3 families; do not publish originals as-is (company-specific
content must be genericized and imagery rights re-verified per ASSET-LICENSES.md).

## Visual evidence

Full-page captures (CDP emulation, not viewport crops) in `screenshots/v2/`:
Studio desktop 1440 + mobile 390 + AR(RTL) mobile, request desktop/mobile,
all six demos (desktop + mobile home + mobile products). Contact sheet:
`screenshots/v2/contact-sheet.png`. Captured metrics: no horizontal overflow
(`scrollWidth ≤ innerWidth` at 390 and 1440), SR header `display:none` on
every Studio/demo/request page.
