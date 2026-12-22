#!/bin/sh
# Security audit for theme files: a theme's JavaScript and templates run in the browser with the
# logged-in admin's rights, so they must stay boring. Fails on network calls, dynamic code, storage,
# external URLs, unexpected script tags, downloads in per-theme shell scripts, unexpected file types,
# router data access outside the shared read-only helper, and server-side template code beyond a short list.
#
#   tools/audit-theme.sh <slug> [slug...]      or:  tools/audit-theme.sh --all
# This is a pattern scan, not a formal review. Run by tools/check-theme.sh for every theme.
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
if [ "${1:-}" = "--all" ]; then set -- $(ls "$ROOT/themes" | sed 's/^luci-theme-//'); fi
[ $# -ge 1 ] || { sed -n '2,8p' "$0"; exit 1; }
RC=0
for t in "$@"; do
	d="$ROOT/themes/luci-theme-$t"
	[ -d "$d" ] || { echo "audit $t: missing folder"; RC=1; continue; }
	OWT_ROOT="$ROOT" python3 - "$d" "$t" <<'PY' || RC=1
import os, re, sys
d, t = sys.argv[1], sys.argv[2]
problems = []

JS_BAD = [
    (r'\bfetch\s*\(', 'fetch()'), (r'XMLHttpRequest', 'XMLHttpRequest'), (r'\beval\s*\(', 'eval()'),
    (r'new\s+Function\b', 'new Function'), (r'\bWebSocket\b', 'WebSocket'), (r'sendBeacon', 'sendBeacon'),
    (r'document\.cookie', 'document.cookie'), (r'\b(localStorage|sessionStorage|indexedDB)\b', 'browser storage'),
    (r'\bimportScripts\b|\bimport\s*\(', 'dynamic import'), (r'document\.write', 'document.write'),
    (r'\bnavigator\.(clipboard|geolocation|sendBeacon)', 'navigator API'), (r'\.src\s*=\s*[\'"]?https?:', 'script/img src set to a URL'),
]
HTML_BAD = [(r'<iframe', '<iframe>'), (r'<object|<embed', '<object>/<embed>'), (r'<form[^>]+action\s*=\s*["\']?https?:', 'form posting to a URL'),
            (r'<(link|img|source|video|audio)[^>]+(src|href)\s*=\s*["\']?(https?:)?//', 'external resource')]
CSS_BAD = [(r'@import', '@import'), (r'url\(\s*["\']?(https?:)?//', 'external url()'), (r'expression\s*\(', 'expression()'), (r'behavior\s*:', 'behavior:')]
SH_BAD = [(r'\b(wget|curl|nc|ncat|telnet|ssh|scp|ftp|tftp)\b', 'network tool'), (r'\beval\b', 'eval'), (r'\|\s*(ba)?sh\b', 'pipe to shell'),
          (r'base64\s+(-d|--decode)', 'base64 decode'), (r'\b(opkg|apk)\s+(install|add)\b', 'package install')]
ALLOWED_URL = re.compile(r'^https?://(www\.w3\.org|www\.apache\.org/licenses)')
# the stock LuCI script tags every theme carries (see luci-theme-bootstrap's header.ut / sysauth.ut)
SCRIPT_SRC_OK = [r"\{\{\s*asset\.src\s*\}\}", r"\{\{\s*resource\s*\}\}/cbi\.js", r"\{\{\s*dispatcher\.build_url\('admin/translations',\s*dispatcher\.lang\)\s*\}\}",
                 r"\{\{\s*resource\s*\}\}/[A-Za-z0-9_./-]+\.js"]
OK_EXT = {'.css', '.js', '.ut', '.svg', '.png', '.md', '.sh'}
OK_NAMES = {'Makefile', 'install.sh'}

def scan(path, rules, text, label):
    for rx, name in rules:
        if re.search(rx, text, re.I):
            problems.append('%s: %s' % (os.path.relpath(path, d), name))

for root, _, files in os.walk(d):
    for fn in files:
        p = os.path.join(root, fn); rel = os.path.relpath(p, d); ext = os.path.splitext(fn)[1]
        in_uci = '/etc/uci-defaults/' in p
        if ext not in OK_EXT and fn not in OK_NAMES and not in_uci:
            problems.append('unexpected file type: ' + rel); continue
        if ext == '.png': continue
        text = open(p, encoding='utf-8', errors='replace').read()
        if ext == '.js': scan(p, JS_BAD, text, 'js')
        if ext == '.ut':
            scan(p, HTML_BAD, text, 'html')
            for m in re.finditer(r'<script[^>]*>(.*?)</script>', text, re.S): scan(p, JS_BAD, m.group(1), 'inline js')
            for m in re.finditer(r'<script\b[^>]*\bsrc\s*=\s*"([^"]*)"', text):
                if not any(re.fullmatch(rx, m.group(1).strip()) for rx in SCRIPT_SRC_OK):
                    problems.append('%s: unexpected <script src="%s">' % (rel, m.group(1)))
        if ext == '.css': scan(p, CSS_BAD, text, 'css')
        if ext == '.sh' or in_uci or fn in OK_NAMES:
            scan(p, SH_BAD, '\n'.join(l for l in text.split('\n') if not l.lstrip().startswith('#')), 'sh')  # comments are not code
        if ext in ('.js', '.ut', '.css', '.sh') or in_uci or fn == 'Makefile':
            for u in re.findall(r'https?://[^\s"\'<>)]+', text):
                if ALLOWED_URL.match(u): continue
                if fn in ('README.md',): continue
                if fn == 'Makefile' and 'github.com/vistrocity' in u: continue
                if 'raw.githubusercontent.com/vistrocity/openwrt-luci-themes' in u: continue
                if 'github.com/openwrt/luci' in u or 'openwrt.org' in u: continue
                problems.append('%s: external URL %s' % (rel, u[:80]))
# ---- router data (rules for the JS tiers; see tools/BATCH_WORKFLOW.md) ----
TOOLS = os.path.join(os.environ['OWT_ROOT'], 'tools', 'lib')
res = os.path.join(d, 'htdocs', 'luci-static', 'resources')
helper = os.path.join(res, t, 'owt-live.js')
is_live = os.path.isfile(helper)

def read(path):
    return open(path, encoding='utf-8', errors='replace').read()

if is_live:
    canon = read(os.path.join(TOOLS, 'owt-live.js'))
    if read(helper) != canon:
        problems.append('owt-live.js differs from tools/lib/owt-live.js (copy it, never edit it in a theme)')
    allowed = set()
    for line in read(os.path.join(TOOLS, 'live-allowlist.txt')).split('\n'):
        if line.strip() and not line.startswith('#'):
            allowed.add(tuple(line.split()))
    declared = set(re.findall(r"rpc\.declare\(\{\s*object:\s*'([^']+)',\s*method:\s*'([^']+)'", canon))
    if declared != allowed or len(re.findall(r'rpc\.declare', canon)) != len(allowed):
        problems.append('tools/lib/owt-live.js does not match tools/lib/live-allowlist.txt')
    if 'owt-live.js' not in read(os.path.join(d, 'install.sh')):
        problems.append('install.sh does not copy owt-live.js to the router')

# everything a theme's script could use to reach the router by itself
ROUTER = [(r'\brpc\b', 'rpc (only tools/lib/owt-live.js may call the router)'), (r'\bubus\b', 'ubus'),
          (r'\bL\s*\[', 'computed L[...] access'), (r'\bL\.(Request|Poll|rpc|uci|fs|network)\b', 'direct LuCI data access')]
# Strings from the network must never be parsed as HTML. LuCI's E() and dom helpers do that with plain strings.
MARKUP = [(r'\b(innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|DOMParser|srcdoc)\b', 'HTML parsing of strings'),
          (r'(?<![\w.])E\s*\(', 'E() (treats a string child as HTML)'), (r'\bdom\.', 'LuCI dom helpers')]
BASE_MODULES = {'baseclass', 'ui', 'view'}

def check_js(label, code, stock):
    for rx, name in ROUTER + ([] if stock or not is_live else MARKUP):
        if re.search(rx, code):
            problems.append('%s: %s' % (label, name))
    modules = re.findall(r"""['"]require\s+([\w.\-]+)""", code) + re.findall(r"""L\.require\(\s*['"]([\w.\-]+)['"]""", code)
    for mod in modules:
        if mod in BASE_MODULES or mod == 'menu-' + t or mod == t + '.sysauth':
            continue
        if is_live and not stock and mod.startswith(t + '.'):
            continue
        problems.append('%s: requires module "%s"' % (label, mod))
    if re.search(r'L\.require\(\s*[^\'")\s]', code):
        problems.append('%s: L.require() with a computed name' % label)

for root, _, files in os.walk(res):
    for fn in files:
        p = os.path.join(root, fn)
        if not fn.endswith('.js') or p == helper:
            continue
        rel = os.path.relpath(p, res)
        check_js(rel, read(p), rel in ('menu-%s.js' % t, 'view/%s/sysauth.js' % t))

# templates run on the router as root, so their server-side code gets an allow-list
tdir = os.path.join(d, 'ucode', 'template', 'themes', t)
for fn in sorted(os.listdir(tdir)) if os.path.isdir(tdir) else []:
    if not fn.endswith('.ut'):
        continue
    text = read(os.path.join(tdir, fn))
    for m in re.finditer(r'<script[^>]*>(.*?)</script>', text, re.S):
        check_js(fn + ' inline', m.group(1), False)
    markup = re.sub(r'<script[^>]*>.*?</script>', '', text, flags=re.S)
    code = '\n'.join(re.findall(r'\{%(.*?)%\}', markup, re.S) + re.findall(r'\{\{(.*?)\}\}', markup, re.S))
    code = re.sub(r"ubus\.call\(\s*'system'\s*,\s*'board'\s*\)", '', code)
    code = re.sub(r"import\s*\{\s*getuid\s*,\s*getspnam\s*\}\s*from\s*'luci\.core'\s*;", '', code)
    code = re.sub(r"include\(\s*'(header|footer)'\s*,\s*\{\s*blank_page:\s*true\s*\}\s*\)", '', code)
    code = re.sub(r"include\(\s*'(header|footer)'\s*\)", '', code)
    for rx, name in [(r'\bubus\b', 'ubus call other than system board'), (r'\bimport\b', 'import'),
                     (r'\b(require|include|render|loadfile|loadstring|system|exec|popen|call)\s*\(', 'server-side code loading or execution'),
                     (r'\bfs\b', 'filesystem access')]:
        for hit in re.finditer(rx, code):
            if hit.group(0).startswith('require') and re.match(r"require\(\s*'ui'\s*\)", code[hit.start():]):
                continue
            problems.append('%s: %s' % (fn, name))
print('audit %s: %s' % (t, 'OK' if not problems else 'FAIL'))
for x in sorted(set(problems)): print('  ' + x)
sys.exit(1 if problems else 0)
PY
done
exit $RC
