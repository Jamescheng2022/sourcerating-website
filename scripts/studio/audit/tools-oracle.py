import sys, json, math, pathlib
from decimal import Decimal, ROUND_HALF_UP
from playwright.sync_api import sync_playwright

SP = pathlib.Path(sys.argv[1])
BASE = "http://localhost:4173/studio"
fails, checks = [], 0
notes = []


def dd(pg):
    return [t.strip() for t in pg.locator("#tool .dt-result dd").all_inner_texts()]


def chk(label, got, exp):
    global checks
    checks += 1
    if got != exp:
        fails.append(f"{label}: got {got!r} expected {exp!r}")


def setnum(pg, idx, val):
    inp = pg.locator("#tool input[type=number]").nth(idx)
    inp.fill(str(val))
    pg.wait_for_timeout(30)
    return inp


def ceil_div(a, b):
    return math.ceil(Decimal(str(a)) / Decimal(str(b)))


def fmt_t(kg):
    return str((Decimal(kg) / 1000).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


METHOD_DAYS = [3, 2, 2, 4]
MACH = [("NF-V850", "850 / 500 / 550 mm", "10,000 rpm", "11 kW", "1000 × 500 mm"), ("NF-V1160", "1100 / 600 / 600 mm", "12,000 rpm", "15 kW", "1200 × 600 mm"), ("NF-H630", "1050 / 900 / 1000 mm", "8,000 rpm", "22 kW", "630 × 630 mm")]
CARGO = [(Decimal("21.7"), Decimal("26.5")), (Decimal("21.7"), Decimal("26.5")), (Decimal("8"), Decimal("16"))]
PROF = [("IPE 200", "22.4"), ("IPE 300", "42.2"), ("IPE 400", "66.3"), ("HEA 200", "42.3"), ("HEB 300", "117"), ("UC 254×254×73", "73.1")]
SLABS = [("HC200", 6, "2.9"), ("HC265", 8, "3.8"), ("HC320", 10.5, "4.3"), ("HC400", 13, "5.2"), ("HC500", 16, "6.3")]

with sync_playwright() as p:
    b = p.chromium.launch()
    for loc in ["en", "ar", "fa"]:
        pg = b.new_page(viewport={"width": 1200, "height": 900})
        # engineering-testing
        pg.goto(f"{BASE}/{loc}/demo/engineering-testing", wait_until="load"); pg.wait_for_timeout(500)
        for m in range(4):
            pg.locator("#tool .dt-seg button").nth(m).click()
            for s in [1, 5, 9, 10, 11, 20, 21, 200]:
                setnum(pg, 0, s)
                d = dd(pg)
                chk(f"{loc} ET m{m} s{s}", (d[0].replace("‎", "").split()[0], d[1]), (str(METHOD_DAYS[m] + math.ceil(s / 10)), str(s)))
        # clamp / edge input behaviour
        inp = setnum(pg, 0, 0); d0 = dd(pg); notes.append(f"{loc} ET input=0 -> input text '{inp.input_value()}' result {d0}")
        inp = setnum(pg, 0, 250); notes.append(f"{loc} ET input=250 -> input text '{inp.input_value()}' result {dd(pg)} (max 200)")
        inp = setnum(pg, 0, 2.5); notes.append(f"{loc} ET input=2.5 -> result {dd(pg)} (fractional samples accepted)")
        inp = setnum(pg, 0, -3); notes.append(f"{loc} ET input=-3 -> result {dd(pg)}")
        inp = setnum(pg, 0, ""); notes.append(f"{loc} ET input='' -> result {dd(pg)}")
        pg.close()
        # industrial
        pg = b.new_page(viewport={"width": 1200, "height": 900})
        pg.goto(f"{BASE}/{loc}/demo/industrial-equipment", wait_until="load"); pg.wait_for_timeout(500)
        for k in range(3):
            pg.locator("#tool .dt-seg button").nth(k).click(); d = dd(pg)
            chk(f"{loc} IE {k}", [x.replace("‎", "") for x in d], list(MACH[k]))
        pg.close()
        # trading
        pg = b.new_page(viewport={"width": 1200, "height": 900})
        pg.goto(f"{BASE}/{loc}/demo/trading", wait_until="load"); pg.wait_for_timeout(500)
        opts = pg.locator("#tool select option").count()
        notes.append(f"{loc} TR cargo options={opts}")
        for c in range(opts):
            pg.locator("#tool select").select_option(index=c)
            lim = CARGO[c] if c < len(CARGO) else CARGO[0]
            for t in [1, 21, 22, 26, 27, 43, 120, 217, 5000]:
                setnum(pg, 0, t); d = dd(pg)
                chk(f"{loc} TR c{c} t{t}", [x.replace("‎", "") for x in d], [f"{ceil_div(t, lim[0])} × 20'GP", f"{ceil_div(t, lim[1])} × 40'HC"])
        pg.close()
        # steel
        pg = b.new_page(viewport={"width": 1200, "height": 900})
        pg.goto(f"{BASE}/{loc}/demo/construction-steel", wait_until="load"); pg.wait_for_timeout(500)
        for k, (name, kgm) in enumerate(PROF):
            pg.locator("#tool select").select_option(index=k)
            for L, q in [(12, 20), (0.5, 1), (24, 2000), (1.5, 100), (6, 7)]:
                setnum(pg, 0, L); setnum(pg, 1, q); d = dd(pg)
                kg = Decimal(kgm) * Decimal(str(L)) * q
                exp_total = f"{fmt_t(kg)} t"
                got = d[0].replace("‎", "").replace(",", "")
                chk(f"{loc} CS {name} L{L} q{q}", got, exp_total.replace(",", ""))
        pg.close()
        # slab
        pg = b.new_page(viewport={"width": 1200, "height": 900})
        pg.goto(f"{BASE}/{loc}/demo/building-materials-precast", wait_until="load"); pg.wait_for_timeout(500)
        loads = [2, 3, 5, 7.5]
        for bi, ld in enumerate(loads):
            pg.locator("#tool .dt-seg button").nth(bi).click()
            for span in [x / 2 for x in range(6, 33)]:
                pg.evaluate("(v) => { const el = document.querySelector('#tool input[type=range]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, String(v)); el.dispatchEvent(new Event('input', {bubbles:true})); }", span)
                d = [x.replace("‎", "") for x in dd(pg)]
                idx = next((i for i, s in enumerate(SLABS) if span <= s[1]), len(SLABS) - 1)
                if ld > 5 and idx < len(SLABS) - 1:
                    idx += 1
                chk(f"{loc} PC span{span} load{ld}", d, [SLABS[idx][0], f"{SLABS[idx][2]} kN/m²"])
        pg.close()
        # engagement
        pg = b.new_page(viewport={"width": 1200, "height": 900})
        pg.goto(f"{BASE}/{loc}/demo/professional-services", wait_until="load"); pg.wait_for_timeout(500)
        nb = pg.locator("#tool .dt-seg button").count()
        for sc in range(nb):
            pg.locator("#tool .dt-seg button").nth(sc).click()
            for su in [1, 3, 4, 7, 30]:
                setnum(pg, 0, su); d = dd(pg)
                weeks = [1, 2, 3][sc] + math.ceil(su / 3)
                chk(f"{loc} PS scope{sc} sup{su}", (d[0].replace("‎", "").split()[0], d[1].replace("‎", "")), (str(weeks), str(su * (1 if sc == 0 else 2))))
        pg.close()
    b.close()

out = {"checks": checks, "fails": fails, "notes": notes}
(SP / "tools-oracle.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf8")
print("checks", checks, "fails", len(fails))
for f in fails[:25]:
    print(" ", f.encode("ascii", "replace").decode())
