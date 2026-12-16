(rootSel) => {
  const root = rootSel ? document.querySelector(rootSel) : null;
  const vw = document.documentElement.clientWidth;
  const res = { vw, hscroll: document.documentElement.scrollWidth - vw, offscreen: [], clipped: [], overlaps: [], ellipsis: [] };
  const vis = (el) => { const cs = getComputedStyle(el); return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0; };
  const desc = (el) => (el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""));
  // text rects
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const items = [];
  let node;
  while ((node = walker.nextNode())) {
    const txt = node.nodeValue.trim();
    if (!txt) continue;
    const el = node.parentElement;
    if (root && el && !root.contains(el)) continue;
    if (!el || el.closest("script,style,noscript,.sr-only,[aria-hidden='true'],svg,template")) continue;
    if (!vis(el)) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    const rects = [...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rects.length) continue;
    const bb = range.getBoundingClientRect();
    items.push({ el, txt: txt.slice(0, 40), rects, bb });
  }
  for (const it of items) {
    // offscreen horizontally
    if (it.bb.right > vw + 1.5 || it.bb.left < -1.5) {
      // allow inside horizontally scrollable containers
      let scroll = false;
      for (let a = it.el; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") { scroll = true; break; } }
      if (!scroll) res.offscreen.push(`${desc(it.el)} "${it.txt}" L${Math.round(it.bb.left)} R${Math.round(it.bb.right)}`);
    }
    // clipped by ancestor
    for (let a = it.el; a && a !== document.documentElement; a = a.parentElement) {
      const cs = getComputedStyle(a);
      const ox = cs.overflowX, oy = cs.overflowY;
      if (ox === "visible" && oy === "visible") continue;
      if (ox === "auto" || ox === "scroll") break; // scroll container: reported under scrollers
      const clamp = cs.webkitLineClamp && cs.webkitLineClamp !== "none";
      const ar = a.getBoundingClientRect();
      const bad = (ox !== "visible" && (it.bb.right > ar.right + 1.5 || it.bb.left < ar.left - 1.5)) || (oy !== "visible" && (it.bb.bottom > ar.bottom + 1.5 || it.bb.top < ar.top - 1.5));
      if (bad && clamp) { res.clamped = (res.clamped || 0) + 1; break; }
      if (bad) { res.clipped.push(`${desc(it.el)} "${it.txt}" in ${desc(a)} (${ox}/${oy})`); break; }
    }
    const cs = getComputedStyle(it.el);
    if (cs.textOverflow === "ellipsis" && it.el.scrollWidth > it.el.clientWidth + 1) res.ellipsis.push(`${desc(it.el)} "${it.txt}"`);
  }
  // overlaps between text of unrelated elements
  const inter = (a, b) => { const w = Math.min(a.right, b.right) - Math.max(a.left, b.left); const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return w > 1.5 && h > 1.5 ? w * h : 0; };
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    const A = items[i], B = items[j];
    if (A.el === B.el || A.el.contains(B.el) || B.el.contains(A.el)) continue;
    let hit = 0, ratio = 0;
    for (const ra of A.rects) for (const rb of B.rects) { const h = inter(ra, rb); if (h) { const r = h / Math.min(ra.width * ra.height, rb.width * rb.height); if (r > ratio) { ratio = r; hit = h; } } }
    // glyphs only collide when a large share of the smaller line box is covered; thin slivers are tight line-height
    if (ratio > 0.3) res.overlaps.push(`${desc(A.el)} "${A.txt}" x ${desc(B.el)} "${B.txt}" (${Math.round(ratio * 100)}% of smaller box)`);
  }
  // horizontally scrollable strips (content wider than the box)
  res.scrollers = [...document.querySelectorAll("body *")].filter((e) => { if (root && !root.contains(e)) return false; const cs = getComputedStyle(e); return (cs.overflowX === "auto" || cs.overflowX === "scroll") && e.scrollWidth > e.clientWidth + 2 && vis(e); }).map((e) => desc(e) + ` ${e.scrollWidth}>${e.clientWidth}`).slice(0, 6);
  // broken images
  res.brokenImgs = [...document.images].filter((im) => vis(im) && (!im.complete || im.naturalWidth === 0) && im.loading !== "lazy").map((im) => im.currentSrc || im.src);
  res.lazyUnloaded = [...document.images].filter((im) => im.loading === "lazy" && im.complete && im.naturalWidth === 0).map((im) => im.currentSrc || im.src);
  for (const k of ["offscreen", "clipped", "overlaps", "ellipsis"]) res[k] = res[k].slice(0, 12);
  return res;
}
