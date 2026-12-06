/* Tutobridge: eye toggle on every password box, and a Log in button that
   appears only once the email and password are filled in. Works on pages that
   re-render with innerHTML, so it watches the DOM instead of binding once. */
(function () {
  'use strict';
  var CSS = '.pwwrap{position:relative;display:block;width:100%}' +
    '.pwwrap>input{padding-right:48px!important}' +
    '.pweye{position:absolute;right:6px;top:50%;transform:translateY(-50%);width:38px;height:38px;border:0;border-radius:50%;background:transparent;cursor:pointer;display:grid;place-items:center;color:#15277A;padding:0}' +
    '.pweye:hover{background:rgba(21,39,122,.08)}.pweye:focus-visible{outline:2px solid #15277A}' +
    '.pweye svg{width:22px;height:22px;display:block}' +
    '.pweye .slash{display:none}.pweye.on .slash{display:block}' +
    '[data-pwgate]{transition:opacity .3s ease,transform .3s ease,max-height .3s ease}' +
    '[data-pwgate].pw-hidden{opacity:0;transform:translateY(8px);pointer-events:none;max-height:0!important;min-height:0!important;padding-top:0!important;padding-bottom:0!important;margin-top:0!important;margin-bottom:0!important;overflow:hidden;border-width:0!important}' +
    '[data-pwgate].pw-show{animation:pwpop .35s cubic-bezier(.34,1.56,.64,1)}' +
    '@keyframes pwpop{from{opacity:0;transform:translateY(10px) scale(.96)}}';
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3l18 18"/></svg>';

  function addEye(inp) {
    if (inp.dataset.pwEye) return;
    inp.dataset.pwEye = '1';
    var hadFocus = document.activeElement === inp, pos = inp.selectionStart;
    var wrap = document.createElement('span'); wrap.className = 'pwwrap';
    inp.parentNode.insertBefore(wrap, inp); wrap.appendChild(inp);
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pweye'; b.innerHTML = ICON;
    b.setAttribute('aria-label', 'Show password'); b.setAttribute('aria-pressed', 'false');
    // keep focus in the field so the keyboard stays open on phones
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var show = inp.type === 'password';
      inp.type = show ? 'text' : 'password';
      b.classList.toggle('on', show);
      b.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      b.setAttribute('aria-pressed', show ? 'true' : 'false');
    });
    wrap.appendChild(b);
    if (hadFocus) { inp.focus(); try { inp.setSelectionRange(pos, pos); } catch (_) {} }
  }

  function scopeOf(btn) { return btn.closest('form') || btn.closest('.scroll') || btn.parentNode; }
  function gate(btn) {
    var fields = scopeOf(btn).querySelectorAll('input[type=email],input[type=password],input[data-pw-eye],input[data-pw-eye-gate]');
    var all = fields.length > 0;
    fields.forEach(function (f) { if (!f.value.trim()) all = false; });
    var was = btn.classList.contains('pw-hidden');
    btn.classList.toggle('pw-hidden', !all);
    btn.disabled = !all;
    if (all && (was || !btn.dataset.pwSeen)) { btn.classList.remove('pw-show'); void btn.offsetWidth; btn.classList.add('pw-show'); }
    btn.dataset.pwSeen = '1';
  }

  function scan() {
    document.querySelectorAll('input[type=password]').forEach(addEye);
    document.querySelectorAll('[data-pwgate]').forEach(gate);
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; requestAnimationFrame(function () { pending = false; scan(); }); }

  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
  ['input', 'change', 'keyup', 'animationstart'].forEach(function (ev) { document.addEventListener(ev, schedule, true); });
  // browser autofill sometimes fills without firing events
  var n = 0, iv = setInterval(function () { scan(); if (++n > 20) clearInterval(iv); }, 500);
  scan();
})();
