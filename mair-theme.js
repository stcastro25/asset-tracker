/* MAIR Biomed shared theme – one look for every app, light / dark mode, same status style.
   Loaded by the website (/hub/) into itself and into each app it opens. Safe to load twice. */
(function () {
  'use strict';
  if (window.__mairTheme) { window.__mairTheme.apply(); return; }
  var KEY = 'mair_theme';                         // 'light' | 'dark' | 'auto'
  var doc = document, root = doc.documentElement;
  var path = location.pathname.replace(/index\.html$/, '');
  var APP = path === '/' ? 'audit' : (path.split('/')[1] || 'audit');   // audit endorse hours assets tickets pdf hub
  var NATIVE_DARK = APP === 'audit' || APP === 'pdf' || APP === 'hub' || APP === 'ppm';    // these already have their own dark colours
  var FONT = '"Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif';

  function pref() { try { return localStorage.getItem(KEY) || 'light'; } catch (e) { return 'light'; } }
  function wantDark() { var p = pref(); return p === 'dark' || (p === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches); }

  /* ---------- 1. shared look (both themes) ---------- */
  var PRIMARY = {
    audit: '--go:#006E9E;',
    endorse: '--pri:#006E9E;',
    hours: '--pri:#006E9E;--pri2:#E8F5FB;',
    tickets: '--pri:#006E9E;--pri2:#E8F5FB;',
    pdf: '--acc:#006E9E;--acc2:light-dark(#005A82,#4FB3E0);--hd:' + FONT + ';',
    assets: '', hub: ''
  };
  var BASE =
    ':root{--mair-font:' + FONT + ';' + (PRIMARY[APP] || '') + '}' +
    'body,button,input,select,textarea,h1,h2,h3,h4{font-family:var(--mair-font)!important}' +
    /* one status style everywhere: saved / saving / offline / failed */
    '.mair-st{display:inline-flex!important;align-items:center;gap:6px;font:600 12px/1.25 var(--mair-font)!important;padding:4px 10px!important;border-radius:999px!important;border:1px solid transparent!important;white-space:nowrap;letter-spacing:0!important}' +
    '.mair-st[data-st=ok]{background:#E8F6EC!important;color:#17693A!important;border-color:#BFE3C9!important}' +
    '.mair-st[data-st=busy]{background:#E8F5FB!important;color:#005A82!important;border-color:#C4E5F3!important}' +
    '.mair-st[data-st=warn]{background:#FFF4E2!important;color:#8A4B00!important;border-color:#F5D9A8!important}' +
    '.mair-st[data-st=bad]{background:#FDEDEC!important;color:#A8231B!important;border-color:#F4C4C0!important}' +
    'html.mair-dark .mair-st[data-st=ok]{background:#123322!important;color:#8BDDA8!important;border-color:#1F5236!important}' +
    'html.mair-dark .mair-st[data-st=busy]{background:#0E2D3D!important;color:#8CCFF0!important;border-color:#1A4A63!important}' +
    'html.mair-dark .mair-st[data-st=warn]{background:#3A2A0C!important;color:#F5C56B!important;border-color:#5C4314!important}' +
    'html.mair-dark .mair-st[data-st=bad]{background:#3D1513!important;color:#FFA59D!important;border-color:#612320!important}';
  /* calm, shared details: focus ring, steady numbers, gentle hovers, one app-bar colour */
  BASE +=
    ':focus-visible{outline:2px solid #006E9E;outline-offset:2px}html.mair-dark :focus-visible{outline-color:#4FB3E0}' +
    'table,.num,td.num,th.num{font-variant-numeric:tabular-nums}' +
    'button,.btn,[role=button]{transition:background-color .15s,border-color .15s,color .15s,box-shadow .15s}button:disabled{cursor:not-allowed}' +
    '::selection{background:#BFE1F1;color:#0B2E4A}' +
    'html.mair-switch,html.mair-switch *,html.mair-switch *::before,html.mair-switch *::after{transition:none!important}' +
    'html{scrollbar-color:#C3CDD6 transparent}html.mair-dark{scrollbar-color:#33475A transparent}' +
    '@media(prefers-reduced-motion:reduce){*,*::before,*::after{transition-duration:.01ms!important;scroll-behavior:auto!important}}';
  var BAND = { audit: '.band', endorse: 'header', hours: 'header', tickets: 'header' }[APP];
  if (BAND) BASE +=
    BAND + '{background:#0D3A5A!important;box-shadow:0 1px 0 rgba(0,0,0,.12)!important}' +
    'html.mair-dark ' + BAND + '{background:#10293B!important;box-shadow:0 1px 0 #24323F!important}';
  var STATUS_SEL = { audit: '#save', endorse: '#save', hours: '#sync', assets: '#sync' }[APP];
  function stateOf(t) {
    t = (t || '').toLowerCase();
    if (/fail|not saved|not connected|no access|error|⚠/.test(t)) return 'bad';
    if (/offline|not signed in|view only|empty/.test(t)) return 'warn';
    if (/saving|connecting|loading|sync…|checking/.test(t)) return 'busy';
    if (/saved|up to date|online/.test(t)) return 'ok';
    return 'busy';
  }
  function markStatus() {
    if (!STATUS_SEL) return;
    var el = doc.querySelector(STATUS_SEL); if (!el) return;
    if (!el.textContent.trim()) { el.classList.remove('mair-st'); return; }
    el.classList.add('mair-st'); var s = stateOf(el.textContent);
    if (el.getAttribute('data-st') !== s) el.setAttribute('data-st', s);
  }

  /* ---------- 2. colour maths for dark mode ---------- */
  var cv = doc.createElement('canvas').getContext('2d'), cache = {};
  function parse(str) {
    if (cache[str] !== undefined) return cache[str];
    cv.fillStyle = '#010203'; cv.fillStyle = str; var a = cv.fillStyle;
    cv.fillStyle = '#030201'; cv.fillStyle = str; var b = cv.fillStyle;
    var out = null;
    if (a === b) {
      var m;
      if ((m = /^#([0-9a-f]{6})$/i.exec(a))) out = [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 1];
      else if ((m = /^rgba?\(([^)]+)\)$/.exec(a))) { var p = m[1].split(/\s*,\s*/).map(Number); out = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; }
    }
    return (cache[str] = out);
  }
  function toHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
    return [h, s, l];
  }
  function fromHsl(h, s, l) {
    function f(n) { var k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }
    return [f(0), f(8), f(4)];
  }
  function out(rgb, a) { return a >= 1 ? 'rgb(' + rgb.join(',') + ')' : 'rgba(' + rgb.join(',') + ',' + a + ')'; }
  function mapColor(str, role) {
    var c = parse(str); if (!c || c[3] === 0) return str;
    var hsl = toHsl(c[0], c[1], c[2]), h = hsl[0], s = hsl[1], l = hsl[2], L = l;
    var vivid = s > .35 && l > .18 && l < .72;
    if (role === 'bg') {
      if (vivid) L = l * .92;                                   // coloured buttons, badges: keep
      else if (l >= .5) { L = .1 + (1 - l) * .8; s = Math.min(s, .45); }   // white / light fills → dark
      else return str;                                          // already dark: keep
    } else if (role === 'border') {
      if (l >= .5 && !vivid) { L = .2 + (1 - l) * .75; s = Math.min(s, .3); } else return str;
    } else {                                                    // text
      if (l < .5) L = s > .35 ? .66 + (.5 - l) * .25 : .92 - l * .55;   // dark text → light, coloured text → lighter tint
      else return str;
    }
    return out(fromHsl(h, s, Math.max(0, Math.min(1, L))), c[3]);
  }
  var COL_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|\b(?:white|black|whitesmoke|ghostwhite|aliceblue|snow|ivory|gainsboro|lightgray|lightgrey|silver|gray|grey|darkgray|darkgrey|dimgray|dimgrey)\b/gi;
  function mapValue(v, role) { return v.indexOf('url(') >= 0 && role === 'bg' && !/gradient/.test(v) ? v.replace(COL_RE, function (m) { return mapColor(m, role); }) : v.replace(COL_RE, function (m) { return mapColor(m, role); }); }
  function roleOf(prop) {
    if (/^background|^fill$/.test(prop)) return 'bg';
    if (/^border|^outline|^column-rule/.test(prop)) return 'border';
    if (/^color$|^caret-color|^text-decoration-color|^stroke$|^-webkit-text-fill-color|^accent-color/.test(prop)) return 'fg';
    return null;
  }
  function varRole(name, v) {
    var c = parse(v.trim()); if (!c) return null;
    var hsl = toHsl(c[0], c[1], c[2]);
    if (/line|border|rule|div/i.test(name)) return 'border';
    if (/ink|text|fg|mut|mute|faint|grey|gray/i.test(name) && hsl[2] < .6) return 'fg';
    if (hsl[2] >= .6) return 'bg';
    if (hsl[1] > .35) return /ink/i.test(name) ? 'fg' : null;    // brand colours: keep (brand-ink text → lighter)
    return null;
  }

  /* ---------- 3. dark style sheet built from the app's own styles ---------- */
  function ruleCss(rule) {
    var st = rule.style, parts = [];
    for (var i = 0; i < st.length; i++) {
      var p = st[i], v = st.getPropertyValue(p); if (!v) continue;
      if (v.indexOf('var(') >= 0) {                              // text coloured with a brand variable: lighten it for dark backgrounds
        var mv = /^\s*var\((--[\w-]+)\s*(?:,[^)]*)?\)\s*$/.exec(v);
        if (mv && roleOf(p) === 'fg') { var lt = varText(v); if (lt) parts.push(p + ':' + lt + (st.getPropertyPriority(p) ? '!important' : '')); }
        continue;
      }
      if (p.indexOf('--') === 0) { var vr = varRole(p, v); if (vr) { var nv = mapColor(v.trim(), vr); if (nv !== v.trim()) parts.push(p + ':' + nv); } continue; }
      var role = roleOf(p); if (!role) continue;
      var n = mapValue(v, role); if (n !== v) parts.push(p + ':' + n + (st.getPropertyPriority(p) ? '!important' : ''));
    }
    return parts.length ? scope(rule.selectorText) + '{' + parts.join(';') + '}' : '';
  }
  /* every dark rule is scoped to html.mair-dark, so it wins over the app's own light rule wherever that sits in the page */
  function splitSel(sel) { var out = [], depth = 0, cur = ''; for (var i = 0; i < sel.length; i++) { var ch = sel[i];
      if (ch === '(' || ch === '[') depth++; else if (ch === ')' || ch === ']') depth--;
      if (ch === ',' && !depth) { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out; }
  function scope(sel) {
    return splitSel(sel).map(function (x) { x = x.trim();
      if (/^:root\b/.test(x)) return 'html.mair-dark' + x.slice(5);
      if (/^html\b/.test(x)) return 'html.mair-dark' + x.slice(4);
      return 'html.mair-dark ' + x; }).join(',');
  }
  function walk(rules, acc) {
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (r.type === 1) { var c = ruleCss(r); if (c) acc.push(c); }
      else if (r.type === 4 || r.type === 12) { var inner = []; walk(r.cssRules, inner); if (inner.length) acc.push('@' + (r.type === 4 ? 'media ' + r.conditionText : 'supports ' + r.conditionText) + '{' + inner.join('') + '}'); }
    }
  }
  var rootVars = {};
  function varText(v) {                                       // color:var(--brand) → a lighter brand colour, when the brand colour is dark
    var mv = /^\s*var\((--[\w-]+)\s*(?:,[^)]*)?\)\s*$/.exec(v); if (!mv) return null;
    var rv = (rootVars[mv[1]] || '').trim(), c0 = parse(rv); if (!c0) return null;
    var hh = toHsl(c0[0], c0[1], c0[2]); return hh[1] > .35 && hh[2] < .5 ? mapColor(rv, 'fg') : null;
  }
  function buildDark() {
    var acc = [], cs = getComputedStyle(root);
    for (var k = 0; k < cs.length; k++) if (cs[k].indexOf('--') === 0) rootVars[cs[k]] = cs.getPropertyValue(cs[k]);
    for (var i = 0; i < doc.styleSheets.length; i++) {
      var sh = doc.styleSheets[i]; if (sh.ownerNode && sh.ownerNode.id && sh.ownerNode.id.indexOf('mair-') === 0) continue;
      try { walk(sh.cssRules, acc); } catch (e) { /* other site's font sheet: not readable, nothing to change */ }
    }
    return 'html.mair-dark{color-scheme:dark}html.mair-dark body{background-color:#0f1720}' + acc.join('') +
      'html.mair-dark img:not([src$=".svg"]){filter:brightness(.92)}html.mair-dark ::selection{background:#1A4A63}';
  }

  /* ---------- 4. colours written straight onto elements (style="…") ---------- */
  var orig = new WeakMap(), writing = false, mo = null;
  function fixEl(el) {
    var st = el.style; if (!st || !st.length) return;
    var rec = orig.get(el) || {}, changed = false;
    for (var i = 0; i < st.length; i++) {
      var p = st[i], role = roleOf(p); if (!role) continue;
      var v = st.getPropertyValue(p); if (!v) continue;
      if (rec[p] && same(p, v, rec[p].mine)) continue;         // already ours
      var n = v.indexOf('var(') >= 0 ? (role === 'fg' ? varText(v) : v) : mapValue(v, role); if (!n || n === v) continue;
      rec[p] = { was: v, mine: n, pr: st.getPropertyPriority(p) }; changed = true;
      writing = true; st.setProperty(p, n, rec[p].pr); writing = false;
    }
    if (changed) orig.set(el, rec);
  }
  function fixTree(node) {
    if (node.nodeType !== 1) return;
    if (node.hasAttribute('style')) fixEl(node);
    var list = node.querySelectorAll('[style]'); for (var i = 0; i < list.length; i++) fixEl(list[i]);
  }
  var tmpEl = doc.createElement('i');
  function same(p, a, b) { if (a === b) return true; try { tmpEl.style.cssText = ''; tmpEl.style.setProperty(p, a); var x = tmpEl.style.getPropertyValue(p); tmpEl.style.cssText = ''; tmpEl.style.setProperty(p, b); return x === tmpEl.style.getPropertyValue(p); } catch (e) { return false; } }
  function undoTree() {
    var list = doc.querySelectorAll('[style]');
    for (var i = 0; i < list.length; i++) { var el = list[i], rec = orig.get(el); if (!rec) continue;
      for (var p in rec) if (same(p, el.style.getPropertyValue(p), rec[p].mine)) el.style.setProperty(p, rec[p].was, rec[p].pr);
      orig.delete(el); }
  }

  /* ---------- 5. apply ---------- */
  function sheet(id) { var s = doc.getElementById(id); if (!s) { s = doc.createElement('style'); s.id = id; (doc.head || root).appendChild(s); } return s; }
  var darkBuilt = false;
  function apply() {
    var dark = wantDark();
    sheet('mair-base').textContent = BASE;
    root.classList.add('mair-switch');
    root.classList.toggle('mair-dark', dark);
    root.setAttribute('data-mair-theme', dark ? 'dark' : 'light');
    var force = sheet('mair-scheme');
    if (NATIVE_DARK) { force.textContent = ':root{color-scheme:' + (dark ? 'dark' : 'light') + '!important}'; unswitch(); return markStatus(); }
    force.textContent = '';
    if (dark) {
      if (!darkBuilt) { sheet('mair-dark').textContent = buildDark(); darkBuilt = true; }
      sheet('mair-dark').disabled = false; fixTree(doc.body || root);
    } else {
      var d = doc.getElementById('mair-dark'); if (d) d.disabled = true; undoTree();
    }
    unswitch();
    markStatus();
  }
  function unswitch() { void root.offsetWidth; requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('mair-switch'); }); }); }
  function rebuild() { darkBuilt = false; apply(); }
  function start() {
    apply();
    mo = new MutationObserver(function (ms) {
      if (writing) return;
      var dark = root.classList.contains('mair-dark') && !NATIVE_DARK;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (dark) { if (m.type === 'attributes') fixEl(m.target); else for (var j = 0; j < m.addedNodes.length; j++) fixTree(m.addedNodes[j]); }
      }
      markStatus();
    });
    mo.observe(doc.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['style'] });
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { if (pref() === 'auto') apply(); });
  /* Ctrl+K inside an app opens the website's quick search */
  doc.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (e.key === 'k' || e.key === 'K')) {
      try { if (window.parent !== window && window.parent.__mairPalette) { e.preventDefault(); window.parent.__mairPalette(); } } catch (x) {}
    }
  }, true);
  window.__mairTheme = { apply: apply, rebuild: rebuild, pref: pref, set: function (v) { try { localStorage.setItem(KEY, v); } catch (e) {} apply(); }, isDark: wantDark, mapColor: mapColor };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', start); else start();
})();
