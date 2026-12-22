(function () {
  'use strict';
  var T = window.THEMES || [], VIBES = window.VIBES || [];
  var RAW = 'https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh';
  var REPO = 'https://github.com/vistrocity/openwrt-luci-themes';
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var by = {}; T.forEach(function (t) { by[t.slug] = t; });
  var newest = T.reduce(function (m, t) { return t.date > m ? t.date : m; }, '');

  /* ---------- small helpers ---------- */
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function flag(slug) { return by[slug] && by[slug].js === 'live' ? ' --js' : ''; }
  function one(slug) { return 'wget -qO- ' + RAW + ' | sh -s ' + slug + flag(slug); }
  function many(list) { var f = list.some(function (s) { return flag(s); }) ? ' --js' : ''; return list.length === 1 ? one(list[0]) : 'for t in ' + list.join(' ') + '; do wget -qO- ' + RAW + ' | sh -s "$t"' + f + '; done'; }
  function copy(text, btn, label) {
    function done() { if (!btn) return; var o = label || btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = o; }, 1500); }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(done, fallback); } else fallback();
    function fallback() { var a = el('textarea'); a.value = text; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); done(); } catch (e) {} a.remove(); }
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function fitFrame(frame, box, w, h) {
    var bw = box.clientWidth, bh = box.clientHeight, s = Math.min(1, bw / w);
    frame.style.width = w + 'px'; frame.style.height = (h || bh / s) + 'px';
    frame.style.transform = 'scale(' + s + ')';
    if (!h) frame.style.marginLeft = '0';
  }

  /* ---------- light / dark page ---------- */
  var root = document.documentElement, saved = store('owt-mode');
  if (saved === 'light' || saved === 'dark') root.setAttribute('data-mode', saved);
  function effMode() { return root.getAttribute('data-mode') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); }
  function modeIco() { $('mode-ico').textContent = effMode() === 'dark' ? '☀' : '☾'; }
  $('mode').addEventListener('click', function () { var nx = effMode() === 'dark' ? 'light' : 'dark'; root.setAttribute('data-mode', nx); store('owt-mode', nx); modeIco(); });
  modeIco();

  /* ---------- shortlist ---------- */
  var list = []; try { list = JSON.parse(store('owt-list') || '[]').filter(function (s) { return by[s]; }); } catch (e) { list = []; }
  function inList(s) { return list.indexOf(s) >= 0; }
  function toggle(s) { var i = list.indexOf(s); if (i >= 0) list.splice(i, 1); else list.push(s); store('owt-list', JSON.stringify(list)); syncList(); }
  function syncList() {
    document.querySelectorAll('.star[data-s]').forEach(function (b) { var on = inList(b.dataset.s); b.setAttribute('aria-pressed', on); b.textContent = on ? '★' : '☆'; b.setAttribute('aria-label', (on ? 'Remove ' : 'Add ') + by[b.dataset.s].name + (on ? ' from' : ' to') + ' shortlist'); });
    var tray = $('tray'); tray.hidden = !list.length;
    if (list.length) { $('tray-n').textContent = list.length; $('tray-names').textContent = list.map(function (s) { return by[s].name; }).join(', '); $('tray-cmd').innerHTML = '<code>' + esc(many(list)) + '</code>'; }
    if (cur) { var on = inList(cur); $('v-star').setAttribute('aria-pressed', on); $('v-star').textContent = (on ? '★ In shortlist' : '☆ Shortlist'); }
  }
  $('tray-copy').addEventListener('click', function () { copy(many(list), this); });
  $('tray-clear').addEventListener('click', function () { list = []; store('owt-list', '[]'); syncList(); });

  /* ---------- gallery ---------- */
  var F = { mode: '', vibe: '', js: '', q: '' }, sortMode = 'new', order = shuffle(T.map(function (t) { return t.slug; }));
  function chips(host, items, key) {
    items.forEach(function (it) {
      var b = el('button', 'chip', esc(it[1])); b.type = 'button'; b.setAttribute('aria-pressed', it[0] === F[key]); b.dataset.v = it[0];
      b.addEventListener('click', function () { F[key] = it[0]; host.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.v === F[key]); }); render(); });
      host.appendChild(b);
    });
  }
  chips($('chips-mode'), [['', 'All']].concat(['Light', 'Dark', 'Auto'].map(function (m) { return [m, m]; })), 'mode');
  chips($('chips-vibe'), [['', 'Every style']].concat(VIBES.map(function (v) { return [v, v]; })), 'vibe');
  chips($('chips-js'), [['', 'Any scripts'], ['none', 'No JS'], ['js', 'With JS']], 'js');
  $('q').addEventListener('input', function () { F.q = this.value.trim().toLowerCase(); render(); });
  $('sort').addEventListener('change', function () { sortMode = this.value; if (sortMode === 'rand') order = shuffle(order); render(); });
  $('reset').addEventListener('click', function () { F = { mode: '', vibe: '', js: '', q: '' }; $('q').value = ''; document.querySelectorAll('.chips .chip').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.v === ''); }); render(); });

  var shown = [];
  function visible() {
    var toks = F.q ? F.q.split(/\s+/) : [];
    var a = T.filter(function (t) {
      if (F.mode && t.mode !== F.mode) return false;
      if (F.vibe && t.vibe !== F.vibe) return false;
      if (F.js === 'none' && t.js !== 'none') return false;
      if (F.js === 'js' && t.js === 'none') return false;
      var hay = (t.name + ' ' + t.slug + ' ' + t.blurb + ' ' + t.mode + ' ' + t.vibe + (t.sidebar ? ' sidebar menu' : '') + (t.js !== 'none' ? ' js javascript script' : '')).toLowerCase();
      return toks.every(function (k) { return hay.indexOf(k) >= 0; });
    });
    if (sortMode === 'az') a.sort(function (x, y) { return x.name.localeCompare(y.name); });
    else if (sortMode === 'rand') a.sort(function (x, y) { return order.indexOf(x.slug) - order.indexOf(y.slug); });
    else a.sort(function (x, y) { return y.date === x.date ? T.indexOf(x) - T.indexOf(y) : (y.date > x.date ? 1 : -1); });
    return a;
  }
  function jsBadge(t) { return t.js === 'none' ? '' : '<span class="badge js" title="' + esc(t.jsNote) + '">' + (t.js === 'live' ? 'JS · live' : 'JS') + '</span>'; }
  function card(t) {
    var li = el('li', 'card');
    var open = el('button', 'open'); open.type = 'button'; open.setAttribute('aria-label', 'Open live preview of ' + t.name);
    open.innerHTML = '<span class="shot"><img src="screenshots/' + t.slug + '-overview.jpg" alt="' + esc(t.name) + ' theme, overview page" width="1280" height="760" loading="lazy">' +
      '<img class="b" src="screenshots/' + t.slug + '-settings.jpg" alt="" width="1280" height="760" loading="lazy"></span>' +
      '<span class="meta"><h3>' + esc(t.name) + (t.date === newest ? ' <span class="badge new">New</span>' : '') + '</h3><p>' + esc(t.blurb) + '</p>' +
      '<span class="tags"><span class="badge">' + esc(t.mode) + '</span><span class="badge alt">' + esc(t.vibe) + '</span>' + (t.sidebar ? '<span class="badge alt">Sidebar</span>' : '') + jsBadge(t) + '</span></span>';
    open.addEventListener('click', function () { openViewer(t.slug); });
    var st = el('button', 'star', '☆'); st.type = 'button'; st.dataset.s = t.slug;
    st.addEventListener('click', function (e) { e.stopPropagation(); toggle(t.slug); });
    var more = el('a', 'more', 'Details'); more.href = 'themes/' + t.slug + '/index.html'; more.setAttribute('aria-label', t.name + ' theme page');
    li.appendChild(open); li.appendChild(st); li.appendChild(more); return li;
  }
  function render() {
    shown = visible(); var g = $('grid'); g.innerHTML = '';
    var f = document.createDocumentFragment(); shown.forEach(function (t) { f.appendChild(card(t)); }); g.appendChild(f);
    $('empty').hidden = shown.length > 0;
    $('result').textContent = shown.length === T.length ? 'Showing all ' + T.length + ' themes' : 'Showing ' + shown.length + ' of ' + T.length + ' themes';
    syncList();
  }

  /* ---------- install builder ---------- */
  var pick = $('pick');
  T.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (t) { var o = el('option', '', esc(t.name)); o.value = t.slug; pick.appendChild(o); });
  function setCmd() { $('cmd').textContent = one(pick.value); }
  pick.addEventListener('change', setCmd);
  $('copy').addEventListener('click', function () { copy(one(pick.value), this); });
  $('count').textContent = T.length;

  /* ---------- viewer ---------- */
  var dlg = $('viewer'), vf = $('v-frame'), stage = $('v-stage'), cur = '', vPage = 'overview', vW = 1280;
  function loadViewer() {
    var t = by[cur]; if (!t) return;
    $('v-title').textContent = t.name; $('v-mode').textContent = t.mode; $('v-vibe').textContent = t.vibe; $('v-blurb').textContent = t.blurb;
    $('v-cmd').textContent = one(t.slug);
    var vj = $('v-js'); vj.hidden = t.js === 'none';
    if (t.js !== 'none') vj.innerHTML = '<span class="badge js">' + (t.js === 'live' ? 'JS · live' : 'JS') + '</span> ' + esc(t.jsNote) + (t.js === 'live' ? ' Reads live router data (read-only) and needs <code>--js</code> to install.' : ' Audited: no network, storage or eval.'); $('v-more').href = 'themes/' + t.slug + '/index.html'; $('v-src').href = REPO + '/tree/main/themes/luci-theme-' + t.slug; $('v-src').textContent = 'View source';
    vf.src = 'preview/' + t.slug + '/' + vPage + '.html'; fitViewer(); syncList();
  }
  function fitViewer() { fitFrame(vf, stage, vW); }
  function openViewer(slug) {
    cur = slug; if (!dlg.open) { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); } }
    if (location.hash !== '#' + slug) history.replaceState(null, '', '#' + slug);
    loadViewer();
  }
  function step(d) {
    var list2 = shown.length ? shown : visible(), i = list2.findIndex(function (t) { return t.slug === cur; });
    if (i < 0) i = 0; openViewer(list2[(i + d + list2.length) % list2.length].slug);
  }
  $('v-prev').addEventListener('click', function () { step(-1); });
  $('v-next').addEventListener('click', function () { step(1); });
  $('v-close').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('close', function () { history.replaceState(null, '', location.pathname + location.search + '#themes'); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function (e) {
    if (e.target.closest && e.target.closest('input,select,textarea')) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); } else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  function seg(host, attr, cb) {
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      host.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); cb(b.dataset[attr]);
    });
  }
  seg($('v-page'), 'v', function (v) { vPage = v; loadViewer(); });
  seg($('v-dev'), 'w', function (w) { vW = +w; fitViewer(); });
  $('v-copy').addEventListener('click', function () { copy(one(cur), this); });
  $('v-star').addEventListener('click', function () { toggle(cur); });
  if (window.ResizeObserver) new ResizeObserver(function () { if (dlg.open) fitViewer(); }).observe(stage); else addEventListener('resize', function () { if (dlg.open) fitViewer(); });
  window.addEventListener('hashchange', function () { var s = location.hash.slice(1); if (by[s]) openViewer(s); });

  /* ---------- hero: cycling live preview ---------- */
  var hf = $('hero-frame'), hs = $('hero-screen'), hOrder = shuffle(T.map(function (t) { return t.slug; })), hi = 0, playing = !reduce, timer = null;
  function heroFit() { var s = hs.clientWidth / 1000; hf.style.transform = 'scale(' + s + ')'; }
  function heroShow(i, instant) {
    hi = (i + hOrder.length) % hOrder.length; var t = by[hOrder[hi]]; $('hero-name').textContent = t.name + '  ·  ' + t.mode; $('hero-url').textContent = 'router.lan/cgi-bin/luci/admin/status/overview';
    var go = function () { hf.src = 'preview/' + t.slug + '/overview.html'; hf.onload = function () { hf.classList.remove('off'); }; };
    if (instant || reduce) go(); else { hf.classList.add('off'); setTimeout(go, 300); }
  }
  function schedule() { clearInterval(timer); if (playing) timer = setInterval(function () { if (!document.hidden) heroShow(hi + 1); }, 5200); }
  function setPlay(p) { playing = p; var b = $('hero-play'); b.textContent = p ? '❚❚' : '▶'; b.setAttribute('aria-pressed', !p); b.setAttribute('aria-label', p ? 'Pause cycling' : 'Resume cycling'); schedule(); }
  $('hero-next').addEventListener('click', function () { heroShow(hi + 1); schedule(); });
  $('hero-prev').addEventListener('click', function () { heroShow(hi - 1); schedule(); });
  $('hero-play').addEventListener('click', function () { setPlay(!playing); });
  $('hero-name').addEventListener('click', function () { openViewer(hOrder[hi]); });
  $('surprise').addEventListener('click', function () { openViewer(T[Math.floor(Math.random() * T.length)].slug); });
  addEventListener('resize', heroFit); heroFit(); heroShow(0, true); setPlay(playing);

  /* ---------- next-drop line ---------- */
  function drop() {
    var now = new Date(), t = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 2, 43));  /* Friday ~08:13 IST */
    t.setUTCDate(t.getUTCDate() + ((5 - t.getUTCDay() + 7) % 7)); if (t <= now) t.setUTCDate(t.getUTCDate() + 7);
    var m = Math.round((t - now) / 60000), d = Math.floor(m / 1440), h = Math.floor(m % 1440 / 60);
    var latest = T.filter(function (x) { return x.date === newest; }).map(function (x) { return x.name; });
    var when = new Date(newest + 'T12:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
    $('drop').innerHTML = 'Latest drop <b>' + esc(when) + '</b>: ' + esc(latest.join(', ')) + '. Next drop in about <b>' + (d ? d + 'd ' : '') + h + 'h</b> (Friday).';
  }
  drop(); setInterval(drop, 60000);

  /* ---------- go ---------- */
  render(); setCmd();
  if (by[location.hash.slice(1)]) openViewer(location.hash.slice(1));
})();
