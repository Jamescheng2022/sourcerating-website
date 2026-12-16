import sys, json, re
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
M = {"US": ("USD", [699, 1490, 2890], 199, (3000, 15000)), "EU": ("EUR", [649, 1390, 2690], 189, (2500, 12000)), "GB": ("GBP", [559, 1190, 2290], 159, (2000, 10000)), "AE": ("AED", [2590, 5490, 10600], 730, (8000, 35000)), "SA": ("SAR", [2650, 5600, 10800], 750, (8000, 35000)), "CN": ("CNY", [4980, 9800, 19800], 1380, (8000, 50000)), "TH": ("THB", [19900, 44900, 89000], 5900, (30000, 200000)), "VN": ("VND", [14900000, 32900000, 63900000], 4500000, (20000000, 120000000)), "ID": ("IDR", [9900000, 21900000, 42900000], 2900000, (10000000, 80000000)), "BR": ("BRL", [2990, 6490, 12490], 890, (4000, 25000)), "MX": ("MXN", [11900, 25900, 49900], 3490, (15000, 90000)), "PK": ("PKR", [149000, 329000, 639000], 45000, (100000, 600000)), "TR": ("USD", [699, 1490, 2890], 199, (1500, 8000)), "CIS": ("USD", [699, 1490, 2890], 199, (1500, 9000))}
f = lambda n: f"{n:,}"
fails, checks, overflow = [], 0, []
with sync_playwright() as p:
    b = p.chromium.launch()
    for loc in ["en", "ar", "vi"]:
        for vw in (1440, 390):
            pg = b.new_page(viewport={"width": vw, "height": 900})
            pg.goto(f"http://localhost:4173/studio/{loc}", wait_until="load")
            pg.wait_for_timeout(800)
            sel = pg.locator(".sp-market select")
            vals = sel.locator("option").evaluate_all("els => els.map(e => e.value)")
            if vals != list(M.keys()):
                fails.append(f"{loc}: option order/values {vals}")
            for code, (cur, pk, mt, loc_rng) in M.items():
                sel.select_option(code)
                pg.wait_for_timeout(40)
                prices = [t.strip() for t in pg.locator(".sp-price bdi").all_inner_texts()]
                exp = [f"{cur} {f(v)}" for v in pk + [mt]]
                checks += 1
                if prices != exp:
                    fails.append(f"{loc}@{vw} {code}: {prices} != {exp}")
                local = pg.locator(".sp-local bdi").inner_text().strip()
                expl = f"{cur} {f(loc_rng[0])} – {f(loc_rng[1])}"
                checks += 1
                if local != expl:
                    fails.append(f"{loc}@{vw} {code} local: {local!r} != {expl!r}")
                mails = pg.locator(".sp-ask").evaluate_all("els => els.map(e => decodeURIComponent(e.getAttribute('href')))")
                checks += 1
                if not all(f"({cur})" in m and f"- {code} " in m for m in mails):
                    fails.append(f"{loc}@{vw} {code} mailto subject: {mails}")
                if vw == 390:
                    ov = pg.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
                    if ov > 1:
                        overflow.append(f"{loc}@{vw} {code} hscroll {ov}")
            sow = pg.locator(".sp-sow ul").evaluate_all("els => els.map(e => e.children.length)")
            checks += 1
            if sow != [8, 6]:
                fails.append(f"{loc}@{vw} SOW list sizes {sow}")
            pg.close()
    b.close()
print("checks", checks, "fails", len(fails), "overflow", overflow[:5])
for x in fails[:20]:
    print(" ", x)
