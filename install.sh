#!/bin/sh
# Install a theme from GitHub straight onto an OpenWrt router.
#
#   sh install.sh <theme> [--js]        install a theme
#   sh install.sh <theme> --dry-run     show what would change, change nothing
#   sh install.sh <theme> --uninstall   remove a theme (switches back to bootstrap if it is in use)
#   sh install.sh --check [theme]       health check of the theme in use (or the one named)
#   sh install.sh --list                list the themes
#   themes: rack blueprint teletext aquarium obsidian glass mission terminal synthwave pixel circadian neobrutalism paper retro sumie topo handheld nixie subway chalkboard ledger bauhaus cockpit cassette radar newsprint typewriter pcb seismograph apothecary atomic observatory greenhouse terrazzo lighthouse botanical arcade letterpress tidepool brutalist origami woodshop kiln ferrous radarlive seismographlive cockpitlive nixielive
#
# Public repo:
#   wget -qO- https://raw.githubusercontent.com/vistrocity/openwrt-luci-themes/main/install.sh | sh -s aquarium
#   (when piping, put -- before an option that comes first:  ... | sh -s -- --list)
# Environment (all optional):
#   REF=<branch|tag|commit> install from another ref (default: main); a full commit id pins the exact files
#   OWT_SKIP_CHECKSUM=1     install even if a file does not match tools/checksums.sha256
#   GITHUB_TOKEN=<token>    read-only token, needed only while the repo is private
#   OWT_TARBALL=<file>      use a local repo tarball instead of downloading (offline installs, testing)
set -e
THEMES="rack blueprint teletext aquarium obsidian glass mission terminal synthwave pixel circadian neobrutalism paper retro sumie topo handheld nixie subway chalkboard ledger bauhaus cockpit cassette radar newsprint typewriter pcb seismograph apothecary atomic observatory greenhouse terrazzo lighthouse botanical arcade letterpress tidepool brutalist origami woodshop kiln ferrous radarlive seismographlive cockpitlive nixielive"
THEME=""; ALLOW_JS="${OWT_ALLOW_JS:-}"; ACTION=install
USAGE="usage: sh install.sh <theme> [--js|--dry-run|--uninstall]  |  --check [theme]  |  --list"
for a in "$@"; do
	case "$a" in
		--js) ALLOW_JS=1 ;;
		--list) ACTION=list ;;
		--dry-run) ACTION=dryrun ;;
		--uninstall) ACTION=uninstall ;;
		--check) ACTION=check ;;
		-*) echo "unknown option: $a"; echo "$USAGE"; exit 1 ;;
		*) [ -z "$THEME" ] || { echo "one theme at a time"; exit 1; }; THEME="$a" ;;
	esac
done
# "brutal" is the old name of neobrutalism; it can still be uninstalled or checked under that name
case "$ACTION" in install|dryrun) [ "$THEME" = "brutal" ] && THEME=neobrutalism ;; esac
REPO="vistrocity/openwrt-luci-themes"
REF="${REF:-main}"

known() { # is $1 one of ours? (this guards every path built from it)
	case "$1" in ""|*[!a-z0-9]*) return 1 ;; esac
	case " $THEMES brutal " in *" $1 "*) return 0 ;; *) return 1 ;; esac
}
need_theme() { known "$THEME" || { echo "$USAGE"; echo "themes: $THEMES"; exit 1; }; }

in_use() { uci -q get luci.main.mediaurlbase 2>/dev/null || true; }

# --- health check: reads only -------------------------------------------------
check() {
	BAD=0
	ok() { echo "  ok    $1"; }
	bad() { echo "  FAIL  $1"; BAD=1; }
	if [ -z "$THEME" ]; then
		base="$(in_use)"; THEME="${base##*/}"
		echo "Theme in use: ${base:-not set}"
		[ "$THEME" = bootstrap ] && { echo "That is the stock theme; nothing of ours to check."; return 0; }
		known "$THEME" || { echo "That theme is not from this project."; return 0; }
	else
		need_theme
		echo "Checking $THEME"
	fi
	[ -f /etc/openwrt_release ] && ( . /etc/openwrt_release
		echo "Router: $DISTRIB_DESCRIPTION"
		[ -f /tmp/sysinfo/model ] && echo "Model: $(cat /tmp/sysinfo/model)"
		case "$DISTRIB_RELEASE" in 25.12*|SNAPSHOT) ;; *) echo "  note  these themes are made for OpenWrt 25.12" ;; esac )
	for f in "/www/luci-static/$THEME/cascade.css" "/www/luci-static/$THEME/mobile.css" "/www/luci-static/$THEME/logo.svg" \
		"/www/luci-static/resources/menu-$THEME.js" "/www/luci-static/resources/view/$THEME/sysauth.js" \
		"/usr/share/ucode/luci/template/themes/$THEME/header.ut" "/usr/share/ucode/luci/template/themes/$THEME/footer.ut" \
		"/usr/share/ucode/luci/template/themes/$THEME/sysauth.ut"; do
		if [ -s "$f" ]; then ok "$f"; else bad "missing $f"; fi
	done
	case "$THEME" in *live)
		for f in "/www/luci-static/resources/$THEME/owt-live.js" "/www/luci-static/resources/$THEME/widgets.js"; do
			if [ -s "$f" ]; then ok "$f"; else bad "missing $f"; fi
		done ;;
	esac
	if uci -q show luci.themes 2>/dev/null | grep -qE "^luci\.themes\.[A-Za-z0-9]+='?/luci-static/$THEME'?$"; then
		ok "listed under System > Language and Style"
	else
		bad "not registered in luci.themes"
	fi
	if [ "$(in_use)" = "/luci-static/$THEME" ]; then ok "selected as the current theme"; else echo "  note  installed, but not the current theme"; fi
	if [ "$BAD" = 0 ]; then echo "No problems found."; return 0; fi
	echo "Reinstall with:  sh install.sh $THEME   (add --js for a JavaScript theme)"
	echo "Or go back to stock:  uci set luci.main.mediaurlbase=/luci-static/bootstrap && uci commit luci"
	return 1
}

# --- uninstall ----------------------------------------------------------------
uninstall() {
	need_theme
	if [ ! -e "/www/luci-static/$THEME" ] && [ ! -e "/usr/share/ucode/luci/template/themes/$THEME" ]; then
		echo "$THEME is not installed."; return 0
	fi
	# switch away first, so LuCI is never left pointing at files that are gone
	if [ "$(in_use)" = "/luci-static/$THEME" ]; then
		[ -d /www/luci-static/bootstrap ] || { echo "$THEME is in use and the bootstrap theme is not installed. Pick another theme first."; return 1; }
		uci set luci.main.mediaurlbase=/luci-static/bootstrap
		echo "Switched back to the bootstrap theme."
	fi
	for key in $(uci -q show luci.themes 2>/dev/null | grep -E "='?/luci-static/$THEME'?$" | cut -d= -f1); do
		uci -q delete "$key"
	done
	uci commit luci
	rm -rf "/www/luci-static/$THEME" "/www/luci-static/resources/$THEME" "/www/luci-static/resources/view/$THEME" \
		"/usr/share/ucode/luci/template/themes/$THEME"
	rm -f "/www/luci-static/resources/menu-$THEME.js"
	rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache 2>/dev/null || true
	echo "$THEME removed. Hard-refresh the browser (Ctrl+Shift+R)."
}

case "$ACTION" in
	check) check; exit $? ;;
	uninstall) uninstall; exit $? ;;
	install|dryrun) need_theme ;;
esac

TMP=/tmp/owt-install.$$
mkdir -p "$TMP" && cd "$TMP"
trap 'cd /; rm -rf "$TMP"' EXIT

if [ -n "$OWT_TARBALL" ]; then
	cp "$OWT_TARBALL" repo.tgz
elif [ -n "$GITHUB_TOKEN" ]; then
	wget -q --header="Authorization: Bearer $GITHUB_TOKEN" -O repo.tgz "https://api.github.com/repos/$REPO/tarball/$REF"
else
	wget -q -O repo.tgz "https://codeload.github.com/$REPO/tar.gz/refs/heads/$REF" ||
		wget -q -O repo.tgz "https://codeload.github.com/$REPO/tar.gz/refs/tags/$REF" ||
		wget -q -O repo.tgz "https://codeload.github.com/$REPO/tar.gz/$REF"
fi

tar -xzf repo.tgz
TOP="$(ls -d ./*/ | head -n1)"

if [ "$ACTION" = list ]; then
	TAB="$(printf '\t')"
	while IFS="$TAB" read -r slug name mode look rest; do
		case "$slug" in ""|\#*) continue ;; esac
		tier="$(grep "^$slug$TAB" "$TOP/tools/js-tiers.txt" 2>/dev/null | cut -f2)"
		case "$tier" in light) tag="  [JS]" ;; live) tag="  [JS live, needs --js]" ;; *) tag="" ;; esac
		printf '%-16s %-6s%s\n' "$slug" "$mode" "$tag"
	done < "$TOP/tools/themes.tsv"
	exit 0
fi

SRC="$(ls -d */themes/luci-theme-$THEME */luci-theme-$THEME 2>/dev/null | head -n1)"
[ -n "$SRC" ] || { echo "luci-theme-$THEME not found in download"; exit 1; }

# every file of the theme must match the checksum list that came with the download
verify() {
	SUMS="$TOP/tools/checksums.sha256"
	[ -f "$SUMS" ] || { echo "Note: this download has no checksum list (an older ref); files not verified."; return 0; }
	grep -E "  (themes/luci-theme-$THEME/|tools/js-tiers\.txt$)" "$SUMS" > expected.sha256 || true
	[ "$( (cd "$TOP" && find "themes/luci-theme-$THEME" tools/js-tiers.txt -type f) | wc -l)" = "$(wc -l < expected.sha256)" ] || return 1
	(cd "$TOP" && sha256sum -c "$TMP/expected.sha256" >/dev/null 2>&1) || return 1
	echo "Checksums OK."
}
if ! verify; then
	echo "Checksum mismatch: the files for $THEME are not what tools/checksums.sha256 lists."
	[ "${OWT_SKIP_CHECKSUM:-}" = 1 ] || { echo "Nothing was changed. Try again; if it repeats, please open an issue on GitHub."; exit 1; }
	echo "Continuing because OWT_SKIP_CHECKSUM=1."
fi

# JavaScript tier of this theme (none / light / live), from tools/js-tiers.txt in the download
TIERLINE="$(cat ./*/tools/js-tiers.txt 2>/dev/null | grep "^$THEME	" | head -n1)"
TIER="$(echo "$TIERLINE" | cut -f2)"; NOTE="$(echo "$TIERLINE" | cut -f3)"
if [ "$ACTION" = dryrun ]; then
	echo "Dry run: nothing will be changed. Installing $THEME would copy:"
	(cd "$SRC/htdocs" && find . -type f | sed 's|^\.|  /www|')
	(cd "$SRC/ucode/template" && find . -type f | sed 's|^\.|  /usr/share/ucode/luci/template|')
	echo "and run:"
	grep '^uci ' "$SRC/install.sh" | sed 's/^/  /'
	case "$TIER" in
		light) echo "It includes a small audited script. $NOTE" ;;
		live) echo "It is a JavaScript theme that reads live router data, so it needs --js. $NOTE" ;;
	esac
	exit 0
fi

case "$TIER" in
	light) echo "Note: $THEME includes a small audited script. $NOTE" ;;
	live)
		if [ -z "$ALLOW_JS" ]; then
			echo "$THEME is a JavaScript theme: it reads live router data through your logged-in LuCI session."
			echo "$NOTE"
			echo "Theme scripts run with your admin rights. Read them first (themes/luci-theme-$THEME/ in the repo)."
			echo "To install anyway:  sh install.sh $THEME --js"
			exit 1
		fi
		echo "Installing JavaScript theme $THEME (--js given). $NOTE" ;;
esac
sh "$SRC/install.sh"
