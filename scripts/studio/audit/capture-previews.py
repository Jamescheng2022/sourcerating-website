import sys, io, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
SP = pathlib.Path(sys.argv[1]); BASE = "http://localhost:4173/studio/en"
SLUGS = ["building-materials-precast","construction-steel","engineering-testing","industrial-equipment","professional-services","trading"]
V11 = SP/"shots"/"v11"; PRE = SP/"shots"/"previews"
probe = (SP/"probe.js").read_text(encoding="utf8")
report = {}
def settle(pg, ms=1200):
    pg.wait_for_load_state("load"); pg.wait_for_timeout(ms)
    pg.evaluate("() => Promise.race([Promise.all([...document.images].filter(i => i.loading !== 'lazy' || i.getBoundingClientRect().top < innerHeight).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))), new Promise(r => setTimeout(r, 6000))])")
    pg.evaluate("document.fonts && document.fonts.ready")
    pg.wait_for_timeout(300)
def jpg(img_bytes, size, path):
    im = Image.open(io.BytesIO(img_bytes)).convert("RGB").resize(size, Image.LANCZOS)
    im.save(path, "JPEG", quality=82, progressive=True, optimize=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for slug in SLUGS:
        r = report[slug] = {}
        # desktop thumb
        ctx = b.new_context(viewport={"width":1440,"height":640}, device_scale_factor=1); pg = ctx.new_page()
        pg.goto(f"{BASE}/demo/{slug}", wait_until="load"); settle(pg)
        jpg(pg.screenshot(), (960,427), PRE/f"{slug}-desktop.jpg")
        r["desktop_probe"] = pg.evaluate(probe)
        # full page + tool block
        pg.screenshot(path=str(V11/f"demo-{slug}-desktop-full.png"), full_page=True)
        pg.locator("#tool").screenshot(path=str(V11/f"tool-{slug}-home-desktop.png"))
        r["tool_desktop_probe"] = pg.evaluate(probe)
        # deeplink
        pg.goto(f"{BASE}/demo/{slug}/products#tool", wait_until="load"); settle(pg, 1500)
        pg.screenshot(path=str(V11/f"tool-{slug}-products-deeplink-desktop.png"))
        r["deeplink_tool_in_view"] = pg.evaluate("() => { const r = document.querySelector('#tool').getBoundingClientRect(); return {top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, count: document.querySelectorAll('#tool').length}; }")
        ctx.close()
        # mobile thumb (390x550 @2x)
        ctx = b.new_context(viewport={"width":390,"height":550}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = ctx.new_page()
        pg.goto(f"{BASE}/demo/{slug}", wait_until="load"); settle(pg)
        jpg(pg.screenshot(), (390,550), PRE/f"{slug}-mobile.jpg")
        pg.locator("#tool").screenshot(path=str(V11/f"tool-{slug}-home-mobile.png"))
        r["mobile_probe"] = pg.evaluate(probe)
        ctx.close()
    # landing feed
    ctx = b.new_context(viewport={"width":1440,"height":900}, device_scale_factor=1); pg = ctx.new_page()
    pg.goto(f"{BASE}", wait_until="load"); settle(pg, 2000)
    pg.screenshot(path=str(V11/"studio-en-desktop-feed.png")); report["landing_desktop"] = pg.evaluate(probe); ctx.close()
    ctx = b.new_context(viewport={"width":390,"height":550}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = ctx.new_page()
    pg.goto(f"{BASE}", wait_until="load"); settle(pg, 2000)
    pg.screenshot(path=str(V11/"studio-en-mobile-feed.png")); report["landing_mobile"] = pg.evaluate(probe); ctx.close()
    b.close()
(SP/"capture-report.json").write_text(json.dumps(report, indent=1, ensure_ascii=False), encoding="utf8")
print("done")
