#!/usr/bin/env python3
"""Build data/search-index.json for the site search bar (assets/search.js).
Reads every public index.html (title, description, headings, main text) plus data/academies.json.
Run by .github/workflows/sitemap.yml on every push that changes a page."""
import pathlib, re, json, html as H
ROOT = pathlib.Path(__file__).resolve().parent.parent
SKIP_TOP = {"app", "demo", "admin", "teacher", "search", "node_modules"}
EXTRA = {  # keywords people type that the page text may not contain
    "music-teacher-lahore": "music teacher singing vocals riyaz harmonium tabla guitar piano keyboard violin",
    "quran-teacher-lahore": "quran qari qaida nazra tajweed hifz islamiat",
    "tutors/sports-coaches-lahore": "sports coach cricket football swimming badminton tennis gym karate",
    "aitchison-prep-tutor-lahore": "aitchison hsn prep admission entry test",
    "tutors/montessori-lahore": "montessori nursery kg prep playgroup early years preschool",
    "tutor-jobs-lahore": "jobs teacher job vacancy hiring apply work",
    "academies": "academy academies center centre learning tuition coaching institute near me map register",
    "notice-board/best-centers": "star center best learning center award",
    "notice-board/best-teachers": "star teacher best teachers award",
    "tools/cv-maker": "cv resume maker",
    "subscriptions": "price pricing plan plus premium free",
}
def txt(s):
    s = re.sub(r"<(script|style|nav|noscript|svg)\b.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", H.unescape(s)).strip()
def meta(h, name):
    m = re.search(r'<meta\s+(?:name|property)="%s"\s+content="([^"]*)"' % re.escape(name), h)
    return H.unescape(m.group(1)) if m else ""
pages = []
for f in sorted(ROOT.rglob("index.html")):
    rel = f.parent.relative_to(ROOT).as_posix()
    if rel != "." and rel.split("/")[0] in SKIP_TOP: continue
    h = f.read_text(encoding="utf-8")
    if re.search(r'name="robots" content="[^"]*noindex', h): continue
    t = re.search(r"<title>(.*?)</title>", h, re.S)
    title = re.sub(r"\s*[|–—-]\s*Tutobridge\s*$", "", H.unescape(t.group(1)).strip()) if t else rel
    m = re.search(r"<main\b.*?</main>", h, re.S)
    body = txt(m.group(0) if m else re.sub(r"^.*?<body[^>]*>", "", h, flags=re.S))
    heads = " ".join(txt(x) for x in re.findall(r"<h[1-3][^>]*>.*?</h[1-3]>", m.group(0) if m else h, flags=re.S))[:400]
    pages.append({"t": title, "u": "/" if rel == "." else "/%s/" % rel, "d": meta(h, "description"),
                  "k": (heads + " " + EXTRA.get(rel, "")).strip(), "x": body[:1200]})
ac = json.loads((ROOT / "data/academies.json").read_text(encoding="utf-8")).get("academies", [])
for a in ac:
    pages.append({"t": a["name"], "u": "/academies/", "d": "Learning center in %s, Lahore" % a.get("area", ""), "k": "academy center " + a.get("area", ""),
                  "x": " ".join(a.get("offers", [])), "c": 1})
(ROOT / "data/search-index.json").write_text(json.dumps(pages, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(pages), "entries")
