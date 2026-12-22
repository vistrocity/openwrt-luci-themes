#!/bin/sh
# Rehearse the router install path without a router: packs this working tree like GitHub's tarball,
# runs the top-level install.sh against it (OWT_TARBALL) with a stubbed `uci`, and verifies the result.
#   tools/test-install.sh <slug> [slug...]
# It writes into /www and /usr/share/ucode of the machine it runs on, so use a throwaway container.
set -eu
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
[ $# -ge 1 ] || { sed -n '2,5p' "$0"; exit 1; }
[ "${I_KNOW:-}" = 1 ] || [ ! -e /www/luci-static/bootstrap ] || { echo "refusing: looks like a real LuCI router (/www/luci-static/bootstrap exists)"; exit 1; }
W="$(mktemp -d)"; trap 'rm -rf "$W"' EXIT
mkdir -p "$W/bin" /www/luci-static/resources
cat > "$W/bin/uci" <<'STUB'
#!/bin/sh
# tiny stateful stand-in for uci: get, set, delete, show, commit
echo "$*" >> "$UCI_LOG"
[ "$1" = -q ] && shift
touch "$UCI_STATE"
drop() { grep -v "^$(echo "$1" | sed 's/\./\\./g')=" "$UCI_STATE" > "$UCI_STATE.new"; mv "$UCI_STATE.new" "$UCI_STATE"; }
case "$1" in
	get) v="$(grep "^$2=" "$UCI_STATE" | head -n1)"; [ -n "$v" ] || exit 1; echo "${v#*=}" ;;
	set) drop "${2%%=*}"; echo "$2" >> "$UCI_STATE" ;;
	delete) drop "$2" ;;
	show) grep "^$2\." "$UCI_STATE" | sed "s/=\(.*\)/='\1'/" ;;
esac
exit 0
STUB
# run everything with the router's kind of shell and tools when busybox is there
if command -v busybox >/dev/null; then
	for a in sh tar sha256sum sed grep cut find wc ls head cat mkdir rm mv cp sort xargs tr printf; do ln -s "$(command -v busybox)" "$W/bin/$a"; done
else
	echo "note: busybox not found, testing with the system shell"
fi
chmod +x "$W/bin/uci"
mkdir -p "$W/pack/openwrt-luci-themes-test"
( cd "$ROOT" && tar --exclude=.git -cf - . ) | ( cd "$W/pack/openwrt-luci-themes-test" && tar xf - )
tar -czf "$W/repo.tgz" -C "$W/pack" openwrt-luci-themes-test
export UCI_LOG="$W/uci.log" UCI_STATE="$W/uci.state" PATH="$W/bin:$PATH" OWT_TARBALL="$W/repo.tgz"
RC=0
for t in "$@"; do
	: > "$UCI_LOG"; echo "== install $t"
	# live themes need --js
	js=""; grep -q "^$t	live	" "$ROOT/tools/js-tiers.txt" && js="--js"
	sh "$ROOT/install.sh" "$t" $js || { echo "  FAIL installer exited non-zero"; RC=1; continue; }
	for p in "/www/luci-static/$t/cascade.css" "/www/luci-static/$t/mobile.css" "/www/luci-static/$t/logo.svg" "/www/luci-static/resources/menu-$t.js" \
		"/www/luci-static/resources/view/$t/sysauth.js" "/usr/share/ucode/luci/template/themes/$t/header.ut" \
		"/usr/share/ucode/luci/template/themes/$t/footer.ut" "/usr/share/ucode/luci/template/themes/$t/sysauth.ut"; do
		[ -s "$p" ] || { echo "  FAIL missing $p"; RC=1; }
	done
	grep -q "set luci.main.mediaurlbase=/luci-static/$t" "$UCI_LOG" || { echo "  FAIL mediaurlbase not set"; RC=1; }
	grep -qE "set luci.themes.[A-Za-z0-9]+=/luci-static/$t" "$UCI_LOG" || { echo "  FAIL theme not registered"; RC=1; }
	grep -q "commit luci" "$UCI_LOG" || { echo "  FAIL uci commit missing"; RC=1; }
	cmp -s "$ROOT/themes/luci-theme-$t/htdocs/luci-static/$t/cascade.css" "/www/luci-static/$t/cascade.css" || { echo "  FAIL installed css differs from repo"; RC=1; }
done
# every script file of a live theme must reach the router
for t in "$@"; do
	[ -d "$ROOT/themes/luci-theme-$t/htdocs/luci-static/resources/$t" ] || continue
	for f in "$ROOT/themes/luci-theme-$t/htdocs/luci-static/resources/$t"/*.js; do
		cmp -s "$f" "/www/luci-static/resources/$t/$(basename "$f")" || { echo "  FAIL $t: $(basename "$f") not installed"; RC=1; }
	done
done
# JS gate: pretend the first theme is a "live" JS theme in the downloaded copy
T1="$1"
printf '%s\t%s\t%s\n' "$T1" live "Test note." > "$W/pack/openwrt-luci-themes-test/tools/js-tiers.txt"
sh "$W/pack/openwrt-luci-themes-test/tools/checksums.sh"
tar -czf "$W/repo-live.tgz" -C "$W/pack" openwrt-luci-themes-test
echo "-- live JS theme must be refused without --js:"
OWT_TARBALL="$W/repo-live.tgz" sh "$ROOT/install.sh" "$T1" >/dev/null 2>&1 && { echo "  FAIL installed live theme without --js"; RC=1; } || echo "  ok"
echo "-- ...and installed with --js:"
OWT_TARBALL="$W/repo-live.tgz" sh "$ROOT/install.sh" "$T1" --js >/dev/null 2>&1 && echo "  ok" || { echo "  FAIL --js install failed"; RC=1; }
echo "-- bad theme name must be refused:"; sh "$ROOT/install.sh" nope >/dev/null 2>&1 && { echo "  FAIL accepted unknown theme"; RC=1; } || echo "  ok"

# --- options --------------------------------------------------------------------------------
P="$W/pack/openwrt-luci-themes-test"
cp "$ROOT/tools/js-tiers.txt" "$P/tools/js-tiers.txt"; sh "$P/tools/checksums.sh"; tar -czf "$W/repo.tgz" -C "$W/pack" openwrt-luci-themes-test
run() { sh "$ROOT/install.sh" "$@" > "$W/out" 2>&1; }
want() { # <description> <command...>: command must succeed
	d="$1"; shift; if "$@"; then echo "  ok   $d"; else echo "  FAIL $d"; sed 's/^/       /' "$W/out"; RC=1; fi; }
not() { ! "$@"; }
files() { find /www/luci-static /usr/share/ucode/luci/template/themes -type f 2>/dev/null | sort; }
wipe() { rm -rf "/www/luci-static/$1" "/www/luci-static/resources/$1" "/www/luci-static/resources/view/$1" "/usr/share/ucode/luci/template/themes/$1" "/www/luci-static/resources/menu-$1.js"; : > "$UCI_STATE"; }
echo "-- options (using $T1)"
for t in "$@"; do wipe "$t"; done
want "--list names every theme" run --list
want "--list count matches themes.tsv" test "$(grep -cE '^[a-z]+ +(Light|Dark|Auto)' "$W/out")" = "$(grep -cE "^[a-z]" "$ROOT/tools/themes.tsv")"
want "--list works when piped" sh -c 'cat "$0" | sh -s -- --list >/dev/null' "$ROOT/install.sh"
before="$(files)"
want "--dry-run succeeds" run "$T1" --dry-run
grep -E '^  /(www|usr)' "$W/out" | sed 's/^  //' | sort > "$W/planned"
want "--dry-run changes no files" test "$before" = "$(files)"
want "--dry-run changes no settings" test ! -s "$UCI_STATE"
want "install" run "$T1" --js
printf '%s\n' "$before" > "$W/before"; files > "$W/after"
want "--dry-run listed exactly what install copied" sh -c 'comm -13 "$0" "$1" | cmp -s - "$2"' "$W/before" "$W/after" "$W/planned"
want "--check passes after install" run --check
rm "/www/luci-static/$T1/logo.svg"
want "--check fails on a missing file" not run --check
want "--check names the file" grep -q "missing /www/luci-static/$T1/logo.svg" "$W/out"
want "reinstall repairs it" run "$T1" --js
rm -rf /www/luci-static/bootstrap
want "--uninstall refuses with no theme to fall back to" not run "$T1" --uninstall
want "  and keeps the files" test -s "/www/luci-static/$T1/cascade.css"
mkdir -p /www/luci-static/bootstrap
want "--uninstall" run "$T1" --uninstall
want "  removes every file it installed" test "$before" = "$(files)"
want "  switches to bootstrap" grep -qx "luci.main.mediaurlbase=/luci-static/bootstrap" "$UCI_STATE"
want "  unregisters the theme" not grep -q "=/luci-static/$T1\$" "$UCI_STATE"
want "--uninstall twice is harmless" run "$T1" --uninstall
rmdir /www/luci-static/bootstrap
for bad in bootstrap ../.. 'a b' nope; do
	want "refuses --uninstall '$bad'" not run "$bad" --uninstall
done
want "rejects an unknown option" not run "$T1" --frobnicate
# tampering and damage
css="$P/themes/luci-theme-$T1/htdocs/luci-static/$T1/cascade.css"
cp "$css" "$W/css.bak"; echo "/* changed */" >> "$css"; tar -czf "$W/repo.tgz" -C "$W/pack" openwrt-luci-themes-test
want "a changed file is refused" not run "$T1" --js
want "  and nothing is installed" test "$before" = "$(files)"
want "OWT_SKIP_CHECKSUM=1 overrides" env OWT_SKIP_CHECKSUM=1 sh "$ROOT/install.sh" "$T1" --js
cp "$W/css.bak" "$css"; wipe "$T1"
echo "x" > "$P/themes/luci-theme-$T1/htdocs/luci-static/$T1/extra.js"; tar -czf "$W/repo.tgz" -C "$W/pack" openwrt-luci-themes-test
want "an unlisted extra file is refused" not run "$T1" --js
rm "$P/themes/luci-theme-$T1/htdocs/luci-static/$T1/extra.js"
rm "$P/tools/checksums.sha256"; tar -czf "$W/repo.tgz" -C "$W/pack" openwrt-luci-themes-test
want "an older ref with no list still installs, and says so" run "$T1" --js
want "  note shown" grep -q "no checksum list" "$W/out"
[ $RC = 0 ] && echo "INSTALL TEST OK" || { echo "INSTALL TEST FAILED"; exit 1; }
