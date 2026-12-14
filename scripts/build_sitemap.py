#!/usr/bin/env python3
"""Rebuild sitemap.xml from every indexable index.html. Run by .github/workflows/sitemap.yml."""
import pathlib, re, datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://tutobridge.com"
path = ROOT / "sitemap.xml"
old = path.read_text(encoding="utf-8")
known = {u: (d, p) for u, d, p in re.findall(r"<loc>(.*?)</loc><lastmod>(.*?)</lastmod><priority>(.*?)</priority>", old)}
urls = []
for f in ROOT.rglob("index.html"):
    html = f.read_text(encoding="utf-8")
    if re.search(r'name="robots" content="[^"]*noindex', html) or 'rel="canonical"' not in html:
        continue
    rel = f.parent.relative_to(ROOT).as_posix()
    urls.append(SITE + "/" + ("" if rel == "." else rel + "/"))
today = datetime.date.today().isoformat()
rows = []
for u in sorted(urls, key=lambda u: (u != SITE + "/", u)):
    d, p = known.get(u, (today, "1.0" if u == SITE + "/" else "0.8"))
    rows.append(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod><priority>{p}</priority></url>")
head = old[:old.index("  <url>")]
path.write_text(head + "\n".join(rows) + "\n</urlset>\n", encoding="utf-8")
print(len(rows), "URLs")
