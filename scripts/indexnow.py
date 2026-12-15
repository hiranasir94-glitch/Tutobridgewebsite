#!/usr/bin/env python3
"""Tell IndexNow search engines (Bing, Yandex, Naver, Seznam, Yep) about new/changed pages.
Usage: indexnow.py BEFORE_SHA AFTER_SHA   (run by .github/workflows/indexnow.yml)
Google does not use IndexNow; it finds pages through sitemap.xml in Search Console."""
import pathlib, re, subprocess, sys, json, urllib.request
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE, HOST = "https://tutobridge.com", "tutobridge.com"
key = next(p.stem for p in ROOT.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem))
before, after = sys.argv[1:3]
if set(before) == {"0"}:
    before = after + "~1"
changed = subprocess.run(["git", "diff", "--name-only", before, after, "--", "*index.html"],
                         capture_output=True, text=True, cwd=ROOT, check=True).stdout.split()
urls = []
for name in changed:
    f = ROOT / name
    if not f.exists():
        continue
    html = f.read_text(encoding="utf-8")
    if re.search(r'name="robots" content="[^"]*noindex', html) or 'rel="canonical"' not in html:
        continue
    rel = f.parent.relative_to(ROOT).as_posix()
    urls.append(SITE + "/" + ("" if rel == "." else rel + "/"))
if not urls:
    print("No indexable pages changed"); sys.exit(0)
body = json.dumps({"host": HOST, "key": key, "keyLocation": f"{SITE}/{key}.txt", "urlList": urls}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", body,
                             {"Content-Type": "application/json; charset=utf-8"})
with urllib.request.urlopen(req, timeout=30) as r:
    print("IndexNow", r.status, "submitted", len(urls), "URLs:", *urls, sep="\n")
