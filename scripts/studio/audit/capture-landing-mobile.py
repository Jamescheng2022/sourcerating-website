import sys, json, pathlib
sys.argv=[sys.argv[0], sys.argv[1]]
src = pathlib.Path(sys.argv[1]).joinpath("capture.py").read_text(encoding="utf8")
head = src.split("with sync_playwright() as p:")[0]
exec(head)
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width":390,"height":550}, device_scale_factor=2, is_mobile=True, has_touch=True); pg = ctx.new_page()
    pg.goto(f"{BASE}", wait_until="load"); settle(pg, 2000)
    pg.screenshot(path=str(V11/"studio-en-mobile-feed.png")); print(pg.evaluate(probe)); ctx.close(); b.close()
