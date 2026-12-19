/* Shared header/footer + Supabase helper for Tutobridge sub-pages. */
(function () {
  var LOGO = '<svg width="22" height="22" viewBox="0 0 200 200" fill="#15277A" aria-hidden="true"><path d="M18 176V104A82 82 0 0 1 182 104V176H138V112A38 38 0 0 0 62 112V176Z"/><g transform="translate(100 146)"><rect x="-7" y="-26" width="14" height="52"/><rect x="-7" y="-26" width="14" height="52" transform="rotate(45)"/><rect x="-7" y="-26" width="14" height="52" transform="rotate(90)"/><rect x="-7" y="-26" width="14" height="52" transform="rotate(135)"/></g></svg>';
  var NAV = [
    ['/tutors/', 'Find a Tutor', 'tutors', [
      ['/tutors/?mode=online', '💻 Online tutor', 'Classes over video call'],
      ['/tutors/?mode=home', '🏠 Home tutor', 'Tutor comes to your home'],
      ['/academies/', '🏫 Academies / Centers near me', 'Tuition centers on a map']
    ]],
    ['/jobs/', 'Jobs', 'jobs', [
      ['/guides/start-tutoring-in-7-days/', '🚀 Start tutoring in 7 days', 'Free starter kit for new teachers'],
      ['/tutor-jobs-lahore/', '📚 Tutor Jobs', 'Home and online tuition in Lahore'],
      ['/jobs/', '💼 Work for Tutobridge', 'Open roles in our team'],
      ['/academies/#list', '🏫 Register my Academy or Center', 'Get your academy on the map']
    ]],
    ['/tools/lesson-planner/', 'Tools', 'toolsnav', [
      ['/tools/lesson-planner/', '📝 Free Lesson Plan Generator', 'Timed, printable lesson plans'],
      ['/tools/cv-maker/', '📄 Free CV Maker', 'Professional CV as a PDF'],
      ['/resources/', '📚 Resources (Paid)', 'Worksheets, test papers and more'],
      ['/guides/', '📖 Guides for parents & teachers', 'Tutor fees, safety, tips']
    ]],
    ['/subscriptions/', 'Subscriptions', 'subs'],
    ['/blog/', 'Blog', 'blog'],
    ['/#faq', 'FAQ', 'faq'],
    ['/notice-board/', 'Notice Board', 'notice', [
      ['/notice-board/best-teachers/', '⭐ Best Teachers in Lahore', 'Star Teachers picked by our team'],
      ['/notice-board/best-centers/', '🏆 Best Learning Centers', 'Star centers, approved by us'],
      ['/notice-board/', '📅 Upcoming events', 'Expos, fairs and conferences'],
      ['/tools/', '🤖 AI Tool Magazine', 'The latest AI tools for learning']
    ]],
    ['/app/#/signup/teacher', 'Register as a teacher', 'teach'],
    ['/app/#/login', 'Log in', 'login']
  ];
  var page = document.body.getAttribute('data-page') || '';
  var nav = NAV.map(function (n) {
    if (n[3]) {
      var on = ({ tutors: ['tutors', 'academies'], notice: ['notice', 'best-teachers', 'tools', 'best-centers'], jobs: ['jobs'], toolsnav: ['cv', 'resources', 'lesson', 'guides'] })[n[2]].indexOf(page) > -1;
      return '<details class="dd"><summary class="' + (on ? 'on' : '') + '">' + n[1] + ' <i>▾</i></summary><div class="ddm">' +
        n[3].map(function (m) { return '<a' + (m[0] === '/notice-board/best-centers/' ? ' class="hot"' : '') + ' href="' + m[0] + '"><b>' + m[1] + '</b><span>' + m[2] + '</span></a>'; }).join('') + '</div></details>';
    }
    var cls = (n[2] === page ? 'on' : '') + (n[2] === 'login' ? ' login' : '') + (n[2] === 'faq' ? ' faq' : '') + (n[2] === 'teach' ? ' navteach' : '');
    return '<a class="' + cls.trim() + '" href="' + n[0] + '">' + n[1] + '</a>';
  }).join('');
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.dd[open]').forEach(function (d) { if (!d.contains(e.target)) d.removeAttribute('open'); });
  });
  var h = document.getElementById('site-header');
  if (h) h.outerHTML = '<header class="tnav"><div class="wrap"><div class="row1"><a class="brand" href="/"><i>' + LOGO + '</i>Tutobridge</a>' +
    '<nav class="mnav d-only">' + nav + '</nav></div><nav class="mnav m-only">' + nav + '</nav></div></header>' +
    '<style>@media(min-width:900px){.m-only{display:none!important}}@media(max-width:899px){.d-only{display:none!important}}</style>';
  var GROUPS = [[NAV.filter(function (n) { return n[2] === 'notice'; })[0][3], ['best-teachers', 'best-centers', 'notice', 'tools']]];
  var hd = document.querySelector('header.tnav');
  GROUPS.forEach(function (g) {
    if (hd && page && g[1].indexOf(page) > -1) hd.insertAdjacentHTML('afterend', '<nav class="subtabs"><div class="wrap">' + g[0].map(function (m, i) {
      return '<a class="' + (g[1][i] === page ? 'on' : '') + (g[1][i] === 'best-centers' ? ' hot' : '') + '" href="' + m[0] + '">' + m[1] + '</a>'; }).join('') + '</div></nav>');
  });
  var f = document.getElementById('site-footer');
  if (f) f.outerHTML = '<footer class="pfoot"><div class="wrap"><a href="/">Home</a><a href="/tutors/?mode=online">Online tutors</a><a href="/tutors/?mode=home">Home tutors</a><a href="/academies/">Academies / Centers near me</a><a href="/register-academy-lahore/">Register your academy</a><a href="/notice-board/best-teachers/">Best Teachers in Lahore</a><a href="/notice-board/">Upcoming events</a><a href="/tools/">AI Tool Magazine</a><a href="/notice-board/best-centers/">Best Learning Centers</a><a href="/tutor-jobs-lahore/">Tutor jobs in Lahore</a><a href="/jobs/">Work for Tutobridge</a><a href="/academies/#list">Register my Academy or Education Center</a><a href="/subscriptions/">Subscriptions</a><a href="/blog/">Blog &amp; News</a><a href="/tools/lesson-planner/">Lesson Planner</a><a href="/tools/cv-maker/">Free CV Maker</a><a href="/resources/">Resources</a><a href="/guides/">Guides</a><a href="/home-tutor-lahore/">Home tutor in Lahore</a><a href="/o-level-tutor-lahore/">O Level tutors</a><a href="/a-level-tutor-lahore/">A Level tutors</a><a href="/matric-fsc-tutor-lahore/">Matric &amp; FSc tutors</a><a href="/tutors/montessori-lahore/">Montessori &amp; Primary tutors</a><a href="/tutors/sports-coaches-lahore/">Sports coaches in Lahore</a><a href="/music-teacher-lahore/">Music teachers</a><a href="/tutors/primary-lahore/">Primary tutors</a><a href="/middle-school-tutor-lahore/">Middle school tutors</a><a href="/test-prep-tutor-lahore/">Test prep tutors</a><a href="/quran-teacher-lahore/">Quran teachers</a><a href="/aitchison-prep-tutor-lahore/">Aitchison Prep tutors</a><a href="/tutors/dha-lahore/">Tutors in DHA</a><a href="/tutors/gulberg-lahore/">Tutors in Gulberg</a><a href="/tutors/johar-town-lahore/">Tutors in Johar Town</a><a href="/tutors/bahria-town-lahore/">Tutors in Bahria Town</a><a href="/app/#/signup/teacher">Register as a teacher</a><span>support@tutobridge.com</span><a href="https://www.facebook.com/share/1A1XDty5sj/" rel="me noopener">Facebook</a><a href="https://www.instagram.com/tutobridge0" rel="me noopener">Instagram</a><span class="cp">© 2026 Tutobridge</span></div></footer>';
})();

window.TB = {
  URL: 'https://kdgyxgytcphnmsnvxdiz.supabase.co',
  KEY: 'sb_publishable_5mo3bWfClhII0ymU2asdDg_Shpsc6fh',
  /* Logged-in session saved by the app (/app/), if still valid. */
  session: function () {
    try {
      var j = JSON.parse(localStorage.getItem('sb-kdgyxgytcphnmsnvxdiz-auth-token') || 'null');
      if (j && j.access_token && (!j.expires_at || j.expires_at * 1000 > Date.now() + 30000)) return j;
    } catch (e) { /* storage blocked */ }
    return null;
  },
  authHeaders: function () {
    var s = this.session(), h = { apikey: this.KEY, 'Content-Type': 'application/json' };
    if (s) h.Authorization = 'Bearer ' + s.access_token;
    return h;
  },
  /* Verified teachers, public-safe fields only (first name + initial, subjects, rating). */
  teachers: function () {
    return fetch(this.URL + '/rest/v1/rpc/public_teacher_cards_v3', {
      method: 'POST',
      headers: { apikey: this.KEY, 'Content-Type': 'application/json' },
      body: '{}'
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  },
  esc: function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); },
  stars: function (r, n) {
    r = +r || 0;
    if (!n) return '<span class="pill">New teacher</span>';
    var full = Math.round(r);
    return '<span class="pill lime" title="' + r.toFixed(1) + ' out of 5">' + '★★★★★'.slice(0, full) + '<span style="opacity:.25">' + '★★★★★'.slice(full) + '</span> ' + r.toFixed(1) + ' · ' + n + ' review' + (n === 1 ? '' : 's') + '</span>';
  },
  /* One star each for a CV, degree certificate and other documents. */
  docs: function (n) {
    n = Math.min(3, +n || 0);
    return n ? '<span class="pill" title="Stars for documents added. They do not mean the documents were checked.">📎 Documents ' + '⭐'.repeat(n) + '</span>' : '';
  },
  ini: function (name) { return String(name || '?').split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
};
