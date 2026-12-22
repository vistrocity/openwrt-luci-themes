// docs/redact/index.html: the bookmarklet, built from tools/redact/redact.js. Called by tools/build-site.js.
const fs = require('fs'), path = require('path');
module.exports = function redactPage(ROOT) {
  const src = fs.readFileSync(path.join(ROOT, 'tools/redact/redact.js'), 'utf8');
  const code = src.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').map(l => l.trim()).filter(Boolean).join('\n');
  const href = 'javascript:' + encodeURIComponent(code);
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  fs.mkdirSync(path.join(ROOT, 'docs/redact'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'docs/redact/index.html'), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Redacted screenshots · LuCI themes</title>
<meta name="description" content="Hide IP addresses, MAC addresses, names and Wi-Fi names on a LuCI page before you share a screenshot.">
<link rel="stylesheet" href="../assets/site.css">
<script>try{var m=localStorage.getItem('owt-mode');if(m==='light'||m==='dark')document.documentElement.setAttribute('data-mode',m)}catch(e){}</script>
</head>
<body>
<header class="top"><a class="mark" href="../index.html"><span class="dot"></span>luci-themes</a><nav aria-label="Main"><a href="../index.html#themes">All themes</a></nav></header>
<main class="theme">
  <h1>Redacted screenshots</h1>
  <p class="lede">Hide private details on a LuCI page before you share a picture of it.</p>
  <p>Drag this button to your bookmarks bar: <a class="btn primary" id="bm" href="${href}">Redact LuCI page</a></p>
  <p>Or copy it and paste it as the address of a new bookmark: <button class="btn small" type="button" id="copy">Copy bookmark</button></p>
  <h2>Use</h2>
  <ol><li>Open the LuCI page you want to show.</li><li>Click the bookmark.</li><li>Take the screenshot.</li><li>Reload the page. Do this before changing any setting.</li></ol>
  <h2>What it hides</h2>
  <p>IP and MAC addresses, host names, the router's name, model and processor, Wi-Fi network names, user names, and the contents of text fields.</p>
  <p><b>Check every picture before you share it.</b> Names typed in unusual places, such as log lines, diagnostics output or third-party app pages, can be missed. Text drawn inside graphs is not covered.</p>
  <h2>What it does to your router</h2>
  <p>Nothing. It runs in your browser tab, sends nothing, stores nothing and leaves form values as they were. A bookmark like this runs with your admin session, so read it first:</p>
  <details><summary>The code</summary><pre style="overflow:auto">${esc(src)}</pre></details>
</main>
<script>
document.getElementById('bm').addEventListener('click', function (e) { e.preventDefault(); alert('Drag this button to your bookmarks bar, then click it on a LuCI page.'); });
document.getElementById('copy').addEventListener('click', function () {
  var b = this, v = document.getElementById('bm').getAttribute('href');
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(function () { b.textContent = 'Copied'; }, function () { prompt('Copy this', v); }); else prompt('Copy this', v);
});
</script>
</body>
</html>
`);
};
