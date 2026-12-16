/* Site-wide search bar for Tutobridge. Adds a search strip under the header on every page,
   searches /data/search-index.json plus centers approved in the admin panel, and powers /search/. */
(function () {
  if (window.TBSearch) return;
  var URL_ = (window.TB && TB.URL) || 'https://kdgyxgytcphnmsnvxdiz.supabase.co';
  var KEY_ = (window.TB && TB.KEY) || 'sb_publishable_5mo3bWfClhII0ymU2asdDg_Shpsc6fh';
  var SYN = { centre: 'center', centres: 'centers', tution: 'tuition', tutions: 'tuition', hsn: 'aitchison', maths: 'math', mathematics: 'math',
    teachers: 'teacher', tutors: 'tutor', academies: 'academy', coaches: 'coach', classes: 'class', singer: 'music', singing: 'music', guitar: 'music', piano: 'music', qari: 'quran' };
  var data = null, loading = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function words(q) { return String(q || '').toLowerCase().replace(/[^a-z0-9؀-ۿ\s]/g, ' ').split(/\s+/).filter(Boolean).map(function (w) { return SYN[w] || w; }); }
  function load() {
    if (data) return Promise.resolve(data);
    if (loading) return loading;
    var idx = fetch('/data/search-index.json').then(function (r) { return r.json(); }).catch(function () { return []; });
    var live = fetch(URL_ + '/rest/v1/rpc/public_academies_v2', { method: 'POST', headers: { apikey: KEY_, 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
    loading = Promise.all([idx, live]).then(function (r) {
      var extra = (r[1] || []).map(function (a) {
        return { t: a.academy_name, u: a.is_star ? '/notice-board/best-centers/' : '/academies/', star: !!a.is_star, c: 1,
          d: (a.is_star ? 'Star center in ' : 'Learning center in ') + a.area + ', Lahore', k: 'academy center centre learning ' + (a.is_star ? 'star best ' : '') + a.area,
          x: (a.classes || []).join(' ') + ' ' + (a.subjects || '') };
      });
      data = extra.concat(r[0] || []);
      return data;
    });
    return loading;
  }
  function score(p, ws) {
    var t = p.t.toLowerCase(), k = (p.k || '').toLowerCase(), d = (p.d || '').toLowerCase(), x = (p.x || '').toLowerCase(), s = 0;
    for (var i = 0; i < ws.length; i++) {
      var w = ws[i], hit = 0;
      if (t.indexOf(w) > -1) hit += 10; if (k.indexOf(w) > -1) hit += 5; if (d.indexOf(w) > -1) hit += 3; if (x.indexOf(w) > -1) hit += 1;
      if (!hit) return 0;
      s += hit;
    }
    if (p.star) s += 6; else if (p.c && p.star === false) s += 2;
    return s;
  }
  function run(q) {
    var ws = words(q);
    if (!ws.length) return Promise.resolve([]);
    return load().then(function (list) {
      return list.map(function (p) { return { p: p, s: score(p, ws) }; }).filter(function (r) { return r.s > 0; })
        .sort(function (a, b) { return b.s - a.s; }).map(function (r) { return r.p; });
    });
  }
  function item(p) {
    return '<a href="' + esc(p.u) + '" class="tsi"><b>' + (p.star ? '⭐ ' : '') + esc(p.t) + '</b>' + (p.star ? '<em>Star center</em>' : p.c ? '<em>Learning center</em>' : '') +
      '<span>' + esc((p.d || '').slice(0, 110)) + '</span></a>';
  }
  var css = '.tsearch{background:#F6F5F0;border-bottom:1.5px solid #E5E5E5;position:relative;z-index:25}.tsearch .in{max-width:1180px;margin:0 auto;padding:9px 16px;position:relative}' +
    '.tsearch form{display:flex;gap:8px;max-width:640px;margin:0 auto}.tsearch input{flex:1;min-width:0;font:inherit;font-size:16px;padding:9px 14px;border:2px solid #15277A;border-radius:999px;background:#fff;color:#15277A;outline:none}' +
    '.tsearch input:focus{box-shadow:0 0 0 3px rgba(21,39,122,.18)}.tsearch button{font:inherit;font-weight:800;font-size:14px;border:2px solid #15277A;background:#15277A;color:#fff;border-radius:999px;padding:0 18px;cursor:pointer}' +
    '.tsr{position:absolute;left:16px;right:16px;max-width:640px;margin:6px auto 0;top:100%;background:#fff;border:2px solid #15277A;border-radius:18px;box-shadow:0 8px 0 rgba(21,39,122,.15);overflow:hidden}' +
    '.tsr[hidden]{display:none}.tsi{display:block;padding:10px 14px;text-decoration:none;color:#15277A;border-bottom:1px solid #E5E5E5}.tsi:last-child{border-bottom:0}.tsi.on,.tsi:hover{background:#F1EDFF}' +
    '.tsi b{font-size:15px}.tsi em{font-style:normal;font-size:11.5px;font-weight:800;background:#15277A;color:#fff;border-radius:999px;padding:1px 8px;margin-left:8px}' +
    '.tsi span{display:block;font-size:13px;color:#595959;margin-top:2px}.tsr .none{padding:12px 14px;font-size:14px;color:#595959}' +
    '#sresults .tsi{background:#fff;border:2px solid #15277A;border-radius:16px;margin-bottom:10px;padding:14px 16px}#sresults .tsi span{font-size:14px}';
  function mount() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var box = document.createElement('div'); box.className = 'tsearch'; box.setAttribute('role', 'search');
    box.innerHTML = '<div class="in"><form action="/search/" method="get" autocomplete="off"><input type="search" name="q" id="tsq" placeholder="Search Tutobridge: teachers, music, centers, jobs…" aria-label="Search the website" maxlength="80">' +
      '<button type="submit">Search</button></form><div class="tsr" id="tsr" hidden></div></div>';
    var hd = document.querySelector('header.tnav'), sub = document.querySelector('nav.subtabs');
    if (sub && hd && hd.nextElementSibling === sub) sub.insertAdjacentElement('afterend', box);
    else if (hd) hd.insertAdjacentElement('afterend', box);
    else document.body.insertAdjacentElement('afterbegin', box);
    var input = box.querySelector('#tsq'), out = box.querySelector('#tsr'), form = box.querySelector('form'), cur = -1, seq = 0;
    var pre = new URLSearchParams(location.search).get('q'); if (pre && document.getElementById('sresults')) input.value = pre;
    function close() { out.hidden = true; cur = -1; }
    function show() {
      var q = input.value.trim(), n = ++seq;
      if (q.length < 2) return close();
      run(q).then(function (r) {
        if (n !== seq) return;
        out.innerHTML = r.length ? r.slice(0, 7).map(item).join('') + '<a class="tsi" href="/search/?q=' + encodeURIComponent(q) + '"><b>See all ' + r.length + ' result' + (r.length === 1 ? '' : 's') + ' →</b></a>'
          : '<div class="none">No results for “' + esc(q) + '”. Try another word, like <a href="/search/?q=teacher">teacher</a> or <a href="/search/?q=center">center</a>.</div>';
        out.hidden = false; cur = -1;
      });
    }
    input.addEventListener('input', show);
    input.addEventListener('focus', function () { load(); if (input.value.trim().length > 1) show(); });
    input.addEventListener('keydown', function (e) {
      var a = out.querySelectorAll('a.tsi');
      if (e.key === 'Escape') return close();
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && a.length && !out.hidden) {
        e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + a.length) % a.length;
        a.forEach(function (x, i) { x.classList.toggle('on', i === cur); });
      } else if (e.key === 'Enter' && cur > -1 && a[cur]) { e.preventDefault(); location.href = a[cur].getAttribute('href'); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) close(); });
    form.addEventListener('submit', function (e) { if (input.value.trim().length < 2) e.preventDefault(); });
    var res = document.getElementById('sresults');
    if (res) {
      var q = (pre || '').trim();
      if (q) run(q).then(function (r) {
        res.innerHTML = '<p class="muted" style="margin:0 0 14px"><b>' + r.length + '</b> result' + (r.length === 1 ? '' : 's') + ' for “' + esc(q) + '”</p>' +
          (r.length ? r.slice(0, 40).map(item).join('') : '<p>Nothing found. Try a shorter word, or <a href="/tutors/">browse all tutors</a>, <a href="/academies/">learning centers</a> or <a href="/tutor-jobs-lahore/">jobs</a>.</p>');
      }); else res.innerHTML = '<p class="muted">Type a word above to search teachers, subjects, music, learning centers, jobs and guides.</p>';
    }
  }
  window.TBSearch = { run: run, load: load };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
