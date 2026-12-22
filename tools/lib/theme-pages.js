// One static page per theme: docs/themes/<slug>/index.html. Called by tools/build-site.js.
const fs = require('fs'), path = require('path');
const RAW = 'https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh';
const REPO = 'https://github.com/vistrocity/openwrt-luci-themes';
const SITE = 'https://vistrocity.github.io/openwrt-luci-themes';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

// design notes: the bullets (or else the first paragraph) above the first "##" of the theme's README
function notes(dir) {
  let text = '';
  try { text = fs.readFileSync(path.join(dir, 'README.md'), 'utf8'); } catch (e) { return ''; }
  const head = text.split(/^## /m)[0].split('\n').filter(l => !/^(#|!\[)/.test(l)).join('\n');
  const bullets = [];
  head.split('\n').forEach(l => {
    if (/^[-*] /.test(l)) bullets.push(l.slice(2));
    else if (/^\s+\S/.test(l) && bullets.length) bullets[bullets.length - 1] += ' ' + l.trim();
  });
  if (bullets.length) return '<ul class="notes">' + bullets.map(b => '<li>' + md(b) + '</li>').join('') + '</ul>';
  const para = head.split(/\n\s*\n/).map(p => p.replace(/\n/g, ' ').trim()).find(p => p && !/a custom theme for LuCI/i.test(p));
  return para ? '<p>' + md(para) + '</p>' : '';
}
function bytes(dir) {
  if (!fs.existsSync(dir)) return 0;
  return fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) =>
    n + (e.isDirectory() ? bytes(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
}

module.exports = function themePages(ROOT, themes) {
  const out = path.join(ROOT, 'docs', 'themes');
  const calls = fs.readFileSync(path.join(ROOT, 'tools/lib/live-allowlist.txt'), 'utf8').split('\n')
    .filter(l => l.trim() && !l.startsWith('#')).map(l => l.trim().split(/\s+/).join(' '));
  fs.rmSync(out, { recursive: true, force: true });
  themes.forEach((t, i) => {
    const dir = path.join(ROOT, 'themes', 'luci-theme-' + t.slug);
    const kb = Math.max(1, Math.round((bytes(path.join(dir, 'htdocs')) + bytes(path.join(dir, 'ucode/template'))) / 1024));
    const live = t.js === 'live', flag = live ? ' --js' : '';
    const cmd = extra => `wget -qO- ${RAW} | sh -s ${t.slug}${extra}`;
    const row = (label, c) => `<p class="cmd-label">${label}</p><div class="cmd"><code>${esc(c)}</code><button class="btn small" type="button" data-copy>Copy</button></div>`;
    const badge = t.js === 'none' ? '' : `<span class="badge js">${live ? 'JS · live' : 'JS'}</span>`;
    const prev = themes[(i - 1 + themes.length) % themes.length], next = themes[(i + 1) % themes.length];
    const scripts = t.js === 'none'
      ? '<p>No theme script of its own: CSS and templates, plus the standard LuCI menu and login scripts every theme carries.</p>'
      : live
        ? `<p>${badge} ${md(t.jsNote)} It reads live router data through your logged-in LuCI session and cannot change settings. It needs <code>--js</code> to install.</p><p>The only calls live themes may make: ${calls.map(c => '<code>' + esc(c) + '</code>').join(', ')}.</p>`
        : `<p>${badge} ${md(t.jsNote)} Audited: no network calls, storage or <code>eval</code>.</p>`;
    const shot = (page, label) => `<figure><a href="../../screenshots/${t.slug}-${page}.jpg"><img src="../../screenshots/${t.slug}-${page}.jpg" alt="${esc(t.name)} theme, ${label}" width="1280" height="760"></a><figcaption>${label} (made-up data)</figcaption></figure>`;
    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.name)} · LuCI theme for OpenWrt</title>
<meta name="description" content="${esc(t.blurb)}">
<meta property="og:title" content="${esc(t.name)} · LuCI theme for OpenWrt">
<meta property="og:description" content="${esc(t.blurb)}">
<meta property="og:image" content="${SITE}/screenshots/${t.slug}-overview.jpg">
<link rel="icon" href="../../preview/${t.slug}/logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../assets/site.css">
<script>try{var m=localStorage.getItem('owt-mode');if(m==='light'||m==='dark')document.documentElement.setAttribute('data-mode',m)}catch(e){}</script>
</head>
<body>
<header class="top">
  <a class="mark" href="../../index.html"><span class="dot"></span>luci-themes</a>
  <nav aria-label="Main"><a href="../../index.html#themes">All themes</a><a href="${REPO}" rel="noopener">GitHub</a></nav>
</header>
<main class="theme">
  <img class="theme-logo" src="../../preview/${t.slug}/logo.svg" alt="" width="56" height="56">
  <h1>${esc(t.name)}</h1>
  <p class="lede">${esc(t.blurb)}</p>
  <p class="tags"><span class="badge">${esc(t.mode)}</span><span class="badge alt">${esc(t.vibe)}</span>${t.sidebar ? '<span class="badge alt">Sidebar</span>' : ''}${badge}</p>
  <p><a class="btn primary" href="../../index.html#${t.slug}">Try the live preview</a> <a class="btn" href="${REPO}/tree/main/themes/luci-theme-${t.slug}" rel="noopener">View source</a></p>
  <div class="shots">${shot('overview', 'Status overview')}${shot('settings', 'Settings page')}</div>
  <h2>Design</h2>
  ${notes(dir) || '<p>' + esc(t.blurb) + '</p>'}
  <h2>Scripts</h2>
  ${scripts}
  <h2>Install</h2>
  <p>On the router, over SSH as root. Made for OpenWrt 25.12. About ${kb} KB of files. <a href="${REPO}/blob/main/COMPATIBILITY.md" rel="noopener">Tried routers</a> · <a href="${REPO}/issues/new?template=router-report.yml" rel="noopener">Report yours</a></p>
  ${row('Install', cmd(flag))}
  ${row('Preview the changes first (changes nothing)', cmd(' --dry-run'))}
  ${row('Remove it again', cmd(' --uninstall'))}
  <nav class="pager" aria-label="Other themes"><a href="../${prev.slug}/index.html">‹ ${esc(prev.name)}</a><a href="../../index.html#themes">All themes</a><a href="../${next.slug}/index.html">${esc(next.name)} ›</a></nav>
</main>
<footer class="foot"><p>Apache-2.0 · themes are forks of luci-theme-bootstrap · <a href="${REPO}" rel="noopener">Source on GitHub</a></p></footer>
<script>
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-copy]'); if (!b) return;
  var code = b.previousElementSibling;
  function done() { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); }
  function select() { var r = document.createRange(); r.selectNodeContents(code); var s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(code.textContent).then(done, select); else select();
});
</script>
</body>
</html>
`;
    fs.mkdirSync(path.join(out, t.slug), { recursive: true });
    fs.writeFileSync(path.join(out, t.slug, 'index.html'), html);
  });
};
