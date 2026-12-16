import sys, re, json, pathlib
from html.parser import HTMLParser
from urllib.parse import urlparse, unquote

OUT = pathlib.Path(sys.argv[1])
SP = pathlib.Path(sys.argv[2])
LOCS = ["en", "es", "zh", "ar", "fa", "ru", "th", "pt", "fr", "tr", "ur", "id", "vi"]
SLUGS = ["building-materials-precast", "construction-steel", "engineering-testing", "industrial-equipment", "professional-services", "trading"]
res = {"findings": [], "stats": {}}


def F(sev, msg):
    res["findings"].append((sev, msg))


class P(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.assets, self.meta, self.html, self.canon, self.title = [], [], {}, {}, None, ""
        self._t = False
        self.imgs_no_alt = 0
        self.mailto = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "html":
            self.html = a
        elif tag == "a" and a.get("href"):
            (self.mailto if a["href"].startswith("mailto:") else self.links).append(a["href"])
        elif tag in ("script", "img", "source") and a.get("src"):
            self.assets.append(a["src"])
        elif tag == "link" and a.get("href"):
            if a.get("rel") == "canonical":
                self.canon = a["href"]
            elif a.get("rel") in ("stylesheet", "preload", "icon", "shortcut icon", "apple-touch-icon"):
                self.assets.append(a["href"])
        elif tag == "meta" and a.get("name"):
            self.meta[a["name"]] = a.get("content", "")
        if tag == "img" and "alt" not in a:
            self.imgs_no_alt += 1
        if tag == "title":
            self._t = True

    def handle_data(self, d):
        if self._t:
            self.title += d

    def handle_endtag(self, tag):
        if tag == "title":
            self._t = False


def exists(path):
    p = unquote(path.split("#")[0].split("?")[0])
    if not p or p == "/":
        return (OUT / "index.html").exists() or True
    base = OUT / p.lstrip("/")
    return base.is_file() or (base.with_name(base.name + ".html")).is_file() or (base / "index.html").is_file()


studio_pages = sorted((OUT / "studio").rglob("*.html")) + [OUT / "studio.html"]
res["stats"]["studio_html"] = len(studio_pages)
noindex_missing, lang_bad, dir_bad, broken_links, broken_assets, mail_bad, no_alt, canon_off = [], [], [], [], [], [], [], []
link_total = 0
for f in studio_pages:
    rel = f.relative_to(OUT).as_posix()
    pr = P()
    pr.feed(f.read_text(encoding="utf8", errors="replace"))
    robots = pr.meta.get("robots", "")
    if "noindex" not in robots or "nofollow" not in robots:
        noindex_missing.append((rel, robots))
    m = re.match(r"studio/(\w\w)(?:/|\.html)", rel)
    if m and m.group(1) in LOCS:
        loc = m.group(1)
        if pr.html.get("lang") != loc and not pr.html.get("lang", "").startswith(loc):
            lang_bad.append((rel, pr.html.get("lang")))
        want = "rtl" if loc in ("ar", "fa", "ur") else "ltr"
        # direction may be on html or on a wrapper; record html attr
        if pr.html.get("dir") and pr.html.get("dir") != want:
            dir_bad.append((rel, pr.html.get("dir")))
    if pr.canon and not pr.canon.startswith("https://www.sourcerating.com/"):
        canon_off.append((rel, pr.canon))
    for l in pr.links:
        link_total += 1
        u = urlparse(l)
        if u.scheme in ("http", "https"):
            continue
        if l.startswith("#") or l.startswith("tel:"):
            continue
        if not exists(u.path):
            broken_links.append((rel, l))
    for a in pr.assets:
        u = urlparse(a)
        if u.scheme in ("http", "https", "data"):
            continue
        if not exists(u.path):
            broken_assets.append((rel, a))
    for mm in pr.mailto:
        if not mm.startswith("mailto:contact@sourcerating.com"):
            mail_bad.append((rel, mm))
    if pr.imgs_no_alt:
        no_alt.append((rel, pr.imgs_no_alt))
res["stats"]["links_checked"] = link_total
res["stats"]["noindex_missing"] = noindex_missing[:20]
res["stats"]["lang_bad"] = lang_bad[:10]
res["stats"]["dir_bad"] = dir_bad[:10]
res["stats"]["broken_links"] = sorted(set(broken_links))[:30]
res["stats"]["broken_assets"] = sorted(set(broken_assets))[:30]
res["stats"]["mail_bad"] = sorted(set(mail_bad))[:10]
res["stats"]["canonical_off_domain"] = canon_off[:5]
res["stats"]["img_no_alt"] = no_alt[:10]

# expected route set
missing = []
for loc in LOCS:
    for r in ["", "/request", "/privacy", "/credits"]:
        if not (OUT / f"studio/{loc}{r}.html").exists():
            missing.append(f"studio/{loc}{r}")
    for s in SLUGS:
        for sec in ["", "/products", "/services", "/contact"]:
            if not (OUT / f"studio/{loc}/demo/{s}{sec}.html").exists():
                missing.append(f"studio/{loc}/demo/{s}{sec}")
res["stats"]["missing_routes"] = missing[:30]
res["stats"]["expected_routes"] = 13 * (4 + 24)

# every demo products page has exactly one #tool, and home has it too
tool_bad = []
for loc in LOCS:
    for s in SLUGS:
        for sec in ["", "/products", "/services", "/contact"]:
            f = OUT / f"studio/{loc}/demo/{s}{sec}.html"
            if f.exists():
                n = f.read_text(encoding="utf8", errors="replace").count('id="tool"')
                want = 1 if sec in ("", "/products") else None
                if want is not None and n != 1:
                    tool_bad.append((str(f.relative_to(OUT)), n))
res["stats"]["tool_id_bad"] = tool_bad[:10]

# thumbnails referenced by landing exist and sizes
from PIL import Image
thumbs = []
for s in SLUGS:
    for k in ("desktop", "mobile"):
        f = OUT / f"studio-previews/{s}-{k}.jpg"
        thumbs.append((f.name, Image.open(f).size if f.exists() else None))
res["stats"]["thumbnails"] = thumbs

# main-site exposure on the preview host
non_studio = [p.relative_to(OUT).as_posix() for p in OUT.rglob("*.html") if not p.relative_to(OUT).as_posix().startswith("studio")]
idx = []
for rel in non_studio:
    pr = P(); pr.feed((OUT / rel).read_text(encoding="utf8", errors="replace"))
    idx.append((rel, pr.meta.get("robots", "(none)")))
res["stats"]["main_site_pages_in_preview"] = idx
res["stats"]["root_files"] = sorted(p.name for p in OUT.iterdir() if p.is_file())
# banned content
banned = ["an-thai.com", "newmeda", "29746274", "anthai-desktop"]
hits = []
for f in list(OUT.rglob("*.html")) + list(OUT.rglob("*.txt")):
    t = f.read_text(encoding="utf8", errors="replace").lower()
    for b in banned:
        if b.lower() in t:
            hits.append((f.relative_to(OUT).as_posix(), b))
res["stats"]["banned_hits"] = hits[:10]
# secrets / tokens in exported assets
sec_pat = re.compile(r"(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16}|Bearer\s+[A-Za-z0-9._-]{20,}|STUDIO_ADMIN_TOKEN\s*[:=]\s*\S+|STUDIO_PREVIEW_SECRET\s*[:=]\s*\S+|-----BEGIN [A-Z ]*PRIVATE KEY)")
sec_hits = []
for f in OUT.rglob("*"):
    if f.is_file() and f.suffix in (".html", ".js", ".txt", ".json", ".css", ".xml"):
        t = f.read_text(encoding="utf8", errors="replace")
        mm = sec_pat.search(t)
        if mm:
            sec_hits.append((f.relative_to(OUT).as_posix(), mm.group(0)[:30]))
res["stats"]["secret_pattern_hits"] = sec_hits[:10]
res["stats"]["next_static_files"] = sum(1 for _ in (OUT / "_next").rglob("*") if _.is_file())
tot = sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file())
res["stats"]["out_total_MB"] = round(tot / 1e6, 1)
res["stats"]["out_file_count"] = sum(1 for p in OUT.rglob("*") if p.is_file())
(SP / "export-audit.json").write_text(json.dumps(res, ensure_ascii=False, indent=1, default=str), encoding="utf8")
sys.stdout.reconfigure(encoding="utf-8")
print(json.dumps(res["stats"], ensure_ascii=False, indent=1, default=str)[:6000])
