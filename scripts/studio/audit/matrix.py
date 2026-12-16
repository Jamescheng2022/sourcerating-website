import sys, json, pathlib
from playwright.sync_api import sync_playwright
SP = pathlib.Path(sys.argv[1]); LOCS = sys.argv[2].split(","); OUT = SP / f"matrix-{sys.argv[2].replace(',', '_')}.json"
SLUGS = ["building-materials-precast", "construction-steel", "engineering-testing", "industrial-equipment", "professional-services", "trading"]
VPS = [1440, 1024, 390, 320]
probe = (SP / "probe.js").read_text(encoding="utf8")
res = []


def settle(pg):
    pg.wait_for_load_state("load")
    pg.wait_for_timeout(500)
    pg.evaluate("() => Promise.race([Promise.all([...document.images].filter(i => i.loading !== 'lazy' || i.getBoundingClientRect().top < innerHeight).map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))), new Promise(r => setTimeout(r, 4000))])")


with sync_playwright() as p:
    b = p.chromium.launch()
    for loc in LOCS:
        pages = [("landing", f"/studio/{loc}", None)] + [(s, f"/studio/{loc}/demo/{s}", "#tool") for s in SLUGS]
        for name, path, rootsel in pages:
            for vw in VPS:
                ctx = b.new_context(viewport={"width": vw, "height": 900}, device_scale_factor=1)
                pg = ctx.new_page()
                rec = {"loc": loc, "page": name, "vw": vw}
                try:
                    r = pg.goto("http://localhost:4173" + path, wait_until="load")
                    rec["status"] = r.status
                    settle(pg)
                    rec["meta"] = pg.evaluate("() => ({lang: document.documentElement.lang, dir: document.documentElement.dir || getComputedStyle(document.documentElement).direction, robots: document.querySelector('meta[name=robots]')?.content, wrapper: (() => { const e = document.querySelector('body [dir]'); return e ? [e.tagName, e.getAttribute('dir'), e.getAttribute('lang')] : null; })(), title: document.title, h1: document.querySelectorAll('h1').length})")
                    rec["page_probe"] = pg.evaluate(probe)
                    if rootsel:
                        rec["tool_probe"] = pg.evaluate(probe, rootsel)
                        states = []
                        btns = pg.locator("#tool .dt-seg button")
                        for k in range(btns.count()):
                            btns.nth(k).click()
                            pg.wait_for_timeout(60)
                            states.append(pg.evaluate(probe, rootsel))
                        for sel in pg.locator("#tool select").all():
                            for k in range(sel.locator("option").count()):
                                sel.select_option(index=k)
                                pg.wait_for_timeout(40)
                                states.append(pg.evaluate(probe, rootsel))
                        for inp in pg.locator("#tool input[type=number]").all():
                            inp.fill("99999")
                            pg.wait_for_timeout(40)
                        states.append(pg.evaluate(probe, rootsel))
                        rec["state_probes"] = [s for s in states if s["overlaps"] or s["clipped"] or s["offscreen"] or s["hscroll"] > 1]
                        rec["states_run"] = len(states)
                        rec["tool_text"] = pg.evaluate("() => document.querySelector('#tool').innerText.slice(0,300)")
                except Exception as e:
                    rec["error"] = str(e)[:300]
                ctx.close()
                res.append(rec)
        OUT.write_text(json.dumps(res, ensure_ascii=False), encoding="utf8")
    b.close()
OUT.write_text(json.dumps(res, ensure_ascii=False), encoding="utf8")
print("done", len(res))
