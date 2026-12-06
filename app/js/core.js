'use strict';
/* Tutobridge web app — core: config, shared data, helpers, routing, auth screens.
   Talks to the same Supabase project as the mobile app. Row-level security in the database decides what each
   user can read and change, so nothing here is trusted for access control. */

const SUPABASE_URL = 'https://kdgyxgytcphnmsnvxdiz.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5mo3bWfClhII0ymU2asdDg_Shpsc6fh'; // publishable (client-side) key
const SUPPORT_EMAIL = 'support@tutobridge.com';
const APP_URL = location.origin + '/app/';

// Read before the client starts: it consumes the tokens in a password-reset link and clears them from the URL.
const OPENED_RESET_LINK = /type=recovery/.test(location.hash + location.search);
// An expired or already-used email link comes back as #error=access_denied&error_code=otp_expired...
const LINK_ERROR = (() => {
  const p = new URLSearchParams((location.hash.replace(/^#\/?/, '') + '&' + location.search.replace(/^\?/, '')));
  return p.get('error_code') || p.get('error') ? (p.get('error_code') || p.get('error')) : null;
})();

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

/* ------------------------------------------------------------------ shared data (mirrors the mobile app) */
const SUBJECTS = ['Mathematics', 'English', 'Urdu', 'Science', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Islamiat', 'Art & Crafts'];
const CURRICULA = ['Montessori/Early Years', 'Primary', 'Matric/FSc', 'O Levels', 'A Levels', 'IB'];
const HOODS = ['DHA', 'Gulberg', 'Johar Town', 'Jubilee Town', 'Model Town', 'Bahria Town', 'Cantt', 'Garden Town', 'Wapda Town'];
const TEACH_MODES = [ // teacher_profiles.teaching_modes
  { db: 'online', label: 'Online', badge: 'Online' },
  { db: 'home_academy', label: 'Home Academy / Tuition Center', badge: 'Home Academy' },
  { db: 'private_home', label: 'Private Home Tuition', badge: 'Private Home Tuition' },
];
const BOOKING_MODES = { // bookings.teaching_mode
  at_school: { label: 'At School', icon: '🏫' },
  at_student_home: { label: "At Student's Home", icon: '🏠' },
  at_teacher_home: { label: "At Teacher's Home", icon: '🚪' },
  online: { label: 'Online', icon: '💻' },
};
const EXPERTISE = [
  { slug: 'early_years', label: 'Early Years', short: 'Early Years', hint: 'Pre-K / Montessori / Kindergarten' },
  { slug: 'primary', label: 'Primary / Elementary (Grades 1–5)', short: 'Primary', hint: 'Foundational Math, English, Science, Urdu' },
  { slug: 'middle_school', label: 'Middle School (Grades 6–8)', short: 'Middle School', hint: 'Pre-Algebra, General Science, Languages, Social Studies' },
  { slug: 'high_school', label: 'High School / O-Levels / Matric (Grades 9–10)', short: 'O-Levels / Matric', hint: 'Physics, Chemistry, Biology, Accounting, Computer Science, Add Math' },
  { slug: 'higher_secondary', label: 'Higher Secondary / A-Levels / FSc / IB (Grades 11–12)', short: 'A-Levels / FSc / IB', hint: 'Specialized exam prep and university-track subjects' },
  { slug: 'university_test_prep', label: 'University & Test Prep', short: 'Test Prep', hint: 'Undergraduate courses, SAT, GRE, IELTS, MDCAT, ECAT' },
  { slug: 'quran_nazra', label: 'Quran / Nazra', short: 'Quran / Nazra' },
  { slug: 'sports', label: 'Sports', short: 'Sports' },
  { slug: 'aitchison_prep', label: 'Aitchison Preparatory', short: 'Aitchison Prep' },
];
const QUICK = [
  { label: 'Early Years', icon: '🧸', slugs: ['early_years'] },
  { label: 'Primary', icon: '🎒', slugs: ['primary'] },
  { label: 'Middle School', icon: '📘', slugs: ['middle_school'] },
  { label: 'O / A Levels', icon: '🎓', slugs: ['high_school', 'higher_secondary'] },
  { label: 'Aitchison Prep', icon: '🏛️', slugs: ['aitchison_prep'] },
  { label: 'Quran / Nazra', icon: '📖', slugs: ['quran_nazra'] },
  { label: 'Test Prep', icon: '📝', slugs: ['university_test_prep'] },
  { label: 'Sports', icon: '⚽', slugs: ['sports'] },
];
const RATE_TYPES = { per_day: { label: 'Per Day', unit: 'day' }, per_month: { label: 'Per Month', unit: 'month' } };

/* ------------------------------------------------------------------ state */
const S = {
  session: null,
  profile: null, // row from get_my_profile()
  teacher: null, // own teacher_profiles row (teachers only)
  channels: [], // realtime channels owned by the current screen
  recovering: OPENED_RESET_LINK, // opened a password-reset link
};

/* ------------------------------------------------------------------ helpers */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
function esc(v) {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function errText(e) {
  const m = (e && (e.message || e.error_description || e.msg)) || String(e);
  if (/Invalid login credentials/i.test(m)) return 'That email and password do not match. Try again or reset your password.';
  if (/Email not confirmed/i.test(m)) return 'Please confirm your email first. Check your inbox for the link.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Could not reach Tutobridge. Check your internet connection.';
  return m;
}
function toast(msg, bad = false) {
  const el = document.createElement('div');
  el.className = 'toast' + (bad ? ' bad' : '');
  el.textContent = msg;
  $('#toast').appendChild(el);
  setTimeout(() => el.remove(), bad ? 6000 : 4000);
}
function initials(name) {
  return String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase() || '?';
}
function avatar(name, url, size = 48) {
  const st = `width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px`;
  if (url) return `<span class="av" style="${st}"><img src="${esc(url)}" alt="" loading="lazy" onerror="this.remove()"></span>`;
  return `<span class="av" style="${st}">${esc(initials(name))}</span>`;
}
/* One star each for a CV, a degree certificate and other documents (counted by the database). */
function docStars(t) {
  const n = Math.min(3, Number(t.doc_stars) || 0);
  return n ? `<span class="pill" title="Stars for documents added. They do not mean the documents were checked.">📎 Documents ${'⭐'.repeat(n)}</span>` : '';
}
function pkr(n) {
  return n == null || n === '' ? '' : 'PKR ' + Number(n).toLocaleString('en-PK', { maximumFractionDigits: 0 });
}
function fmtTime(ts) {
  const d = new Date(ts);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
}
function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
function isPkMobile(raw) { return /^(\+92|92|0)3\d{9}$/.test(String(raw || '').replace(/[\s-]/g, '')); }
function toIntl(raw) {
  const d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('92')) return d;
  if (d.startsWith('0')) return '92' + d.slice(1);
  return '92' + d;
}
const isUsername = (v) => /^[a-z0-9._]{3,20}$/.test(String(v || '').trim().toLowerCase());
// Accepts an email or a username and returns the email to sign in with (null if no such username).
async function loginEmail(idText) {
  const v = String(idText || '').trim();
  if (v.includes('@')) return v;
  const { data, error } = await sb.rpc('login_email_for', { u: v });
  return error ? null : data || null;
}
function isEmail(v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || '').trim()); }
function num(v) { const n = parseFloat(String(v ?? '').replace(/,/g, '').trim()); return Number.isFinite(n) ? n : null; }
function setBusy(btn, busy, label) {
  if (!btn) return;
  if (busy) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = label || 'Please wait...'; }
  else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
}
function fieldError(input, msg) {
  if (!input) return;
  input.classList.toggle('bad', !!msg);
  let e = input.parentElement.querySelector('.err');
  if (msg) {
    if (!e) { e = document.createElement('div'); e.className = 'err'; input.insertAdjacentElement('afterend', e); }
    e.textContent = '⚠ ' + msg;
  } else if (e) e.remove();
}
function chipGroup(name, options, selected, { single = false, labels = null } = {}) {
  return `<div class="chips wrap" data-chips="${esc(name)}" data-single="${single ? 1 : 0}">${options
    .map((o, i) => `<button type="button" class="chip ${selected.includes(o) ? 'on' : ''}" data-v="${esc(o)}">${esc(labels ? labels[i] : o)}</button>`)
    .join('')}</div>`;
}
function readChips(root, name) {
  return $$(`[data-chips="${name}"] .chip.on`, root).map((b) => b.dataset.v);
}
// Toggle behaviour for every chip group rendered by chipGroup().
document.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-chips] .chip');
  if (!chip) return;
  const group = chip.closest('[data-chips]');
  if (group.dataset.single === '1') {
    const was = chip.classList.contains('on');
    $$('.chip', group).forEach((c) => c.classList.remove('on'));
    if (!was) chip.classList.add('on');
  } else chip.classList.toggle('on');
  group.dispatchEvent(new CustomEvent('chips', { bubbles: true }));
});

/* ------------------------------------------------------------------ location input (GPS, typed area, map with movable pin) */
const LOC_CENTER = [31.5204, 74.3587]; // Lahore
/* Suggestions while typing the location (users can still type any other area). */
const LAHORE_AREAS = ["Abdalian Society", "Al Kabir Town", "Al Rehman Garden", "Allama Iqbal Town", "Architects Engineers Society", "Askari 10", "Askari 11", "Bahria Orchard", "Bahria Town", "Bankers Town", "Canal Garden", "Canal View Society", "Cantt", "Cavalry Ground", "Central Park Housing Scheme", "Citi Housing", "DHA Phase 1", "DHA Phase 2", "DHA Phase 3", "DHA Phase 4", "DHA Phase 5", "DHA Phase 6", "DHA Phase 7", "DHA Phase 8", "DHA Phase 9 Town", "DHA Phase 9 Prism", "DHA Rahbar", "Eden City", "EME Housing Society", "Engineers Town", "Etihad Town", "Expo Avenue Society", "Faisal Town", "Fazaia Housing Scheme", "Garden Town", "Green City", "Gulberg I", "Gulberg II", "Gulberg III", "Gulshan-e-Ravi", "Ichhra", "Izmir Town", "Johar Town", "Jubilee Town", "Lake City", "LDA Avenue", "Model Town", "Muslim Town", "Mustafa Town", "NESPAK Society", "NFC Society", "Pak Arab Housing Society", "Paragon City", "Park View City", "PCSIR Housing Society", "PIA Housing Society", "Punjab Cooperative Housing Society", "Revenue Society", "Sabzazar", "Samanabad", "Shadman", "State Life Housing Society", "Sui Gas Housing Society", "Tariq Gardens", "Township", "University Town", "Valencia Town", "Wapda Town", "Wapda Town Phase 2"];
function locationField(id, { label = 'Current location', value = '', lat = null, lng = null } = {}) {
  return `<div class="f" data-loc="${id}" data-lat="${lat ?? ''}" data-lng="${lng ?? ''}" style="margin-bottom:14px">
    <label class="f" style="margin-bottom:6px"><span>${esc(label)}</span>
      <input class="inp" name="${id}_label" maxlength="200" placeholder="e.g. Abdalian Society, Johar Town" value="${esc(value)}" list="lahore-areas" autocomplete="off"></label>
    <div class="row wrap"><button type="button" class="btn out sm" data-locate="${id}">📍 Use Current Location</button>
      <span class="small muted" data-locmsg>${lat != null ? '✓ Location saved' : 'Optional. Used to show approximate distances.'}</span></div>
    <div class="locmap" data-locmap aria-label="Map: tap or drag the pin to set your location"></div>
    <div class="small muted" data-lochint style="margin-top:6px">${lat != null ? '📌 Drag the pin or tap the map to fine-tune your spot.' : '👆 Tap the map, type your area above, or use your current location to drop a pin.'}</div>
  </div>`;
}
function readLocation(root, id) {
  const box = $(`[data-loc="${id}"]`, root);
  if (!box) return { label: '', lat: null, lng: null };
  const lat = box.dataset.lat === '' ? null : Number(box.dataset.lat);
  const lng = box.dataset.lng === '' ? null : Number(box.dataset.lng);
  return { label: $('input', box).value.trim(), lat, lng };
}
/* Most specific first: housing society / block, then the wider area, then the city.
   e.g. "Abdalian Society, Johar Town, Lahore" or "Sector C, Bahria Town, Lahore". */
async function reverseLabel(lat, lng) {
  let label = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
  try {
    const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=18&addressdetails=1&lat=${lat}&lon=${lng}`, { headers: { 'Accept-Language': 'en' } });
    const a = (await r.json()).address || {};
    const city = a.city || a.town || a.county || '';
    const clean = (x) => (x || '').replace(/\s+/g, ' ').trim();
    const cands = [a.residential, a.neighbourhood, a.quarter, a.hamlet, a.suburb, a.city_district].map(clean).filter((x) => x && x !== city && !/^(Lahore|Lahore City|Lahore District)$/i.test(x));
    const seen = [];
    cands.forEach((x) => { if (!seen.some((y) => y.toLowerCase().includes(x.toLowerCase()) || x.toLowerCase().includes(y.toLowerCase()))) seen.push(x); });
    const parts = seen.slice(0, 2);
    if (!parts.length && a.road) parts.push(clean(a.road));
    if (city) parts.push(/lahore/i.test(city) ? 'Lahore' : city);
    if (parts.length) label = parts.join(', ');
  } catch (_) { /* fall back to coordinates */ }
  return label;
}
/* Put the pin at lat/lng, store it on the field, and (optionally) refresh the area label. */
async function setLocPin(box, lat, lng, { fly = true, relabel = true, zoom = 16 } = {}) {
  box.dataset.lat = lat; box.dataset.lng = lng;
  const m = box._locmap;
  if (m) {
    if (!m.pin) {
      m.pin = L.marker([lat, lng], { draggable: true, autoPan: true, icon: L.divIcon({ className: '', html: '<div class="mpin me"><span>📍</span></div>', iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(m.map);
      m.pin.on('dragend', () => { const p = m.pin.getLatLng(); setLocPin(box, p.lat, p.lng, { fly: false }); });
    } else m.pin.setLatLng([lat, lng]);
    if (fly) m.map.setView([lat, lng], Math.max(m.map.getZoom(), zoom));
  }
  $('[data-lochint]', box).textContent = '📌 Pin set. Drag it or tap the map to fine-tune your exact spot.';
  $('[data-locmsg]', box).textContent = '✓ Location saved';
  if (relabel) {
    const input = $('input', box);
    const auto = !input.value.trim() || input.dataset.auto === '1' || /^-?\d+\.\d+, -?\d+\.\d+$/.test(input.value.trim());
    if (auto) { input.value = await reverseLabel(lat, lng); input.dataset.auto = '1'; }
  }
}
function initLocMap(el) {
  if (el.dataset.ready || !window.L || !el.isConnected) return;
  el.dataset.ready = '1';
  const box = el.closest('[data-loc]');
  const lat = box.dataset.lat === '' ? null : Number(box.dataset.lat);
  const lng = box.dataset.lng === '' ? null : Number(box.dataset.lng);
  const map = L.map(el, { scrollWheelZoom: false, tap: true }).setView(lat != null ? [lat, lng] : LOC_CENTER, lat != null ? 16 : 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap contributors' }).addTo(map);
  box._locmap = { map, pin: null };
  if (lat != null) setLocPin(box, lat, lng, { fly: false, relabel: false });
  map.on('click', (e) => setLocPin(box, e.latlng.lat, e.latlng.lng, { fly: false }));
  [150, 500].forEach((t) => setTimeout(() => map.invalidateSize(), t));
  /* typed area -> move the pin there (only if the user typed it) */
  const input = $('input', box);
  input.addEventListener('input', () => { input.dataset.auto = ''; if (LAHORE_AREAS.some((x) => input.value === x + ', Lahore')) input.dispatchEvent(new Event('change')); });
  input.addEventListener('change', async () => {
    const q = input.value.trim();
    if (q.length < 3 || /^-?\d+\.\d+, -?\d+\.\d+$/.test(q)) return;
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=pk&viewbox=74.0,31.75,74.65,31.25&q=${encodeURIComponent(/lahore/i.test(q) ? q : q + ', Lahore')}`, { headers: { 'Accept-Language': 'en' } });
      const j = await r.json();
      if (j[0]) { await setLocPin(box, +j[0].lat, +j[0].lon, { relabel: false, zoom: 15 }); $('[data-lochint]', box).textContent = '📌 Found it. Drag the pin to your exact street or house.'; }
      else $('[data-lochint]', box).textContent = "Couldn't find that area on the map. Tap the map to drop the pin yourself.";
    } catch (_) { /* map lookup is optional */ }
  });
}
document.body.insertAdjacentHTML('beforeend', `<datalist id="lahore-areas">${LAHORE_AREAS.map((x) => `<option value="${x}, Lahore">`).join('')}</datalist>`);
new MutationObserver(() => $$('[data-locmap]:not([data-ready])').forEach(initLocMap)).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-locate]');
  if (!b) return;
  const box = b.closest('[data-loc]');
  const msg = $('[data-locmsg]', box);
  if (!navigator.geolocation) { msg.textContent = 'Location is not available in this browser. Tap the map instead.'; return; }
  setBusy(b, true, 'Finding you...');
  navigator.geolocation.getCurrentPosition(async (pos) => {
    await setLocPin(box, pos.coords.latitude, pos.coords.longitude);
    msg.textContent = '✓ Location saved. You can edit the label.';
    setBusy(b, false);
  }, (err) => {
    msg.textContent = err.code === 1 ? 'Location permission was denied. Tap the map or type your area instead.' : 'Could not get your location. Tap the map or type your area.';
    setBusy(b, false);
  }, { enableHighAccuracy: true, timeout: 15000 });
});

/* ------------------------------------------------------------------ overlays */
function closeOverlay() { const o = $('#over'); o.className = ''; o.innerHTML = ''; document.body.style.overflow = ''; }
function openSheet(html, { onMount } = {}) {
  const o = $('#over');
  o.innerHTML = `<div class="scrim" data-close-over></div><div class="sheet" role="dialog" aria-modal="true"><button class="x" data-close-over aria-label="Close">✕</button>${html}</div>`;
  o.className = 'open';
  document.body.style.overflow = 'hidden';
  if (onMount) onMount($('.sheet', o));
  return $('.sheet', o);
}
function confirmBox(title, body, okLabel = 'Confirm', cancelLabel = 'Cancel') {
  return new Promise((resolve) => {
    const sh = openSheet(`<h2 style="padding-right:40px">${esc(title)}</h2><p class="muted" style="white-space:pre-line">${esc(body)}</p>
      <div class="row" style="margin-top:18px"><button class="btn out grow" data-no>${esc(cancelLabel)}</button><button class="btn grow" data-yes>${esc(okLabel)}</button></div>`);
    $('[data-yes]', sh).onclick = () => { closeOverlay(); resolve(true); };
    $('[data-no]', sh).onclick = () => { closeOverlay(); resolve(false); };
    $$('[data-close-over]').forEach((x) => x.addEventListener('click', () => resolve(false), { once: true }));
  });
}
document.addEventListener('click', (e) => { if (e.target.closest('[data-close-over]')) closeOverlay(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#over').classList.contains('open')) closeOverlay(); });

async function signOut() {
  if (!(await confirmBox('Log out?', 'You can log back in any time with your email and password.', 'Log out', 'Stay'))) return;
  await sb.auth.signOut();
  location.hash = '#/';
}

/* ------------------------------------------------------------------ routing */
const ROUTES = {}; // name -> render(params) ; filled in by the other files
function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
function clearChannels() { S.channels.forEach((c) => sb.removeChannel(c)); S.channels = []; }
function view(html) { const a = $('#app'); a.innerHTML = `<div class="screen">${html}</div>`; window.scrollTo(0, 0); return a; }
function loading() { $('#app').innerHTML = '<div class="spin"></div>'; }

function renderNav() {
  const nav = $('#nav');
  const r = (location.hash.replace(/^#\/?/, '').split('/')[0]) || 'home';
  if (!S.session || !S.profile) {
    nav.innerHTML = `<a class="nb" href="/">Website</a><a class="nb ${r === 'login' ? 'on' : ''}" href="#/login">Log in</a>`;
    return;
  }
  const role = S.profile.role;
  const homeLabel = role === 'teacher' ? 'Dashboard' : role === 'admin' ? 'Admin' : 'Search';
  const homeIcon = role === 'teacher' ? '📋' : role === 'admin' ? '🛡️' : '🔍';
  nav.innerHTML = `<a class="nb ${['home', ''].includes(r) ? 'on' : ''}" href="#/home">${homeIcon}<span class="tx">${homeLabel}</span></a>
    ${role !== 'admin' ? `<a class="nb ${['chats', 'chat'].includes(r) ? 'on' : ''}" href="#/chats">💬<span class="tx">Chats</span></a>` : ''}
    <button class="nb" data-a="drawer">${avatar(S.profile.full_name, S.profile.avatar_url, 28)}<span class="tx">Account</span></button>`;
}

async function loadMe() {
  const { data, error } = await sb.rpc('get_my_profile');
  if (error) throw error;
  if (!data || !data.length) throw new Error('Your profile was not found. Please log out and sign up again.');
  S.profile = data[0];
  if (S.profile.role === 'teacher') {
    const t = await sb.from('teacher_profiles').select('*').eq('id', S.profile.id).maybeSingle();
    if (t.error) throw t.error;
    S.teacher = t.data;
  } else S.teacher = null;
}
/* A new teacher can choose "Skip for now" after sign-up; remembered per account on this device. */
const skipKey = () => 'tb_setup_skipped_' + (S.profile?.id || '');
function setupSkipped() { try { return localStorage.getItem(skipKey()) === '1'; } catch { return false; } }
function setSetupSkipped(v) { try { v ? localStorage.setItem(skipKey(), '1') : localStorage.removeItem(skipKey()); } catch { /* storage blocked */ } }
function onboardingComplete(t) {
  if (!t) return false;
  const modes = [t.available_at_school, t.available_at_student_home, t.available_at_teacher_home, (t.teaching_modes || []).includes('online')].filter(Boolean).length;
  return (t.qualifications || []).length && (t.subjects || []).length && (t.curricula || []).length && (t.neighborhoods || []).length && modes > 0;
}

const PUBLIC = new Set(['', 'welcome', 'login', 'signup', 'forgot', 'help', 'terms', 'admin']);
async function route() {
  clearChannels();
  closeOverlay();
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  let name = parts[0] || '';
  const params = parts.slice(1).map(decodeURIComponent);

  if (S.recovering && S.session) { renderNav(); return ROUTES.reset(); }

  if (!S.session) {
    S.profile = null;
    renderNav();
    if (!PUBLIC.has(name)) name = 'welcome';
    return (ROUTES[name] || ROUTES.welcome)(params);
  }
  if (!S.profile) {
    loading();
    try { await loadMe(); } catch (e) {
      renderNav();
      return view(`<div class="narrow center" style="padding:40px 0"><div style="font-size:44px">☁️</div><p>${esc(errText(e))}</p>
        <button class="btn" data-a="reload">Try again</button> <button class="btn out" data-a="signout-now">Log out</button></div>`);
    }
  }
  renderNav();
  if (['', 'welcome', 'login', 'signup', 'forgot'].includes(name)) name = 'home';
  if (S.profile.role === 'teacher' && !onboardingComplete(S.teacher) && !setupSkipped() && !['help', 'terms', 'admin', 'onboarding'].includes(name)) name = 'onboarding';
  const fn = ROUTES[name] || ROUTES.home;
  try { await fn(params); } catch (e) { console.error(e); view(`<div class="narrow center" style="padding:40px 0"><p>${esc(errText(e))}</p><button class="btn" data-a="reload">Try again</button></div>`); }
  renderNav();
}
window.addEventListener('hashchange', route);
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-a]');
  if (!a) return;
  const act = a.dataset.a;
  if (act === 'reload') { S.profile = null; route(); }
  else if (act === 'signout-now') sb.auth.signOut().then(() => go('#/'));
  else if (act === 'signout') signOut();
  else if (act === 'drawer') openDrawer();
  else if (act === 'go') go(a.dataset.v);
});

/* ------------------------------------------------------------------ account drawer */
function openDrawer() {
  const p = S.profile;
  if (!p) return;
  const isT = p.role === 'teacher';
  const items = [
    p.role !== 'admin' && ['💬', 'Chats', `Your conversations with ${isT ? 'parents' : 'teachers'}`, '#/chats'],
    isT && ['✏️', 'Edit profile & rates', 'Subjects, teaching modes, fees and documents', '#/edit'],
    ['📷', 'Profile photo', 'Add or change your picture', '#/photo'],
    ['🏠', 'Address', 'Current and saved addresses', '#/address'],
    p.role !== 'admin' && ['⭐', 'Subscription', 'Plans and pricing', '#/plans'],
    ['❓', 'General', 'Help Center and FAQs', '#/help'],
    ['📄', 'Terms and Policies', 'Terms of Service and Privacy Policy', '#/terms'],
  ].filter(Boolean);
  const o = $('#over');
  o.innerHTML = `<div class="scrim" data-close-over></div><aside class="drawer">
    <div class="dh">${avatar(p.full_name, p.avatar_url, 58)}<div class="grow"><b style="font-size:18px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(p.full_name)}</b>
      <span class="pill" style="background:#fff;margin-top:6px">${isT ? 'Teacher' : p.role === 'admin' ? 'Admin' : 'Parent / Student'}</span></div></div>
    <div class="dl">${items.map(([ic, t, s, h]) => `<button class="mcard" data-a="go" data-v="${h}"><span class="ic">${ic}</span><span class="grow"><b>${t}</b><small>${s}</small></span>›</button>`).join('')}</div>
    <div style="padding:14px"><button class="btn out full" data-a="signout">↩ Log out</button></div></aside>`;
  o.className = 'open';
}

/* ------------------------------------------------------------------ auth screens */
ROUTES.welcome = () => {
  view(`<div class="hero">
    <div class="st"><span class="pill lime">📍 Lahore</span>
      <h1>Find a trusted tutor <em>right in your neighbourhood.</em></h1>
      <p class="muted" style="font-size:17px;line-height:1.55">Search verified teachers near you, chat first, then book a trial lesson. Teachers: get found by families nearby and manage requests in one place.</p>
      <div class="row wrap" style="margin-top:6px"><span class="pill out">✓ Verified teachers</span><span class="pill out">💬 Chat before you commit</span><span class="pill out">🔒 Address kept private</span></div>
    </div>
    <div class="wcards st" style="--i:2">
      <button class="wcard lime" data-a="go" data-v="#/signup/parent"><b>I'm a parent or student →</b><span>Find teachers near you and book a trial.</span></button>
      <button class="wcard" data-a="go" data-v="#/signup/teacher"><b>I'm a teacher →</b><span>Create your profile and start receiving requests.</span></button>
      <p class="center" style="margin:6px 0 0">Already have an account? <a href="#/login" style="font-weight:800">Log in</a></p>
    </div></div>`);
};

ROUTES.login = () => {
  const a = view(`<div class="narrow" style="padding-top:20px">
    <h1 class="st">Welcome back</h1><p class="muted st" style="--i:1">Log in to continue to Tutobridge.</p>
    <form id="f" class="st" style="--i:2;margin-top:18px" novalidate>
      <label class="f"><span>Email or username</span><input class="inp" name="email" data-gate autocapitalize="none" autocomplete="username" spellcheck="false"></label>
      <label class="f"><span>Password</span><input class="inp" name="password" type="password" autocomplete="current-password"></label>
      <button class="btn full" id="go" data-pwgate>Log in</button>
      <p class="center"><a href="#/forgot" style="font-weight:800">Forgot password?</a></p>
      <p class="center muted">New here? <a href="#/signup/parent" style="font-weight:800">Sign up as a parent</a> · <a href="#/signup/teacher" style="font-weight:800">Register as a teacher</a></p>
    </form></div>`);
  $('#f', a).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const idText = f.email.value.trim();
    const okId = idText.includes('@') ? isEmail(idText) : isUsername(idText);
    fieldError(f.email, okId ? '' : 'Enter your email or username');
    fieldError(f.password, f.password.value ? '' : 'Enter your password');
    if (!okId || !f.password.value) return;
    const b = $('#go', a);
    setBusy(b, true, 'Logging in...');
    const email = await loginEmail(idText);
    if (!email) { setBusy(b, false); return toast('That email or username and password do not match.', true); }
    const { error } = await sb.auth.signInWithPassword({ email, password: f.password.value });
    setBusy(b, false);
    if (error) return toast(errText(error), true);
    go('#/home');
  };
};

ROUTES.signup = ([role]) => {
  const isT = role === 'teacher';
  const a = view(`<div class="narrow">
    <button class="back" data-a="go" data-v="#/">← Back</button>
    <h1 class="st">${isT ? 'Register as a Teacher' : 'Parent / Student Sign Up'}</h1>
    <p class="muted st" style="--i:1">${isT ? 'Create your teacher account. You will add your subjects and rates next.' : 'Create an account to find teachers near you.'}</p>
    ${isT ? '<div class="card lime st" style="--i:1;padding:12px 14px"><b>🎁 Get free early access</b><div class="small">Teachers who join now use every feature free. No fees and no commission.</div></div>' : ''}
    <form id="f" class="st" style="--i:2;margin-top:16px" novalidate>
      <label class="f"><span>Full name</span><input class="inp" name="name" autocomplete="name"></label>
      <label class="f"><span>${isT ? 'Phone / WhatsApp number' : 'Phone number'}</span><input class="inp" name="phone" type="tel" placeholder="03XX XXXXXXX" autocomplete="tel"></label>
      <label class="f"><span>${isT ? 'Current Address' : 'Residential / Street Address'}</span><textarea class="inp" name="address" maxlength="300" placeholder="House, street, area, city" autocomplete="street-address"></textarea></label>
      ${locationField('loc')}
      <label class="f"><span>Email</span><input class="inp" name="email" type="email" autocomplete="email"></label>
      <label class="f"><span>Username (optional)</span><input class="inp" name="username" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="20"><div class="help">3-20 letters, numbers, dots or underscores. You can log in with it instead of your email.</div></label>
      <label class="f"><span>Password</span><input class="inp" name="password" type="password" autocomplete="new-password"><div class="help">At least 6 characters</div></label>
      <p class="small muted">By creating an account you agree to the <a href="#/terms">Terms and Privacy Policy</a>.</p>
      <button class="btn full" id="go">${isT ? 'Create Teacher Account' : 'Create Account'}</button>
      <p class="center muted">Already have an account? <a href="#/login" style="font-weight:800">Log in</a></p>
    </form></div>`);
  $('#f', a).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const checks = [
      [f.name, f.name.value.trim().length >= 2 ? '' : 'Enter your name'],
      [f.phone, isPkMobile(f.phone.value) ? '' : 'Enter a Pakistani mobile number like 0300 1234567'],
      [f.address, f.address.value.trim().length >= 8 ? '' : 'Enter your full address'],
      [f.email, isEmail(f.email.value) ? '' : 'Enter a valid email address'],
      [f.password, f.password.value.length >= 6 ? '' : 'Use at least 6 characters'],
    ];
    const uname = f.username.value.trim().toLowerCase();
    if (uname) {
      let msg = isUsername(uname) ? '' : 'Use 3-20 letters, numbers, dots or underscores';
      if (!msg) { const r = await sb.rpc('username_available', { u: uname }); if (!r.error && r.data === false) msg = 'That username is taken. Try another.'; }
      checks.push([f.username, msg]);
    } else fieldError(f.username, '');
    checks.forEach(([i, m]) => fieldError(i, m));
    if (checks.some(([, m]) => m)) return toast('Please fix the highlighted fields.', true);
    const loc = readLocation(a, 'loc');
    const b = $('#go', a);
    setBusy(b, true, 'Creating your account...');
    const { data, error } = await sb.auth.signUp({
      email: f.email.value.trim(),
      password: f.password.value,
      options: {
        emailRedirectTo: APP_URL,
        data: {
          role: isT ? 'teacher' : 'parent',
          full_name: f.name.value.trim(),
          ...(uname ? { username: uname } : {}),
          phone_number: f.phone.value.trim(),
          address: f.address.value.trim(),
          current_location_label: loc.label,
          ...(loc.lat != null ? { current_lat: loc.lat, current_lng: loc.lng } : {}),
        },
      },
    });
    setBusy(b, false);
    if (error) return toast(errText(error), true);
    const email = f.email.value.trim();
    // Supabase hides whether an email is taken: for an existing account it returns a user with no identities and sends nothing.
    if (!data.session && data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      view(`<div class="narrow center" style="padding:40px 0"><div style="font-size:52px">👋</div><h1>You already have an account</h1>
        <p class="muted"><b>${esc(email)}</b> is already registered with Tutobridge, so no new link was sent. Log in instead, or reset your password if you have forgotten it.</p>
        <a class="btn" href="#/login" style="width:100%">Log in</a>
        <a class="btn out" href="#/forgot" style="width:100%;margin-top:10px">Forgot password?</a>
        <p class="small muted" style="margin-top:14px">Want a separate teacher account? Sign up with a different email address.</p></div>`);
      return;
    }
    if (!data.session) {
      const a2 = view(`<div class="narrow center" style="padding:40px 0"><div style="font-size:52px">📬</div><h1>Check your email</h1>
        <p class="muted">We sent a confirmation link to <b>${esc(email)}</b>. Open it to activate your account, then log in.</p>
        <p class="small muted">It can take a few minutes. Check your Spam or Promotions folder too. The email comes from ${SUPPORT_EMAIL}.</p>
        <a class="btn" href="#/login" style="width:100%">Go to log in</a>
        <button class="btn out" id="resend" style="width:100%;margin-top:10px">Resend the link</button></div>`);
      $('#resend', a2).onclick = async (e) => {
        const btn = e.currentTarget;
        setBusy(btn, true, 'Sending...');
        const r = await sb.auth.resend({ type: 'signup', email, options: { emailRedirectTo: APP_URL } });
        setBusy(btn, false);
        toast(r.error ? errText(r.error) : 'Sent again. Check your inbox and Spam folder.', !!r.error);
      };
    } else go('#/home');
  };
};

ROUTES.forgot = (params = []) => {
  const expired = params[0] === 'expired';
  const a = view(`<div class="narrow" style="padding-top:20px">
    <button class="back" data-a="go" data-v="#/login">← Back to log in</button>
    ${expired ? `<div class="card" style="border:2px solid var(--ink);background:#FFF6D6;margin-bottom:14px"><b>⏰ That reset link has expired or was already used.</b>
      <div class="small" style="margin-top:4px">Each link works only once and for a limited time. Enter your email below to get a fresh one, then open the <b>newest</b> email.</div></div>` : ''}
    <h1>${expired ? 'Get a new reset link' : 'Forgot your password?'}</h1><p class="muted">Enter your email and we'll send you a link to set a new one.</p>
    <form id="f" novalidate style="margin-top:16px"><label class="f"><span>Email</span><input class="inp" name="email" type="email" autocomplete="email"></label>
    <button class="btn full" id="go">Send reset link</button></form><p class="muted center" style="margin-top:18px;font-size:14px">Still can't get in? Email <a href="mailto:support@tutobridge.com?subject=Password%20help" style="font-weight:800">support@tutobridge.com</a> from your account email and we'll help you recover it.</p></div>`);
  $('#f', a).onsubmit = async (e) => {
    e.preventDefault();
    const email = e.target.email.value.trim();
    fieldError(e.target.email, isEmail(email) ? '' : 'Enter a valid email address');
    if (!isEmail(email)) return;
    const b = $('#go', a);
    setBusy(b, true, 'Sending...');
    const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: APP_URL });
    setBusy(b, false);
    if (error) {
      toast(/rate|limit|429/i.test(error.message || '') ? errText(error) : "We couldn't send the email right now. Please email support@tutobridge.com and we'll help.", true);
      return;
    }
    view(`<div class="narrow center" style="padding:40px 0"><div style="font-size:52px">📬</div><h1>Check your email</h1>
      <p class="muted">If an account exists for <b>${esc(email)}</b>, a reset link is on its way. Open the <b>newest</b> email on this device and tap the link once to choose a new password. Each link works one time only. Check your spam folder too.</p>
      <p class="muted" style="font-size:14px">No email after 10 minutes? Write to <a href="mailto:support@tutobridge.com?subject=Password%20help" style="font-weight:800">support@tutobridge.com</a>.</p>
      <a class="btn out" href="#/login">Back to log in</a></div>`);
  };
};

ROUTES.reset = () => {
  const a = view(`<div class="narrow" style="padding-top:20px"><h1>Choose a new password</h1><p class="muted">You're signed in from your reset link. Pick a new password to finish.</p>
    <form id="f" novalidate style="margin-top:16px">
      <label class="f"><span>New password</span><input class="inp" name="p1" type="password" autocomplete="new-password"><div class="help">At least 6 characters</div></label>
      <label class="f"><span>Confirm new password</span><input class="inp" name="p2" type="password" autocomplete="new-password"></label>
      <button class="btn full" id="go">Save new password</button></form></div>`);
  $('#f', a).onsubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    fieldError(f.p1, f.p1.value.length >= 6 ? '' : 'Use at least 6 characters');
    fieldError(f.p2, f.p2.value === f.p1.value ? '' : 'The passwords do not match');
    if (f.p1.value.length < 6 || f.p1.value !== f.p2.value) return;
    const b = $('#go', a);
    setBusy(b, true, 'Saving...');
    const { error } = await sb.auth.updateUser({ password: f.p1.value });
    setBusy(b, false);
    if (error) return toast(errText(error), true);
    S.recovering = false;
    toast('Password updated. You are logged in.');
    go('#/home');
  };
};

/* ------------------------------------------------------------------ boot */
async function boot() {
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  sb.auth.onAuthStateChange((event, session) => {
    const had = !!S.session;
    S.session = session;
    if (event === 'PASSWORD_RECOVERY') { S.recovering = true; route(); return; }
    if (event === 'SIGNED_OUT') { S.profile = null; S.teacher = null; S.recovering = false; route(); return; }
    if (event === 'SIGNED_IN' && !had) { S.profile = null; route(); }
  });
  // Old-style links from the homepage (e.g. /app/?role=teacher or ?login) land on the right screen.
  const q = new URLSearchParams(location.search);
  if (LINK_ERROR && !S.session) { history.replaceState(null, '', location.pathname); location.hash = '#/forgot/expired'; }
  else if (!location.hash || /^#(access_token|error)=/.test(location.hash) && !S.recovering) {
    if (q.has('login')) location.hash = '#/login';
    else if (q.get('role') === 'teacher') location.hash = '#/signup/teacher';
    else if (q.get('role') === 'parent') location.hash = '#/signup/parent';
  }
  route();
}
window.addEventListener('DOMContentLoaded', boot);
