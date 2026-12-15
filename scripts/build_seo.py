#!/usr/bin/env python3
"""Writes fee tables, verification steps, area pages, schema and llms.txt. Safe to run again."""
import json, re, html, pathlib, subprocess, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import footer_links
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = "https://tutobridge.com"
E = lambda s: html.escape(s, quote=False)
R = lambda p: (ROOT / p).read_text(encoding="utf-8")
def W(p, s):
    (ROOT / p).parent.mkdir(parents=True, exist_ok=True); (ROOT / p).write_text(s, encoding="utf-8")
FEES = json.loads(R("data/fees.json")); OK = FEES["confirmed"]; ROW = {r["id"]: r for r in FEES["rows"]}
money = lambda v: f"PKR {v[0]:,}–{v[1]:,}" if v else "Ask the coach"
NOTE = (("Typical monthly ranges for one student. " if OK else "") +
        "Each teacher sets their own fee, agreed directly with you. It depends on the class, subjects, days per week, area, experience and whether lessons are at home or online. A trial can be requested; whether it is free is agreed with the teacher.")

STEPS = [
 ("Identity and contact details", "Every teacher registers with a name and contact details. A CNIC number is optional, so ask to see the CNIC before home lessons."),
 ("Qualifications and certificates", "Teachers enter their degrees and may upload a CV, degree or coaching certificate and other documents. Uploads are optional."),
 ("Profile review by the team", "The Tutobridge team reviews each profile. Parents see a teacher only after the profile is marked verified."),
 ("Follow-up on concerns", "Parents can report concerns to support@tutobridge.com, and Tutobridge can remove a teacher."),
]
LIMIT = "Verified does not mean a police or criminal background check or a teaching demo, and it does not guarantee conduct or results. Use a trial to judge the teaching."

CSS = ('<style>.tb-s{padding:40px 0}.tb-s .in{max-width:900px;margin:0 auto;padding:0 20px}.tb-s h2{margin:0 0 12px}'
       '.tb-x{overflow-x:auto}.tb-t{width:100%;border-collapse:collapse;background:#fff;border:1.5px solid var(--line);font-size:14px}'
       '.tb-t th,.tb-t td{padding:11px 10px;border-bottom:1.5px solid var(--line);text-align:left;vertical-align:top}'
       '.tb-ol{padding-left:22px;display:grid;gap:12px}.tb-ol h3{margin:0 0 4px}.tb-ol p{margin:0;line-height:1.6}</style>')

def fee_block(ids):
    if not OK:
        t = [("Where", "At your home", "Over video call"), ("Fee", "Set by each teacher", "Set by each teacher"),
             ("Sessions", "Agreed with the teacher", "Agreed with the teacher"), ("Trial", "Can be requested", "Can be requested"),
             ("Profile", "Reviewed by the team", "Reviewed by the team")]
        rows = "".join(f'<tr><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>' for a, b, c in t)
        return (f'<section class="tb-s" id="fees"><div class="in"><h2>How much does a home tutor cost in Lahore?</h2><p>{E(NOTE)}</p><div class="tb-x"><table class="tb-t">'
                '<thead><tr><th scope="col">Option</th><th scope="col">In-home</th><th scope="col">Online</th></tr></thead>'
                f'<tbody>{rows}</tbody></table></div></div></section>')
    rows = "".join(f'<tr><th scope="row">{E(r["name"])}</th><td>{money(r["home"])}</td><td>{money(r["online"]) if r["online"] else "Usually in person"}</td><td>{r["sessions"]}</td></tr>' for r in (ROW[i] for i in ids))
    return (f'<section class="tb-s" id="fees"><div class="in"><h2>How much does a home tutor cost in Lahore?</h2><p>{E(NOTE)}</p><div class="tb-x"><table class="tb-t">'
            '<thead><tr><th scope="col">Category</th><th scope="col">In-home, per month</th><th scope="col">Online, per month</th><th scope="col">Sessions</th></tr></thead>'
            f'<tbody>{rows}</tbody></table></div><p>Every option: free to search, chat before booking, trial request, and only team-reviewed profiles are shown.</p></div></section>')

def verify_block():
    li = "".join(f"<li><h3>{E(t)}</h3><p>{E(d)}</p></li>" for t, d in STEPS)
    return (f'<section class="tb-s" id="verification"><div class="in"><h2>How does Tutobridge verify tutors and coaches?</h2><ol class="tb-ol">{li}</ol><p>{E(LIMIT)}</p></div></section>')

def block(s, html_, before):
    """Insert or refresh a marked block."""
    new = f"<!--tb:start-->{CSS}{html_}<!--tb:end-->"
    if "<!--tb:start-->" in s:
        return re.sub(r"<!--tb:start-->.*?<!--tb:end-->", lambda m: new, s, flags=re.S)
    i = s.index(before); return s[:i] + new + "\n" + s[i:]

def offer(i):
    r = ROW[i]; out = []
    for mode, label in (("home", "In-home"), ("online", "Online")):
        if not r[mode]: continue
        o = {"@type": "Offer", "priceCurrency": "PKR", "itemOffered": {"@type": "Service", "name": f'{label} {r["name"]} in Lahore'}}
        if OK:
            o["priceSpecification"] = {"@type": "UnitPriceSpecification", "priceCurrency": "PKR", "minPrice": r[mode][0], "maxPrice": r[mode][1], "unitText": "MONTH"}
        out.append(o)
    return out
def catalog(ids): return {"@type": "OfferCatalog", "name": "Tutoring and coaching in Lahore", "itemListElement": [o for i in ids for o in offer(i)]}
def ld(o): return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + "</script>\n"
def faq_ld(f): return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in f]}

# ---- category pages
CATS = {"montessori": ("montessori", "Montessori teachers", "Playgroup, Nursery, KG and Prep tutors."),
        "primary": ("primary", "Primary level teachers", "Grades 1 to 5 tutors."),
        "sports-coaches": ("sports", "Sports coaches", "Coaching for children and students.")}
for slug, (fid, _, _) in CATS.items():
    p = f"tutors/{slug}-lahore/index.html"; s = R(p)
    s = block(s, fee_block([fid]) + verify_block(), "</main>")
    def fix(m):
        d = json.loads(m[1])
        if d.get("@type") == "Service": d["hasOfferCatalog"] = catalog([fid])
        return ld(d).rstrip("\n")
    s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', fix, s, flags=re.S)
    W(p, s)

# ---- neighbourhood pages
AREAS = {
 "dha": ("DHA", "DHA covers many numbered phases that are far apart, so say which phase and block you live in.",
         "Ask whether the tutor can enter your phase and how long the trip takes at lesson time."),
 "gulberg": ("Gulberg", "Gulberg is central, with busy roads around Main Boulevard, MM Alam Road and Liberty at peak hours.",
             "Pick a lesson time that avoids evening traffic, and share your block and nearest landmark."),
 "johar-town": ("Johar Town", "Johar Town is large and split into many blocks across its phases.",
                "Share your block letter so you can judge how close a tutor really is."),
 "bahria-town": ("Bahria Town", "Bahria Town is on the southern side of the city, a long trip from central Lahore.",
                 "Favour a tutor who lives nearby, or combine home visits with online lessons."),
}
template = R("tutors/sports-coaches-lahore/index.html")
head_end = template.index('<script type="application/ld+json">')
style = template[template.index("<style>"):template.index("</head>")]
for slug, (name, local, tip) in AREAS.items():
    url = f"{SITE}/tutors/{slug}-lahore/"; h1 = f"Home Tutors in {name}, Lahore"
    title = f"Home Tutors in {name} Lahore | Tutobridge"
    desc = f"Find home tutors in {name}, Lahore: Montessori, primary and academic tutors and sports coaches. How fees work, verification steps and trial requests."
    faq = [(f"How do I find a home tutor in {name}, Lahore?", f"Sign up free as a parent, search by class or subject, choose teachers who cover {name}, chat with them and send a trial request."),
           (f"Can I get a tutor at home in {name}?", f"Yes, if a listed teacher covers {name} and offers home tuition. Availability varies, and online lessons are another option."),
           (f"What should I check for lessons in {name}?", tip)]
    head = template[:head_end]
    head = re.sub(r"<title>.*?</title>", lambda m: f"<title>{E(title)}</title>", head)
    for k, v in (('name="description"', desc), ('property="og:description"', desc), ('name="twitter:description"', desc), ('property="og:title"', title), ('name="twitter:title"', title)):
        head = re.sub(r"(<meta " + k + r' content=")[^"]*(")', lambda m: m[1] + html.escape(v) + m[2], head)
    head = head.replace(f"{SITE}/tutors/sports-coaches-lahore/", url)
    lds = (ld({"@context": "https://schema.org", "@type": "WebPage", "name": title, "url": url, "description": desc, "inLanguage": "en-PK",
               "isPartOf": {"@type": "WebSite", "name": "Tutobridge", "url": SITE + "/"}})
           + ld({"@context": "https://schema.org", "@type": "Service", "name": h1, "url": url, "serviceType": "Tutoring", "provider": {"@id": SITE + "/#org", "@type": "Organization", "name": "Tutobridge"},
               "areaServed": {"@type": "Place", "name": f"{name} Lahore"}, "hasOfferCatalog": catalog(list(ROW))})
           + ld(faq_ld(faq))
           + ld({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
               {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
               {"@type": "ListItem", "position": 2, "name": "Tutors in Lahore", "item": SITE + "/tutors/"},
               {"@type": "ListItem", "position": 3, "name": h1, "item": url}]}))
    others = " · ".join(f'<a href="/tutors/{s2}-lahore/">{a[0]}</a>' for s2, a in AREAS.items() if s2 != slug)
    cats = " · ".join(f'<a href="/tutors/{s2}-lahore/">{c[1]}</a>' for s2, c in CATS.items())
    body = f'''</head>
<body data-page="tutors">
<div id="site-header"></div>
<main>
<section class="phero"><div class="wrap">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> › <a href="/tutors/">Tutors in Lahore</a> › {name}</nav>
  <h1>{h1}</h1>
  <p>Tutobridge helps parents and students in {name}, Lahore find Montessori, primary and academic tutors and sports coaches for home or online lessons.</p>
  <div class="ctas"><a class="btn" href="/app/#/signup/parent">Find a tutor →</a><a class="btn out" href="/app/#/signup/teacher">Teach in {name}</a></div>
</div></section>
<section class="pblk"><div class="wrap prose"><h2>What should parents in {name} know?</h2><p>{E(local)} {E(tip)}</p><p>{cats}</p></div></section>
{CSS}{fee_block(list(ROW))}{verify_block()}
<section class="pblk seo"><div class="wrap"><h2>Questions parents in {name} ask</h2>{"".join(f"<details><summary><h3>{E(q)}</h3></summary><p>{E(a)}</p></details>" for q, a in faq)}<p>Other areas: {others}</p></div></section>
</main>
<div id="site-footer">{footer_links.nav_html(f"/tutors/{slug}-lahore/")}</div>
<script src="/assets/site.js"></script>
</body>
</html>
'''
    W(f"tutors/{slug}-lahore/index.html", head + lds + style + body)

# ---- homepage
s = R("index.html")
s = re.sub(r'<section class="blk" id="verification">.*?</section>\n?', "", s, flags=re.S)
s = block(s, fee_block(list(ROW)) + verify_block(), '<section class="blk" id="how"')
ans = "Each teacher sets their own fee in PKR, per day or per month, shown on their profile. Fees are agreed and paid directly between parent and teacher. Teachers currently have free early access with no commission."
s = re.sub(r"(<summary>How much does a tutor or coach cost in Lahore\?</summary><p>).*?(</p>)", lambda m: m[1] + E(ans) + m[2], s)
faq = [(html.unescape(q), html.unescape(a)) for q, a in re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", s[s.index('<div class="fq rv">'):])]
names = ["DHA", "Gulberg", "Johar Town", "Model Town", "Bahria Town", "Wapda Town", "Garden Town", "Cantt", "Jubilee Town"]
def home_ld(m):
    d = json.loads(m[1]); g = d["@graph"]
    g[0]["areaServed"] = [{"@type": "City", "name": "Lahore"}] + [{"@type": "Place", "name": f"{a} Lahore"} for a in names]
    g[0]["hasOfferCatalog"] = catalog(["montessori", "primary", "sports", "academic"])
    for n in g:
        if n["@type"] == "FAQPage": n["mainEntity"] = faq_ld(faq)["mainEntity"]
    return ld(d).rstrip("\n")
s = re.sub(r'<script type="application/ld\+json">(.*?)</script>', home_ld, s, count=1, flags=re.S)
if "/tutors/dha-lahore/" not in s:
    links = " · ".join(f'<a href="/tutors/{k}-lahore/">Home tutors in {a[0]}</a>' for k, a in AREAS.items())
    i = s.index('<span class="area soon">'); j = s.index("</section>", i)
    k = s.rindex("</div></div>", i, j) + len("</div>")
    s = s[:k] + f'<p class="sub" style="margin-top:18px">{links}</p>' + s[k:]
W("index.html", s)

# ---- llms.txt
l = re.sub(r"\n## (Category and area pages|Fees)\n.*?(?=\n## )", "", R("llms.txt"), flags=re.S)
l = re.sub(r"## How verification works\n.*?(?=\n## )",
           lambda m: "## How verification works\n\n" + "".join(f"{i}. {t}: {d}\n" for i, (t, d) in enumerate(STEPS, 1)) + f"\n{LIMIT}\n", l, flags=re.S)
pages = "\n## Category and area pages\n\n" + "".join(f"- [{n} in Lahore]({SITE}/tutors/{k}-lahore/): {d}\n" for k, (_, n, d) in CATS.items())
pages += "".join(f"- [Home tutors in {a[0]}, Lahore]({SITE}/tutors/{k}-lahore/): {a[1]}\n" for k, a in AREAS.items())
fees = "\n## Fees\n\n" + NOTE + "\n"
if OK:
    fees += "\n" + "".join(f'- {r["name"]}: in-home {money(r["home"])} a month' + (f', online {money(r["online"])}' if r["online"] else "") + ".\n" for r in FEES["rows"])
i = l.index("\n## How booking works"); W("llms.txt", l[:i] + pages + fees + l[i:])

subprocess.run([sys.executable, str(ROOT / "scripts/build_sitemap.py")], check=True)
