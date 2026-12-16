# Studio screenshots v11 (re-captured 2026-12-16 on `e881735`)

Captured from the launch build of `e881735` (`npm run studio:build:launch`),
served locally, Playwright Chromium 145. Capture scripts:
`scripts/studio/audit/capture-previews.py`, `capture-landing-mobile.py`.

- `public/studio-previews/<slug>-desktop.jpg` (960x427, from 1440x640) and
  `<slug>-mobile.jpg` (390x550 @2x, downscaled) were re-captured for all six
  demo templates; they are the feed thumbnails on `/studio/<locale>`. The
  re-capture is byte-identical to the committed files (no change needed).
- `demo-<slug>-desktop-full.png`: full home page at 1440 wide, including the
  interactive tool block.
- `tool-<slug>-home-{desktop,mobile}.png`: the `#tool` block on the demo home.
- `tool-<slug>-products-deeplink-desktop.png`: viewport after opening
  `/demo/<slug>/products#tool` (the feed tool-card target).
- `studio-en-{desktop,mobile}-feed.png`: landing at first paint.

Changed vs the `7d42f9b` captures: the industrial-equipment configurator
(`demo-industrial-equipment-desktop-full`, `tool-industrial-equipment-*`) now
shows no overlap between "Travel X/Y/Z" and "Spindle" (fixed in `e881735`);
`tool-construction-steel-*` and `tool-professional-services-*` differ only by
sub-pixel anti-aliasing. The earlier "Known issue" is closed.

## `audit/` — defect evidence for `docs/studio/AUDIT-R13-LONG-REVIEW.md`

These show defects that still exist on `e881735` (they are evidence, not
approved visuals):

| File | Finding |
|---|---|
| `audit/landing-steps-en-390.png` | B1 — "How it works" step badges cover/clip headings |
| `audit/landing-header-menu-clipped-en-320.png` | B2 — landing header "Menu" button clipped at 320 |
| `audit/landing-nav-clipped-es-1024.png` | B3 — 4th nav link cut at 1024 (es/pt/id/vi) |
| `audit/ru-professional-services-320.png` | B4 — 24 px horizontal overflow, H1 breaks mid-word |
| `audit/zh-professional-services-320-menu-wrap.png` | B5 — "菜单" wraps to two lines at 320 |
