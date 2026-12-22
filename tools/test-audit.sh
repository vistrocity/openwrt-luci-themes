#!/bin/sh
# Proves the live-theme audit rules: builds a throwaway live theme from an existing one and checks that
# a well-behaved widget passes and each kind of bad code fails.   tools/test-audit.sh
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
cp -r "$ROOT/tools" "$TMP/tools"; mkdir "$TMP/themes"
FAIL=0; N=0
T="$TMP/themes/luci-theme-radar"
RES="$T/htdocs/luci-static/resources"
TPL="$T/ucode/template/themes/radar"

fresh() {
	rm -rf "$T"; cp -r "$ROOT/themes/luci-theme-radar" "$T"; mkdir -p "$RES/radar"
	cp "$ROOT/tools/lib/owt-live.js" "$RES/radar/owt-live.js"
	echo '# copies resources/radar/owt-live.js' >> "$T/install.sh"
	printf "'use strict';\n'require baseclass';\n'require radar.owt-live as live';\nreturn baseclass.extend({ __init__: function() { var el = document.getElementById('w'); live.subscribe(function(d, s) { el.textContent = s; }); } });\n" > "$RES/radar/widgets.js"
}
expect() { # <pass|fail> <description>
	N=$((N+1))
	if OUT="$(sh "$TMP/tools/audit-theme.sh" radar 2>&1)"; then got=pass; else got=fail; fi
	if [ "$got" = "$1" ]; then echo "  ok   $2"; else echo "  FAIL $2 (audit said $got)"; echo "$OUT"; FAIL=1; fi
}
bad_js() { fresh; printf '%s\n' "$2" >> "$RES/radar/widgets.js"; expect fail "$1"; }
bad_ut() { fresh; printf '%s\n' "$2" >> "$TPL/footer.ut"; expect fail "$1"; }

fresh; expect pass "well-behaved live widget"
fresh; echo '// local change' >> "$RES/radar/owt-live.js"; expect fail "edited copy of the helper"
fresh; rm "$RES/radar/owt-live.js"; expect fail "widget without the helper"
fresh; cp "$ROOT/themes/luci-theme-radar/install.sh" "$T/install.sh"; expect fail "install.sh does not copy the helper"
bad_js "own rpc call"             "'require rpc';"
bad_js "uci write via L.require"  "L.require('uci').then(function(u) { u.set('system', 'x', 'y', '1'); });"
bad_js "file module"              "'require fs';"
bad_js "computed module name"     "var m = 'r' + 'pc'; L.require(m);"
bad_js "computed L access"        "L['rp' + 'c'];"
bad_js "direct request"           "L.Request.post('/x');"
bad_js "innerHTML"                "document.body.innerHTML = 'x';"
bad_js "E() with router text"     "var cell = E('td', {}, name);"
bad_js "insertAdjacentHTML"       "document.body.insertAdjacentHTML('beforeend', name);"
bad_js "browser storage"          "localStorage.setItem('a', 'b');"
fresh; printf "'require rpc';\n" >> "$RES/menu-radar.js"; expect fail "rpc hidden in the menu script"
bad_ut "inline rpc script"        "<script>L.require('rpc').then(function(r) {});</script>"
bad_ut "server-side uci write"    "{% ubus.call('uci', 'set', {}) %}"
bad_ut "server-side file read"    "{% import { readfile } from 'fs'; %}"
bad_ut "server-side command"      "{% system('reboot') %}"

fresh; printf '%s\n' "$(sed "s/method: 'info'/method: 'reboot'/" "$ROOT/tools/lib/owt-live.js")" > "$TMP/tools/lib/owt-live.js"
cp "$TMP/tools/lib/owt-live.js" "$RES/radar/owt-live.js"; expect fail "helper calling a method not on the allowlist"

[ "$FAIL" = 0 ] && echo "AUDIT TEST OK ($N cases)" || { echo "AUDIT TEST FAILED"; exit 1; }
