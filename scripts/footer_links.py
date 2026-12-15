#!/usr/bin/env python3
"""Single list of every page linked from the footer of every page.
Run `python3 scripts/footer_links.py` to rewrite the static footer nav (the one crawlers
see before JavaScript runs) on all pages. Keep assets/site.js FOOTER links in step with this list."""
import pathlib, re
ROOT = pathlib.Path(__file__).resolve().parent.parent
LINKS = [
 ("/", "Home"), ("/tutors/", "Find a tutor"), ("/tutors/?mode=online", "Online tutors"), ("/tutors/?mode=home", "Home tutors"),
 ("/academies/", "Academies / Centers near me"), ("/register-academy-lahore/", "Register your academy"), ("/home-tutor-lahore/", "Home tutor in Lahore"),
 ("/tutors/montessori-lahore/", "Montessori & Primary tutors"), ("/tutors/primary-lahore/", "Primary tutors"),
 ("/middle-school-tutor-lahore/", "Middle school tutors"), ("/matric-fsc-tutor-lahore/", "Matric & FSc tutors"),
 ("/o-level-tutor-lahore/", "O Level tutors"), ("/a-level-tutor-lahore/", "A Level tutors"),
 ("/aitchison-prep-tutor-lahore/", "Aitchison Prep tutors"), ("/test-prep-tutor-lahore/", "Test prep tutors"),
 ("/quran-teacher-lahore/", "Quran teachers"), ("/tutors/sports-coaches-lahore/", "Sports coaches in Lahore"), ("/music-teacher-lahore/", "Music teachers"),
 ("/tutors/dha-lahore/", "Tutors in DHA"), ("/tutors/gulberg-lahore/", "Tutors in Gulberg"),
 ("/tutors/johar-town-lahore/", "Tutors in Johar Town"), ("/tutors/bahria-town-lahore/", "Tutors in Bahria Town"),
 ("/tutor-jobs-lahore/", "Tutor jobs in Lahore"), ("/jobs/", "Work for Tutobridge"),
 ("/notice-board/", "Upcoming events"), ("/notice-board/best-teachers/", "Best Teachers in Lahore"),
 ("/notice-board/best-centers/", "Best Learning Centers"), ("/tools/", "AI Tool Magazine"),
 ("/tools/lesson-planner/", "Lesson Planner"), ("/tools/cv-maker/", "Free CV Maker"),
 ("/resources/", "Resources"), ("/guides/", "Guides"), ("/blog/", "Blog & News"), ("/subscriptions/", "Subscriptions"),
]
def nav_html(current=None):
    a = " ".join(f'<a href="{h}">{t.replace("&", "&amp;")}</a>' for h, t in LINKS if h != current)
    return f'<nav aria-label="Site pages">{a}</nav>'
if __name__ == "__main__":
    n = 0
    for f in sorted(ROOT.rglob("index.html")):
        rel = f.parent.relative_to(ROOT).as_posix()
        if rel.split("/")[0] in ("app", "demo", "admin", "teacher", "node_modules"): continue
        s = f.read_text(encoding="utf-8"); cur = "/" if rel == "." else f"/{rel}/"
        new = re.sub(r'<nav aria-label="Site pages">.*?</nav>', lambda m: nav_html(cur), s, flags=re.S)
        if new == s and 'id="site-footer"' not in s and "</main>" in s and rel != ".":
            new = s.replace("</main>", f'</main>\n<div id="site-footer">{nav_html(cur)}</div>', 1)
        if new != s: f.write_text(new, encoding="utf-8"); n += 1
    print(n, "pages updated")
