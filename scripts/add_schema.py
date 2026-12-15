#!/usr/bin/env python3
"""Adds/refreshes JSON-LD (WebPage-type + BreadcrumbList) on pages that have no hand-written schema.
Reads title, description and canonical from each page. Safe to run again."""
import json, re, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://tutobridge.com"
ORG = {"@type": "Organization", "@id": SITE + "/#org", "name": "Tutobridge", "url": SITE + "/"}
HOME = ("Home", SITE + "/")
# path: (schema type, breadcrumb trail before the page itself)
PAGES = {
 "blog": ("Blog", []),
 "jobs": ("WebPage", []),
 "notice-board": ("CollectionPage", []),
 "notice-board/best-teachers": ("CollectionPage", [("Notice Board", "/notice-board/")]),
 "notice-board/best-centers": ("CollectionPage", [("Notice Board", "/notice-board/")]),
 "resources": ("CollectionPage", []),
 "subscriptions": ("WebPage", []),
 "tools": ("CollectionPage", []),
 "tools/cv-maker": ("WebApplication", [("AI Tool Magazine", "/tools/")]),
 "tools/lesson-planner": ("WebApplication", [("AI Tool Magazine", "/tools/")]),
}
TAG = '<script type="application/ld+json" data-auto="1">'
for path, (kind, trail) in PAGES.items():
    f = ROOT / path / "index.html"; s = f.read_text(encoding="utf-8")
    g = lambda r: html.unescape(re.search(r, s, re.S).group(1)).strip()
    title = g(r"<title>(.*?)</title>"); desc = g(r'name="description" content="(.*?)"'); url = g(r'rel="canonical" href="(.*?)"')
    h1 = re.sub(r"<[^>]+>", "", g(r"<h1[^>]*>(.*?)</h1>")).strip()
    site = {"@type": "WebSite", "name": "Tutobridge", "url": SITE + "/"}
    node = {"@context": "https://schema.org", "@type": kind, "@id": url + "#page", "name": title, "url": url,
            "description": desc, "inLanguage": "en-PK", "isPartOf": site, "publisher": ORG}
    if kind == "Blog":
        node["about"] = "Lahore education news"
    if kind == "WebApplication":
        node.update({"name": h1, "applicationCategory": "EducationalApplication", "operatingSystem": "Any (web browser)",
                     "browserRequirements": "Requires JavaScript", "isAccessibleForFree": True, "audience": {"@type": "Audience", "audienceType": "Teachers in Pakistan"},
                     "offers": {"@type": "Offer", "price": "0", "priceCurrency": "PKR"}})
        del node["isPartOf"], node["publisher"]; node["provider"] = ORG
    items = [HOME] + [(n, SITE + u) for n, u in trail] + [(h1, url)]
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}
    block = "".join(TAG + json.dumps(o, ensure_ascii=False) + "</script>\n" for o in (node, crumbs))
    s = re.sub(r'<script type="application/ld\+json" data-auto="1">.*?</script>\n?', "", s, flags=re.S)
    s = s.replace("</head>", block + "</head>", 1)
    f.write_text(s, encoding="utf-8")
print(len(PAGES), "pages")
