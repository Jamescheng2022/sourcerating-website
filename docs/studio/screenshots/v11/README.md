# Studio screenshots v11 (2026-12-16)

Captured from the launch build of `7d42f9b` (`npm run studio:build:launch`),
served locally, Playwright Chromium.

- `public/studio-previews/<slug>-desktop.jpg` (960x427, from 1440x640) and
  `<slug>-mobile.jpg` (390x550 @2x, downscaled) were re-captured for all six
  demo templates; they are the feed thumbnails on `/studio/<locale>`.
- `demo-<slug>-desktop-full.png`: full home page at 1440 wide, including the
  interactive tool block.
- `tool-<slug>-home-{desktop,mobile}.png`: the `#tool` block on the demo home.
- `tool-<slug>-products-deeplink-desktop.png`: viewport after opening
  `/demo/<slug>/products#tool` (the feed tool-card target).
- `studio-en-{desktop,mobile}-feed.png`: landing at first paint.

Link check on the same build: every `/studio/en/demo/...` link on the landing
returned 200, and every `products#tool` target contained exactly one `#tool`.

Known issue seen in these captures: on the industrial-equipment configurator at
1440 wide, the "Travel X/Y/Z" value overlaps the "Spindle" value
(`tool-industrial-equipment-products-deeplink-desktop.png`).
